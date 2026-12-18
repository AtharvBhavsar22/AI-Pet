import * as THREE from "three";

export const MOVEMENT_CONFIG = {
  defaultSpeed: 4,

  rotationSpeed: Math.PI * 2,

  positionTolerance: 0.05,

  rotationTolerance: 0.01,

  collisionRadius: 0.5,
} as const;

export interface MovementBounds {
  min: THREE.Vector3;
  max: THREE.Vector3;
}
