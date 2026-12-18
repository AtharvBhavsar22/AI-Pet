import * as THREE from "three";

import { SCENE_CONFIG } from "./SceneConfig";
import { CameraController } from "./CameraController";

export class RenderManager {
  private renderer: THREE.WebGLRenderer;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: SCENE_CONFIG.antialias,
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, SCENE_CONFIG.maxPixelRatio),
    );

    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";

    this.container.appendChild(this.renderer.domElement);

    console.log(
      `[RenderManager] WebGLRenderer created (pixelRatio=${this.renderer.getPixelRatio()}, antialias=${SCENE_CONFIG.antialias}).`,
    );
  }

  resize(
    width: number,
    height: number,
    cameraController: CameraController,
  ): void {
    if (!width || !height) return;

    this.renderer.setSize(width, height, false);
    cameraController.resize(width, height);

    console.log(`[RenderManager] Resized to ${width}x${height}.`);
  }

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    this.renderer.render(scene, camera);
  }

  dispose(): void {
    this.renderer.dispose();
    this.renderer.domElement.remove();
    console.log("[RenderManager] Disposed.");
  }
}
