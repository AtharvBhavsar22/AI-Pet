import * as THREE from "three";

export class PositionManager {
  private model: THREE.Object3D;

  constructor(model: THREE.Object3D) {
    this.model = model;
  }

  getPosition(): THREE.Vector3 {
    return this.model.position.clone();
  }

  setPosition(position: THREE.Vector3): void {
    this.model.position.copy(position);
  }

  moveBy(offset: THREE.Vector3): void {
    this.model.position.add(offset);
  }

  getDistanceTo(target: THREE.Vector3): number {
    return this.model.position.distanceTo(target);
  }

  isAtPosition(target: THREE.Vector3, tolerance: number): boolean {
    return this.getDistanceTo(target) <= tolerance;
  }
}
