import * as THREE from "three";

import { MOVEMENT_CONFIG } from "./MovementConfig";

export class CollisionManager {
  private obstacles: THREE.Box3[] = [];
  private collisionRadius: number;

  constructor(collisionRadius: number = MOVEMENT_CONFIG.collisionRadius) {
    this.collisionRadius = collisionRadius;
  }

  setObstacles(obstacles: THREE.Object3D[]): void {
    this.obstacles = obstacles.map((obstacle) => {
      obstacle.updateWorldMatrix(true, false);
      return new THREE.Box3().setFromObject(obstacle);
    });
    console.log(`[CollisionManager] Set ${this.obstacles.length} obstacle(s).`);
  }

  addObstacle(obstacle: THREE.Object3D): void {
    obstacle.updateWorldMatrix(true, false);
    this.obstacles.push(new THREE.Box3().setFromObject(obstacle));
    console.log(
      `[CollisionManager] Added obstacle (total=${this.obstacles.length}).`,
    );
  }

  clearObstacles(): void {
    this.obstacles = [];
    console.log("[CollisionManager] Obstacles cleared.");
  }

  hasCollision(position: THREE.Vector3): boolean {
    const characterSphere = new THREE.Sphere(
      position.clone(),
      this.collisionRadius,
    );
    return this.obstacles.some((obstacle) =>
      obstacle.intersectsSphere(characterSphere),
    );
  }

  getCollisionRadius(): number {
    return this.collisionRadius;
  }
}
