import * as THREE from "three";

import { SCENE_CONFIG } from "./SceneConfig";

export class LightingManager {
  private scene: THREE.Scene;
  private ambientLight: THREE.AmbientLight;
  private directionalLight: THREE.DirectionalLight;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    this.ambientLight = new THREE.AmbientLight(
      0xffffff,
      SCENE_CONFIG.lighting.ambientIntensity,
    );

    this.directionalLight = new THREE.DirectionalLight(
      0xffffff,
      SCENE_CONFIG.lighting.directionalIntensity,
    );

    const position = SCENE_CONFIG.lighting.directionalPosition;
    this.directionalLight.position.set(position.x, position.y, position.z);

    this.scene.add(this.ambientLight);
    this.scene.add(this.directionalLight);

    console.log(
      `[LightingManager] Lights added (ambient=${SCENE_CONFIG.lighting.ambientIntensity}, directional=${SCENE_CONFIG.lighting.directionalIntensity}).`,
    );
  }

  dispose(): void {
    this.scene.remove(this.ambientLight);
    this.scene.remove(this.directionalLight);
    console.log("[LightingManager] Lights removed.");
  }
}
