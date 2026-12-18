import * as THREE from "three";

import { AnimationRegistry } from "./AnimationRegistry";

export class AnimationResolver {
  private registry: AnimationRegistry;

  constructor(registry: AnimationRegistry) {
    this.registry = registry;
  }

  resolve(name: string): THREE.AnimationClip {
    const animation = this.registry.get(name);

    if (!animation) {
      console.error("[AnimationResolver] Animation not found:", name);
      throw new Error(`[AnimationResolver] Animation not found: ${name}`);
    }

    return animation;
  }

  exists(name: string): boolean {
    return this.registry.has(name);
  }

  resolveOptional(name: string): THREE.AnimationClip | null {
    return this.registry.get(name) ?? null;
  }
}
