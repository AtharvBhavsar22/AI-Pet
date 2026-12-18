import * as THREE from "three";

import { SCENE_CONFIG } from "./SceneConfig";

export class CameraController {
  private camera: THREE.OrthographicCamera;

  constructor(width: number, height: number) {
    const halfHeight = SCENE_CONFIG.worldHeight / 2;
    const aspect = width / height;
    const halfWidth = halfHeight * aspect;

    this.camera = new THREE.OrthographicCamera(
      -halfWidth,
      halfWidth,
      halfHeight,
      -halfHeight,
      SCENE_CONFIG.cameraNear,
      SCENE_CONFIG.cameraFar,
    );

    this.updatePosition();

    console.log(
      `[CameraController] OrthographicCamera created (w=${width}, h=${height}, halfWidth=${halfWidth.toFixed(2)}, halfHeight=${halfHeight}).`,
    );
  }

  private updatePosition(): void {
    const halfHeight = SCENE_CONFIG.worldHeight / 2;

    this.camera.position.set(0, halfHeight, SCENE_CONFIG.cameraDepth);
    this.camera.lookAt(0, halfHeight, 0);
  }

  resize(width: number, height: number): void {
    if (!width || !height) return;

    const halfHeight = SCENE_CONFIG.worldHeight / 2;
    const halfWidth = halfHeight * (width / height);

    this.camera.left = -halfWidth;
    this.camera.right = halfWidth;
    this.camera.top = halfHeight;
    this.camera.bottom = -halfHeight;

    this.updatePosition();
    this.camera.updateProjectionMatrix();

    console.log(
      `[CameraController] Resized (w=${width}, h=${height}, halfWidth=${halfWidth.toFixed(2)}).`,
    );
  }

  getCamera(): THREE.OrthographicCamera {
    return this.camera;
  }

  dispose(): void {
    console.log("[CameraController] Disposed.");
  }
}
