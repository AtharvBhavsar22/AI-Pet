import * as THREE from "three";

import { AnimationRegistry } from "./AnimationRegistry";
import { AnimationResolver } from "./AnimationResolver";
import { AnimationTransition } from "./AnimationTransition";
import { ANIMATION_CONFIG } from "./AnimationConfig";

export interface AnimationPlayOptions {
  loop?: boolean;
  timeScale?: number;
  fadeDuration?: number;
  clampWhenFinished?: boolean;
  startFrame?: number;
  endFrame?: number;
  fps?: number;
  inPlace?: boolean;
}

export class AnimationPlayer {
  private mixer: THREE.AnimationMixer;
  private resolver: AnimationResolver;
  private transition: AnimationTransition;
  private preparedClips = new Map<string, THREE.AnimationClip>();
  private finishedListeners = new Set<() => void>();
  private hasPlayedOnce = false;

  private _worldPos = new THREE.Vector3();

  constructor(model: THREE.Object3D, registry: AnimationRegistry) {
    this.mixer = new THREE.AnimationMixer(model);
    this.resolver = new AnimationResolver(registry);
    this.transition = new AnimationTransition();

    this.mixer.addEventListener("finished", (event) => {
      const action = (event as { action?: THREE.AnimationAction }).action;

      if (!action || action !== this.transition.getCurrentAction()) {
        return;
      }

      console.log(
        `[AnimationPlayer] Animation finished: ${action.getClip().name}`,
      );

      for (const listener of [...this.finishedListeners]) {
        listener();
      }
    });

    console.log("[AnimationPlayer] Initialized.");
  }

  play(
    name: string,
    options: AnimationPlayOptions = {},
  ): THREE.AnimationAction {
    const clip = this.prepareClip(name, options);
    const action = this.mixer.clipAction(clip);

    const loop = options.loop ?? ANIMATION_CONFIG.defaultLoop;
    const timeScale = options.timeScale ?? ANIMATION_CONFIG.defaultTimeScale;
    const fadeDuration =
      options.fadeDuration ?? ANIMATION_CONFIG.defaultFadeDuration;
    const clampWhenFinished =
      options.clampWhenFinished ?? ANIMATION_CONFIG.clampWhenFinished;

    action.setLoop(
      loop ? THREE.LoopRepeat : THREE.LoopOnce,
      loop ? Infinity : 1,
    );

    action.timeScale = timeScale;
    action.clampWhenFinished = clampWhenFinished;
    action.enabled = true;

    this.transition.transitionTo(action, fadeDuration);

    if (!this.hasPlayedOnce) {
      // First ever play — evaluate frame 0 before render, ground feet,
      // and reveal the model so there's no T-pose flash at startup.
      this.mixer.update(0);
      this.groundFeet();

      const root = this.mixer.getRoot();
      if (root instanceof THREE.Object3D) {
        root.visible = true;
      }

      this.hasPlayedOnce = true;
    }
    // For subsequent plays: do NOT force mixer.update(0) — the crossfade
    // will blend smoothly from the previous pose into the new one.

    const root = this.mixer.getRoot();
    if (root instanceof THREE.Object3D) {
      root.visible = true;
    }

    console.log(
      `[AnimationPlayer] Playing: ${name} (loop=${loop}, inPlace=${options.inPlace ?? false}, frames=${options.startFrame ?? 0}-${options.endFrame ?? "end"}).`,
    );

    return action;
  }

  stop(fadeDuration: number = 0): void {
    this.transition.stop(fadeDuration);
  }

  pause(): void {
    const action = this.transition.getCurrentAction();
    if (action) {
      action.paused = true;
      console.log(`[AnimationPlayer] Paused: ${action.getClip().name}`);
    }
  }

  resume(): void {
    const action = this.transition.getCurrentAction();
    if (action) {
      action.paused = false;
      console.log(`[AnimationPlayer] Resumed: ${action.getClip().name}`);
    }
  }

  update(delta: number): void {
    this.mixer.update(delta);
    this.groundFeet();
  }

  getCurrentAction(): THREE.AnimationAction | null {
    return this.transition.getCurrentAction();
  }

  getMixer(): THREE.AnimationMixer {
    return this.mixer;
  }

  onFinished(listener: () => void): () => void {
    this.finishedListeners.add(listener);
    return () => {
      this.finishedListeners.delete(listener);
    };
  }

  /**
   * Keep the lowest foot/toe bone on y = 0 every frame.
   * Works regardless of hips height in the clip, so he stands
   * properly on the blue floor line.
   *
   * FIX: If the root is elevated (e.g., hanging / teleported to y 5–10),
   * do NOT pull him down to the floor.
   */
  private groundFeet(): void {
    const root = this.mixer.getRoot();
    if (!(root instanceof THREE.Object3D)) return;

    // Skip grounding when the character is deliberately elevated
    // (hanging behaviours, jumping, teleport to y > 0.5).
    if (root.position.y > 0.5) {
      return;
    }

    root.updateMatrixWorld(true);

    let minFootY = Infinity;

    root.traverse((obj) => {
      const bone = obj as THREE.Bone;
      if (bone.isBone && /foot|toe/i.test(bone.name)) {
        bone.getWorldPosition(this._worldPos);
        if (this._worldPos.y < minFootY) {
          minFootY = this._worldPos.y;
        }
      }
    });

    if (!Number.isFinite(minFootY)) return;

    if (Math.abs(minFootY) > 0.0001) {
      root.position.y -= minFootY;
      root.updateMatrixWorld(true);
    }
  }

  private prepareClip(
    name: string,
    options: AnimationPlayOptions,
  ): THREE.AnimationClip {
    const source = this.resolver.resolve(name);
    const fps = options.fps ?? ANIMATION_CONFIG.defaultFps;
    const totalFrames = Math.max(1, Math.round(source.duration * fps));
    const startFrame = clampFrame(options.startFrame ?? 0, 0, totalFrames - 1);
    const endFrame = clampFrame(
      options.endFrame ?? totalFrames,
      startFrame + 1,
      totalFrames,
    );
    const inPlace = options.inPlace ?? false;
    const fullRange = startFrame === 0 && endFrame === totalFrames;
    const key = `${name}|${startFrame}|${endFrame}|${fps}|${inPlace ? "in" : "root"}`;
    const cached = this.preparedClips.get(key);

    if (cached) {
      return cached;
    }

    let clip = source;

    if (!fullRange) {
      clip = THREE.AnimationUtils.subclip(
        source,
        key,
        startFrame,
        endFrame,
        fps,
      );
      console.log(
        `[AnimationPlayer] Sliced clip: ${name} frames ${startFrame}-${endFrame} @${fps}fps`,
      );
    } else if (inPlace) {
      clip = source.clone();
    }

    if (inPlace) {
      clip = lockRootPosition(clip);
      console.log(`[AnimationPlayer] In-place root lock: ${name}`);
    }

    if (clip.tracks.length === 0) {
      throw new Error(
        `[AnimationPlayer] Frame range ${startFrame}-${endFrame} is empty for ${name}.`,
      );
    }

    clip.name = name;
    this.preparedClips.set(key, clip);
    return clip;
  }

  dispose(): void {
    this.finishedListeners.clear();
    this.preparedClips.clear();
    this.transition.reset();
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mixer.getRoot());
    console.log("[AnimationPlayer] Disposed.");
  }
}

function clampFrame(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function isRootPositionTrack(name: string): boolean {
  return name.endsWith(".position") && /hips|pelvis|root/i.test(name);
}

function lockRootPosition(clip: THREE.AnimationClip): THREE.AnimationClip {
  const locked = clip.clone();

  locked.tracks = locked.tracks.filter(
    (track) => !isRootPositionTrack(track.name),
  );

  return locked;
}
