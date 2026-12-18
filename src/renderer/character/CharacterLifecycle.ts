import * as THREE from "three";

import { CHARACTER_CONFIG } from "./CharacterConfig";
import { CharacterLoader } from "./CharacterLoader";
import { CharacterController } from "./CharacterController";

export class CharacterLifecycle {
  private scene: THREE.Scene;
  private loader: CharacterLoader;
  private controller: CharacterController;
  private model: THREE.Group | null = null;

  constructor(
    scene: THREE.Scene,
    loader: CharacterLoader,
    controller: CharacterController,
  ) {
    this.scene = scene;
    this.loader = loader;
    this.controller = controller;
  }

  async initialize(): Promise<THREE.Group> {
    if (this.model) return this.model;

    console.log("[CharacterLifecycle] Initializing character...");
    this.controller.setStatus("loading");

    try {
      const model = await this.loader.load(CHARACTER_CONFIG.modelPath);
      this.model = model;

      this.configureModel(model);

      this.scene.add(model);
      this.controller.setModel(model);
      this.controller.setStatus("ready");

      console.log("[CharacterLifecycle] Character initialized.");
      return model;
    } catch (error) {
      this.controller.setStatus("unloaded");
      console.error("[CharacterLifecycle] Initialization failed:", error);
      throw error;
    }
  }

  private configureModel(model: THREE.Group): void {
    // Reset transform and scale to target height
    model.position.set(0, 0, 0);
    model.scale.setScalar(CHARACTER_CONFIG.initialScale);
    model.updateMatrixWorld(true);

    const measured = new THREE.Box3().setFromObject(model);
    const size = measured.getSize(new THREE.Vector3());

    if (size.y > 0) {
      model.scale.setScalar((CHARACTER_CONFIG.height / size.y) * model.scale.x);
    }

    model.visible = CHARACTER_CONFIG.visible;
    model.updateMatrixWorld(true);

    // Do NOT anchor Y here — the animation player anchors the feet to the
    // floor after the first pose is evaluated, because a skinned mesh's
    // bind-pose bounding box is not the same as its animated pose.
    console.log(
      `[CharacterLifecycle] Model configured (scale=${model.scale.x.toFixed(4)}, visible=${model.visible}).`,
    );
  }

  getModel(): THREE.Group | null {
    return this.model;
  }

  dispose(): void {
    if (!this.model) return;

    this.scene.remove(this.model);
    this.loader.dispose(this.model);

    this.model = null;
    console.log("[CharacterLifecycle] Character disposed.");
  }
}
