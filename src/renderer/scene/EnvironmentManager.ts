import * as THREE from "three";

import { SCENE_CONFIG } from "./SceneConfig";

export class EnvironmentManager {
  private scene: THREE.Scene;

  private lineMaterial: THREE.LineBasicMaterial;
  private lines: THREE.Line[] = [];

  private floorMesh: THREE.Mesh | null = null;
  private floorMaterial: THREE.MeshBasicMaterial;

  private labelSprites: THREE.Sprite[] = [];
  private labelTextures: THREE.CanvasTexture[] = [];
  private labelMaterials: THREE.SpriteMaterial[] = [];

  // Equal 1x1 grid covering the orthographic viewport
  private readonly gridXMin = -17;
  private readonly gridXMax = 17;
  private readonly gridYMin = 0;
  private readonly gridYMax = 18;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    this.lineMaterial = new THREE.LineBasicMaterial({
      color: SCENE_CONFIG.referenceLine.color, // yellow
    });

    this.floorMaterial = new THREE.MeshBasicMaterial({
      color: 0x2266ff, // blue
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.createHorizontalLines();
    this.createVerticalLines();
    this.createFloorBand();
    this.createLineLabels();

    console.log(
      `[EnvironmentManager] Created yellow grid x=${this.gridXMin}..${this.gridXMax}, y=${this.gridYMin}..${this.gridYMax} (${this.lines.length} lines) + 1 blue floor band + ${this.labelSprites.length} labels.`,
    );
  }

  private createHorizontalLines(): void {
    for (let y = this.gridYMin + 1; y <= this.gridYMax; y++) {
      const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(this.gridXMin, y, 0),
        new THREE.Vector3(this.gridXMax, y, 0),
      ]);

      const line = new THREE.Line(geometry, this.lineMaterial);

      this.scene.add(line);
      this.lines.push(line);
    }
  }

  private createVerticalLines(): void {
    for (let x = this.gridXMin; x <= this.gridXMax; x++) {
      const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, this.gridYMin, 0),
        new THREE.Vector3(x, this.gridYMax, 0),
      ]);

      const line = new THREE.Line(geometry, this.lineMaterial);

      this.scene.add(line);
      this.lines.push(line);
    }
  }

  private createFloorBand(): void {
    const width = this.gridXMax - this.gridXMin;
    const thickness = 0.35;

    const geometry = new THREE.PlaneGeometry(width, thickness);

    const mesh = new THREE.Mesh(geometry, this.floorMaterial);

    mesh.position.set((this.gridXMin + this.gridXMax) / 2, 0, 0);

    this.floorMesh = mesh;
    this.scene.add(mesh);
  }

  private createLineLabels(): void {
    // Horizontal line numbers — along the center (x = 0), slightly to the right
    for (let y = this.gridYMin + 1; y <= this.gridYMax; y++) {
      this.createLabel(String(y), 0.45, y + 0.25, 0.6);
    }

    // Vertical line numbers — along the bottom (y = 0), just above the blue floor
    for (let x = this.gridXMin; x <= this.gridXMax; x++) {
      this.createLabel(String(x), x, 0.65, 0.6);
    }
  }

  private createLabel(text: string, x: number, y: number, scale: number): void {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffff00";
    ctx.font = "bold 40px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, 0.1);
    sprite.scale.set(scale * 2, scale, 1);

    this.scene.add(sprite);
    this.labelSprites.push(sprite);
    this.labelTextures.push(texture);
    this.labelMaterials.push(material);
  }

  dispose(): void {
    for (const line of this.lines) {
      this.scene.remove(line);
      line.geometry.dispose();
    }

    this.lines = [];
    this.lineMaterial.dispose();

    if (this.floorMesh) {
      this.scene.remove(this.floorMesh);
      this.floorMesh.geometry.dispose();
      this.floorMesh = null;
    }

    this.floorMaterial.dispose();

    for (const sprite of this.labelSprites) {
      this.scene.remove(sprite);
    }
    this.labelSprites = [];

    for (const mat of this.labelMaterials) {
      mat.dispose();
    }
    this.labelMaterials = [];

    for (const tex of this.labelTextures) {
      tex.dispose();
    }
    this.labelTextures = [];

    console.log("[EnvironmentManager] Reference lines disposed.");
  }
}
