import type { BehaviourOrchestrator } from "./BehaviourOrchestrator";
import type { BehaviourRegistry } from "./BehaviourRegistry";

export interface SchedulerOptions {
  /** Seconds of "settled" state before picking the next behaviour. Default 5. */
  idleDelay?: number;
  /** Behaviour ids that are never auto-picked. */
  exclude?: string[];
  /** Custom picker. Default = random (avoiding the last id). */
  pick?: (available: string[]) => string;
  /**
   * Optional list of extra candidate ids beyond registry.getIds().
   * Use this to include generated ids (loc/*, enter/*) if you want them
   * in the rotation.
   */
  extraCandidates?: () => string[];
  /**
   * When true, only ids present in review.json → "good" are eligible.
   * Default false (all curated ids are eligible).
   */
  useReviewGate?: boolean;
}

export class BehaviourScheduler {
  private idleTimer = 0;
  private enabled = true;
  private lastId: string | null = null;

  private readonly idleDelay: number;
  private readonly exclude: Set<string>;
  private readonly pick: (available: string[]) => string;
  private readonly extraCandidates: (() => string[]) | null;
  private readonly useReviewGate: boolean;
  private readonly orchestrator: BehaviourOrchestrator;
  private readonly registry: BehaviourRegistry;

  constructor(
    orchestrator: BehaviourOrchestrator,
    registry: BehaviourRegistry,
    options: SchedulerOptions = {},
  ) {
    this.orchestrator = orchestrator;
    this.registry = registry;
    this.idleDelay = options.idleDelay ?? 5;
    this.exclude = new Set(options.exclude ?? []);
    this.pick = options.pick ?? defaultPick;
    this.extraCandidates = options.extraCandidates ?? null;
    this.useReviewGate = options.useReviewGate ?? false;

    console.log(`[BehaviourScheduler] Initialized (delay=${this.idleDelay}s).`);
  }

  setEnabled(v: boolean): void {
    this.enabled = v;
    console.log(`[BehaviourScheduler] ${v ? "Enabled" : "Disabled"}.`);
  }

  /** Call this when a behaviour is played manually so the timer resets. */
  notifyManualPlay(id: string): void {
    this.lastId = id;
    this.idleTimer = 0;
  }

  update(delta: number): void {
    if (!this.enabled) return;
    if (!this.orchestrator.isSettled()) {
      this.idleTimer = 0;
      return;
    }

    this.idleTimer += delta;
    if (this.idleTimer < this.idleDelay) return;
    this.idleTimer = 0;

    const candidates = this.collectCandidates();
    if (candidates.length === 0) return;

    const next = this.pick(candidates);
    this.lastId = next;
    console.log(`[BehaviourScheduler] Auto-playing: ${next}`);
    void this.orchestrator.play(next);
  }

  private collectCandidates(): string[] {
    let ids = this.registry.getIds();

    if (this.extraCandidates) {
      ids = [...ids, ...this.extraCandidates()];
    }

    if (this.useReviewGate) {
      const good = new Set<string>(reviewGoodIds());
      ids = ids.filter((id) => good.has(id));
    }

    return ids.filter((id) => !this.exclude.has(id) && id !== this.lastId);
  }
}

function defaultPick(available: string[]): string {
  return available[Math.floor(Math.random() * available.length)];
}

/**
 * Lazy read of review.json → "good". Kept as a function so the scheduler
 * doesn't hard-crash if the file hasn't been created yet.
 */
function reviewGoodIds(): string[] {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const review = require("./catalogue/review.json") as { good?: string[] };
    return review.good ?? [];
  } catch {
    return [];
  }
}
