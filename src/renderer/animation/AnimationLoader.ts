import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";

import { ANIMATION_CONFIG } from "./AnimationConfig";

export class AnimationLoader {
  private loader: FBXLoader;

  constructor() {
    this.loader = new FBXLoader();
  }

  async load(fileName: string): Promise<THREE.AnimationClip[]> {
    const path = fileName.startsWith("/")
      ? fileName
      : this.getAnimationPath(fileName);

    console.log("[AnimationLoader] Loading:", path);

    try {
      const model = await this.loader.loadAsync(path);

      if (model.animations.length === 0) {
        throw new Error(`No animation clips found in: ${path}`);
      }

      console.log(
        `[AnimationLoader] Animation loaded: ${path} (${model.animations.length} clip${model.animations.length === 1 ? "" : "s"}).`,
      );

      return model.animations;
    } catch (error: unknown) {
      console.error("[AnimationLoader] Failed to load animation:", path, error);
      throw error;
    }
  }

  getAnimationPath(name: string): string {
    const fileName = name.endsWith(ANIMATION_CONFIG.fileExtension)
      ? name
      : `${name}${ANIMATION_CONFIG.fileExtension}`;

    return `${ANIMATION_CONFIG.basePath}${fileName}`;
  }
}
