import * as THREE from "three";

import { SCENE_CONFIG } from "./SceneConfig";

export class EnvironmentManager {
  private scene: THREE.Scene;
  private lineMaterial: THREE.LineBasicMaterial;
  private lines: THREE.Line[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    this.lineMaterial = new THREE.LineBasicMaterial({
      color: SCENE_CONFIG.referenceLine.color,
    });

    this.createReferenceLines();

    console.log(
      `[EnvironmentManager] Created ${this.lines.length} reference lines (y=${SCENE_CONFIG.referenceLine.startY}..${SCENE_CONFIG.referenceLine.endY}).`,
    );
  }

  private createReferenceLines(): void {
    const config = SCENE_CONFIG.referenceLine;

    for (let y = config.startY; y <= config.endY; y++) {
      const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(config.startX, y, 0),
        new THREE.Vector3(config.endX, y, 0),
      ]);

      const line = new THREE.Line(geometry, this.lineMaterial);

      this.scene.add(line);
      this.lines.push(line);
    }
  }

  dispose(): void {
    for (const line of this.lines) {
      this.scene.remove(line);
      line.geometry.dispose();
    }

    this.lines = [];
    this.lineMaterial.dispose();

    console.log("[EnvironmentManager] Reference lines disposed.");
  }
}
