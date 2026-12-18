import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";

export class CharacterLoader {
  private loader: FBXLoader;

  constructor() {
    this.loader = new FBXLoader();
  }

  async load(path: string): Promise<THREE.Group> {
    try {
      const model: THREE.Group = await this.loader.loadAsync(path);

      console.log("[CharacterLoader] Character loaded:", path);

      return model;
    } catch (error: unknown) {
      console.error("[CharacterLoader] Failed to load character:", error);

      throw error;
    }
  }

  dispose(model: THREE.Group): void {
    model.traverse((object: THREE.Object3D) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material) => {
          material.dispose();
        });
      }
    });

    console.log("[CharacterLoader] Character resources disposed.");
  }
}
