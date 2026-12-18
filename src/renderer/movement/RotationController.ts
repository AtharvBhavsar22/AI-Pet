import * as THREE from "three";

import { MOVEMENT_CONFIG } from "./MovementConfig";

const SAME_TARGET_EPSILON = 0.0001;

export class RotationController {
  private model: THREE.Object3D;
  private targetRotation: THREE.Quaternion | null = null;
  private rotationSpeed: number;

  constructor(
    model: THREE.Object3D,
    rotationSpeed: number = MOVEMENT_CONFIG.rotationSpeed,
  ) {
    this.model = model;
    this.rotationSpeed = rotationSpeed;
  }

  rotateTo(rotation: THREE.Euler): void {
    const nextTarget = new THREE.Quaternion().setFromEuler(rotation);

    // Already at (or essentially at) this rotation — nothing to do.
    if (this.model.quaternion.angleTo(nextTarget) <= SAME_TARGET_EPSILON) {
      return;
    }

    // A target already in flight and it is the same target — ignore.
    if (
      this.targetRotation &&
      this.targetRotation.angleTo(nextTarget) <= SAME_TARGET_EPSILON
    ) {
      return;
    }

    this.targetRotation = nextTarget;
    console.log(
      `[RotationController] Rotating to (${rotation.x.toFixed(3)}, ${rotation.y.toFixed(3)}, ${rotation.z.toFixed(3)}).`,
    );
  }

  update(delta: number): boolean {
    if (!this.targetRotation) return false;

    const maxStep = this.rotationSpeed * delta;
    this.model.quaternion.rotateTowards(this.targetRotation, maxStep);

    if (
      this.model.quaternion.angleTo(this.targetRotation) <=
      MOVEMENT_CONFIG.rotationTolerance
    ) {
      this.model.quaternion.copy(this.targetRotation);
      this.targetRotation = null;
      console.log("[RotationController] Rotation complete.");
      return false;
    }

    return true;
  }

  stop(): void {
    if (this.targetRotation) {
      this.targetRotation = null;
      console.log("[RotationController] Rotation stopped.");
    }
  }

  isRotating(): boolean {
    return this.targetRotation !== null;
  }

  getRotation(): THREE.Euler {
    return this.model.rotation.clone();
  }
}
