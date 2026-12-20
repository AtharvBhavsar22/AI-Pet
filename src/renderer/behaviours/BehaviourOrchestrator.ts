import * as THREE from "three";

import { ANIMATION_CONFIG } from "../animation/AnimationConfig";
import { AnimationFSM } from "../animation/fsm/AnimationFSM";
import { AnimationLoader } from "../animation/AnimationLoader";
import { AnimationRegistry } from "../animation/AnimationRegistry";
import { MovementController } from "../movement/MovementController";
import { MovementFSM } from "../movement/fsm/MovementFSM";

import { parseBehaviour } from "./BehaviourLoader";
import { BehaviourRegistry } from "./BehaviourRegistry";
import type {
  AnimateStep,
  BehaviourDefinition,
  BehaviourStep,
  ExitStep,
  MoveStep,
  MovementGait,
  RotateStep,
  TeleportStep,
  TeleportRandomStep,
  Vector3JSON,
} from "./BehaviourTypes";

export interface BehaviourOrchestratorDeps {
  behaviours: BehaviourRegistry;
  clips: AnimationRegistry;
  loader: AnimationLoader;
  animation: AnimationFSM;
  movement: MovementController;
  movementState: MovementFSM;
}

class StepRun {
  elapsed = 0;
  done = false;
  animationDone = false;
  unlisten: (() => void) | null = null;
  children: StepRun[] | null = null;
  readonly step: BehaviourStep;

  constructor(step: BehaviourStep) {
    this.step = step;
  }
}

export class BehaviourOrchestrator {
  private requestId = 0;
  private current: BehaviourDefinition | null = null;
  private active: StepRun | null = null;
  private stepIndex = 0;
  private readonly deps: BehaviourOrchestratorDeps;

  constructor(deps: BehaviourOrchestratorDeps) {
    this.deps = deps;
  }

  async play(id: string): Promise<void> {
    const behaviour = this.deps.behaviours.get(id);

    if (!behaviour) {
      throw new Error(`[BehaviourOrchestrator] Behaviour not found: ${id}`);
    }

    await this.begin(behaviour);
  }

  async playDefinition(definition: BehaviourDefinition): Promise<void> {
    const behaviour = parseBehaviour(definition);
    this.deps.behaviours.register(behaviour);
    await this.begin(behaviour);
  }

  list(): string[] {
    return this.deps.behaviours.getIds();
  }

  update(delta: number): void {
    if (!this.active) return;

    this.tick(this.active, delta);

    if (this.active.done) {
      this.advance();
    }
  }

  isSettled(): boolean {
    if (!this.active) return true;
    if (this.active.done) return true;

    const step = this.active.step;

    if (step.type === "animate") {
      const fill = step.fill ?? "once";
      return fill === "loop" && step.duration === undefined;
    }

    return false;
  }

  dispose(): void {
    this.requestId += 1;
    this.clearActive();
    this.current = null;
    console.log("[BehaviourOrchestrator] Disposed.");
  }

  private async begin(behaviour: BehaviourDefinition): Promise<void> {
    const request = ++this.requestId;

    console.log(`[BehaviourOrchestrator] Preparing: ${behaviour.id}`);

    await this.preload(behaviour);

    if (request !== this.requestId) return;

    this.clearActive();
    this.current = behaviour;
    this.stepIndex = 0;

    const first = behaviour.steps[0];

    if (!first) {
      console.log(`[BehaviourOrchestrator] ${behaviour.id} has no steps.`);
      return;
    }

    this.active = new StepRun(first);
    this.startRun(this.active, false);

    console.log(
      `[BehaviourOrchestrator] Playing: ${behaviour.id} (${behaviour.steps.length} step${behaviour.steps.length === 1 ? "" : "s"})`,
    );
    this.logStep(first);
  }

  private async preload(behaviour: BehaviourDefinition): Promise<void> {
    const names = new Set<string>();
    this.collectAnimations(behaviour.steps, names);

    for (const name of names) {
      if (this.deps.clips.has(name)) continue;

      console.log(`[BehaviourOrchestrator] Preloading animation: ${name}`);

      const clips = await this.deps.loader.load(
        `${name}${ANIMATION_CONFIG.fileExtension}`,
      );
      const clip = clips[0];

      if (!clip) {
        throw new Error(
          `[BehaviourOrchestrator] No animation clip found in ${name}.`,
        );
      }

      clip.name = name;
      this.deps.clips.register(name, clip);
    }
  }

  private collectAnimations(steps: BehaviourStep[], into: Set<string>): void {
    for (const step of steps) {
      if (step.type === "animate") {
        into.add(step.animation);
      }

      if (step.type === "parallel") {
        this.collectAnimations(step.steps, into);
      }
    }
  }

  private advance(): void {
    if (!this.current || !this.active) return;

    this.finishRun(this.active);
    this.stepIndex += 1;

    const next = this.current.steps[this.stepIndex];

    if (!next) {
      console.log(`[BehaviourOrchestrator] Completed: ${this.current.id}`);
      this.active = null;
      return;
    }

    this.active = new StepRun(next);
    this.startRun(this.active, false);
    this.logStep(next);
  }

  // FIX: accept skipMoveFace flag
  private startRun(
    run: StepRun,
    preserveMovement: boolean,
    skipMoveFace = false,
  ): void {
    const step = run.step;

    switch (step.type) {
      case "animate":
        this.startAnimate(run, step, preserveMovement);
        break;
      case "move":
        this.startMove(step, skipMoveFace);
        break;
      case "rotate":
        this.startRotate(step);
        break;
      case "wait":
        break;
      case "teleport":
        this.startTeleport(step);
        break;
      case "teleport_random":
        this.startTeleportRandom(step);
        break;
      case "exit":
        this.startExit(step);
        break;
      case "parallel": {
        run.children = step.steps.map((child) => new StepRun(child));
        const groupHasMove = step.steps.some(
          (child) => child.type === "move" || child.type === "exit",
        );
        // Detect if the parallel contains a rotate — if yes, don't auto-face on move
        const groupHasRotate = step.steps.some((c) => c.type === "rotate");

        for (const child of run.children) {
          this.startRun(child, groupHasMove, groupHasRotate);
        }
        break;
      }
    }
  }

  private startMove(step: MoveStep, skipFace = false): void {
    let destination: THREE.Vector3;

    if (step.relative) {
      const pos = this.deps.movement.getPosition();
      destination = new THREE.Vector3(
        pos.x + step.relative.dx,
        0,
        pos.z + step.relative.dz,
      );
    } else if (step.to) {
      destination = toVector(step.to);
    } else {
      throw new Error(
        "[BehaviourOrchestrator] Move step has neither 'to' nor 'relative'.",
      );
    }

    console.log(
      `[BehaviourOrchestrator] Move start -> (${destination.x}, ${destination.y}, ${destination.z}) gait=${step.movement ?? "walking"}`,
    );

    this.applyGait(step.movement ?? "walking");

    if (step.speed !== undefined) {
      this.deps.movement.setSpeed(step.speed);
    }

    const waypoints = (step.waypoints ?? []).map(toVector);

    this.deps.movement.moveTo(destination, waypoints);

    // Only auto-face if the parent parallel didn't have a rotate step
    if (!skipFace) {
      this.face({ x: destination.x, y: 0, z: destination.z });
    }
  }

  private startExit(step: ExitStep): void {
    const pos = this.deps.movement.getPosition();
    const distance = step.distance ?? 19;
    const targetX = pos.x >= 0 ? distance : -distance;

    console.log(
      `[BehaviourOrchestrator] Exit -> (${targetX}, 0, 0) gait=${step.movement ?? "walking"} (from x=${pos.x.toFixed(2)})`,
    );

    this.applyGait(step.movement ?? "walking");

    if (step.speed !== undefined) {
      this.deps.movement.setSpeed(step.speed);
    }

    this.deps.movement.moveTo(new THREE.Vector3(targetX, 0, 0), []);
    this.face({ x: targetX, y: 0, z: 0 });
  }

  private startAnimate(
    run: StepRun,
    step: AnimateStep,
    preserveMovement: boolean,
  ): void {
    const fill = step.fill ?? "once";

    this.deps.animation.play(step.animation, {
      loop: fill === "loop",
      clampWhenFinished: fill === "hold",
      fadeDuration: step.fade ?? ANIMATION_CONFIG.defaultFadeDuration,
      startFrame: step.startFrame,
      endFrame: step.endFrame,
      fps: step.fps,
      inPlace: step.inPlace ?? false,
      timeScale: step.timeScale,
    });

    if (!preserveMovement && step.movement) {
      this.applyGait(step.movement);
    }

    if (fill === "loop") return;

    run.unlisten = this.deps.animation.onFinished(() => {
      run.animationDone = true;
    });
  }

  private startRotate(step: RotateStep): void {
    console.log(
      `[BehaviourOrchestrator] Rotate start -> (x=${step.x ?? 0}, y=${step.y ?? 0}, z=${step.z ?? 0}) deg`,
    );

    // FIX: removed movementState.rotate() — it triggers stopMovement() and kills the move.
    // Just call rotateTo() directly so the character can slide + rotate simultaneously.
    this.deps.movement.rotateTo(
      new THREE.Euler(
        degreesToRadians(step.x ?? 0),
        degreesToRadians(step.y ?? 0),
        degreesToRadians(step.z ?? 0),
      ),
    );
  }

  private startTeleport(step: TeleportStep): void {
    const target = toVector(step.to);
    this.deps.movement.setPosition(target);
    console.log(
      `[BehaviourOrchestrator] Teleport -> (${target.x}, ${target.y}, ${target.z})`,
    );
  }

  private startTeleportRandom(step: TeleportRandomStep): void {
    const x = step.xs[Math.floor(Math.random() * step.xs.length)];
    const target = new THREE.Vector3(x, step.y, step.z);
    this.deps.movement.setPosition(target);
    console.log(
      `[BehaviourOrchestrator] Teleport random -> (${target.x}, ${target.y}, ${target.z})`,
    );
  }

  private tick(run: StepRun, delta: number): void {
    if (run.done) return;

    run.elapsed += delta;
    const step = run.step;

    switch (step.type) {
      case "wait":
        run.done = run.elapsed >= step.duration;
        break;
      case "animate":
        this.tickAnimate(run, step);
        break;
      case "move":
        run.done = run.elapsed > 0 && !this.deps.movement.isMoving();
        break;
      case "exit":
        run.done = run.elapsed > 0 && !this.deps.movement.isMoving();
        break;
      case "rotate":
        run.done = run.elapsed > 0 && !this.deps.movement.isRotating();
        break;
      case "teleport":
        run.done = true;
        break;
      case "teleport_random":
        run.done = true;
        break;
      case "parallel":
        for (const child of run.children ?? []) {
          this.tick(child, delta);
        }

        run.done = this.parallelDone(run);
        break;
    }
  }

  private tickAnimate(run: StepRun, step: AnimateStep): void {
    const fill = step.fill ?? "once";

    // `times` — loop count for loop clips (0 = forever)
    if (step.times !== undefined && fill === "loop") {
      if (step.times === 0) {
        run.done = false;
        return;
      }

      const clipDuration = this.deps.animation.getCurrentClipDuration();
      if (clipDuration <= 0) {
        run.done = run.animationDone;
        return;
      }

      run.done = run.elapsed >= clipDuration * step.times;
      return;
    }

    if (fill === "loop") {
      run.done = step.duration !== undefined && run.elapsed >= step.duration;
      return;
    }

    if (fill === "hold" && step.duration !== undefined) {
      run.done = run.animationDone && run.elapsed >= step.duration;
      return;
    }

    run.done = run.animationDone;
  }

  private parallelDone(run: StepRun): boolean {
    const children = run.children ?? [];
    const blocking = children.filter((child) => this.blocks(child.step));

    if (blocking.length === 0) return false;

    return blocking.every((child) => child.done);
  }

  private blocks(step: BehaviourStep): boolean {
    if (step.type === "animate") {
      const fill = step.fill ?? "once";
      return !(fill === "loop" && step.duration === undefined);
    }

    if (step.type === "parallel") {
      return step.steps.some((child) => this.blocks(child));
    }

    if (step.type === "teleport" || step.type === "teleport_random") {
      return false;
    }

    return true;
  }

  private applyGait(gait: MovementGait): void {
    switch (gait) {
      case "walking":
        this.deps.movementState.walk();
        break;
      case "running":
        this.deps.movementState.run();
        break;
      case "stationary":
        this.deps.movementState.stop();
        break;
    }
  }

  private face(target: Vector3JSON): void {
    const position = this.deps.movement.getPosition();
    const dx = target.x - position.x;
    const dz = target.z - position.z;

    if (dx * dx + dz * dz < 0.0001) return;

    this.deps.movement.rotateTo(new THREE.Euler(0, Math.atan2(dx, dz), 0));
  }

  private finishRun(run: StepRun): void {
    run.unlisten?.();
    run.unlisten = null;

    for (const child of run.children ?? []) {
      this.finishRun(child);
    }
  }

  private clearActive(): void {
    if (this.active) {
      this.finishRun(this.active);
    }

    this.active = null;
    this.deps.movement.stop();
    this.deps.movementState.stop();
  }

  private logStep(step: BehaviourStep): void {
    console.log(
      `[BehaviourOrchestrator] Step ${this.stepIndex + 1}: ${describeStep(step)}`,
    );
  }
}

function describeStep(step: BehaviourStep): string {
  switch (step.type) {
    case "animate":
      return `animate ${step.animation} (${step.fill ?? "once"})`;
    case "move":
      if (step.relative) {
        return `move relative (${step.relative.dx}, ${step.relative.dz})`;
      }
      return `move to ${step.to!.x}, ${step.to!.y}, ${step.to!.z}`;
    case "rotate":
      return `rotate y ${step.y ?? 0}`;
    case "wait":
      return `wait ${step.duration}s`;
    case "teleport":
      return `teleport to ${step.to.x}, ${step.to.y}, ${step.to.z}`;
    case "teleport_random":
      return `teleport random (${step.xs.length} positions)`;
    case "exit":
      return `exit (nearest side, gait=${step.movement ?? "walking"})`;
    case "parallel":
      return `parallel (${step.steps.map(describeStep).join(" + ")})`;
  }
}

function toVector(value: Vector3JSON): THREE.Vector3 {
  return new THREE.Vector3(value.x, value.y, value.z);
}

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
