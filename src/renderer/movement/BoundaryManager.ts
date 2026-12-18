import * as THREE from "three";

import type { MovementBounds } from "./MovementConfig";

export class BoundaryManager {
  private bounds: THREE.Box3 | null = null;

  constructor(bounds?: MovementBounds) {
    if (bounds) {
      this.setBounds(bounds);
    }
  }

  setBounds(bounds: MovementBounds): void {
    this.bounds = new THREE.Box3(bounds.min.clone(), bounds.max.clone());
    console.log(
      `[BoundaryManager] Bounds set (min=${bounds.min.toArray()}, max=${bounds.max.toArray()}).`,
    );
  }

  clearBounds(): void {
    this.bounds = null;
    console.log("[BoundaryManager] Bounds cleared.");
  }

  clampPosition(position: THREE.Vector3): THREE.Vector3 {
    const result = position.clone();
    if (!this.bounds) return result;
    return this.bounds.clampPoint(result, result);
  }

  isInside(position: THREE.Vector3): boolean {
    if (!this.bounds) return true;
    return this.bounds.containsPoint(position);
  }

  getBounds(): THREE.Box3 | null {
    return this.bounds?.clone() ?? null;
  }
}
