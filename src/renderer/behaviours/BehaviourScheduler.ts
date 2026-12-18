import type { BehaviourOrchestrator } from "./BehaviourOrchestrator";
import type { BehaviourRegistry } from "./BehaviourRegistry";

export interface SchedulerOptions {
  idleDelay?: number;
  exclude?: string[];
  pick?: (available: string[]) => string;
}

export class BehaviourScheduler {
  private idleTimer = 0;
  private enabled = true;
  private readonly idleDelay: number;
  private readonly exclude: Set<string>;
  private readonly pick: (available: string[]) => string;

  constructor(
    private readonly orchestrator: BehaviourOrchestrator,
    private readonly registry: BehaviourRegistry,
    options: SchedulerOptions = {},
  ) {
    this.idleDelay = options.idleDelay ?? 5;
    this.exclude = new Set(options.exclude ?? []);
    this.pick = options.pick ?? defaultPick;
    console.log(`[BehaviourScheduler] Initialized (delay=${this.idleDelay}s).`);
  }

  setEnabled(v: boolean): void {
    this.enabled = v;
    console.log(`[BehaviourScheduler] ${v ? "Enabled" : "Disabled"}.`);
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

    const candidates = this.registry
      .getIds()
      .filter((id) => !this.exclude.has(id));
    if (candidates.length === 0) return;
    const next = this.pick(candidates);
    console.log(`[BehaviourScheduler] Auto-playing: ${next}`);
    void this.orchestrator.play(next);
  }
}

function defaultPick(available: string[]): string {
  return available[Math.floor(Math.random() * available.length)];
}
