import * as THREE from "three";

export class AnimationRegistry {
  private animations: Map<string, THREE.AnimationClip>;

  constructor() {
    this.animations = new Map();
  }

  register(name: string, clip: THREE.AnimationClip): void {
    if (!name.trim()) {
      throw new Error("Animation name cannot be empty.");
    }

    this.animations.set(name, clip);

    console.log("[AnimationRegistry] Animation registered:", name);
  }

  registerMany(prefix: string, clips: THREE.AnimationClip[]): void {
    clips.forEach((clip, index) => {
      const name =
        clips.length === 1 ? prefix : `${prefix}_${clip.name || index + 1}`;

      this.register(name, clip);
    });
  }

  get(name: string): THREE.AnimationClip | undefined {
    return this.animations.get(name);
  }

  has(name: string): boolean {
    return this.animations.has(name);
  }

  remove(name: string): boolean {
    const removed = this.animations.delete(name);
    if (removed) console.log("[AnimationRegistry] Animation removed:", name);
    return removed;
  }

  getAll(): Map<string, THREE.AnimationClip> {
    return new Map(this.animations);
  }

  getNames(): string[] {
    return Array.from(this.animations.keys());
  }

  clear(): void {
    this.animations.clear();
    console.log("[AnimationRegistry] Registry cleared.");
  }
}
