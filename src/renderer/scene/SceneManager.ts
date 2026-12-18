import * as THREE from "three";

import { LightingManager } from "./LightingManager";
import { EnvironmentManager } from "./EnvironmentManager";

export class SceneManager {
  private scene: THREE.Scene;
  private lightingManager: LightingManager;
  private environmentManager: EnvironmentManager;

  constructor() {
    console.log("[SceneManager] Initializing scene...");

    this.scene = new THREE.Scene();

    this.lightingManager = new LightingManager(this.scene);
    this.environmentManager = new EnvironmentManager(this.scene);

    console.log("[SceneManager] Scene initialized.");
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  dispose(): void {
    console.log("[SceneManager] Disposing scene...");
    this.environmentManager.dispose();
    this.lightingManager.dispose();
    console.log("[SceneManager] Scene disposed.");
  }
}
