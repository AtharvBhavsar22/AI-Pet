import * as THREE from "three";

import { PositionManager } from "./PositionManager";
import { PathPlanner } from "./PathPlanner";
import { BoundaryManager } from "./BoundaryManager";
import { CollisionManager } from "./CollisionManager";

import { MOVEMENT_CONFIG } from "./MovementConfig";

export class NavigationController {
  private positionManager: PositionManager;
  private pathPlanner: PathPlanner;
  private boundaryManager: BoundaryManager;
  private collisionManager: CollisionManager;
  private path: THREE.Vector3[] = [];
  private currentWaypoint = 0;
  private speed: number;
  private isNavigating = false;

  constructor(
    positionManager: PositionManager,
    pathPlanner: PathPlanner,
    boundaryManager: BoundaryManager,
    collisionManager: CollisionManager,
    speed: number = MOVEMENT_CONFIG.defaultSpeed,
  ) {
    this.positionManager = positionManager;
    this.pathPlanner = pathPlanner;
    this.boundaryManager = boundaryManager;
    this.collisionManager = collisionManager;
    this.speed = speed;
  }

  moveTo(destination: THREE.Vector3, waypoints: THREE.Vector3[] = []): void {
    this.path = this.pathPlanner.createPath(destination, waypoints);
    this.currentWaypoint = 0;
    this.isNavigating = this.path.length > 0;
    console.log(
      `[NavigationController] Navigating to (${destination.x}, ${destination.y}, ${destination.z}) waypoints=${waypoints.length} speed=${this.speed}`,
    );
  }

  update(delta: number): boolean {
    if (!this.isNavigating) return false;

    const target = this.path[this.currentWaypoint];
    if (!target) {
      this.stop();
      return false;
    }

    const currentPosition = this.positionManager.getPosition();

    // Distance in XZ only — Y is owned by AnimationPlayer.groundFeet().
    const dx = target.x - currentPosition.x;
    const dz = target.z - currentPosition.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance <= MOVEMENT_CONFIG.positionTolerance) {
      this.positionManager.setPosition(
        new THREE.Vector3(target.x, currentPosition.y, target.z),
      );
      this.currentWaypoint++;
      if (this.currentWaypoint >= this.path.length) {
        console.log("[NavigationController] Destination reached.");
        this.stop();
        return false;
      }
      return true;
    }

    const dirX = dx / distance;
    const dirZ = dz / distance;

    const movementDistance = Math.min(this.speed * delta, distance);
    const nextPosition = new THREE.Vector3(
      currentPosition.x + dirX * movementDistance,
      currentPosition.y,
      currentPosition.z + dirZ * movementDistance,
    );

    const boundedPosition = this.boundaryManager.clampPosition(nextPosition);

    if (this.collisionManager.hasCollision(boundedPosition)) {
      console.log("[NavigationController] Collision detected — stopping.");
      this.stop();
      return false;
    }

    this.positionManager.setPosition(boundedPosition);
    return true;
  }

  stop(): void {
    if (this.isNavigating) {
      console.log("[NavigationController] Movement stopped.");
    }
    this.path = [];
    this.currentWaypoint = 0;
    this.isNavigating = false;
  }

  setSpeed(speed: number): void {
    if (!Number.isFinite(speed) || speed <= 0) {
      throw new Error(
        "[NavigationController] Speed must be a positive finite number.",
      );
    }
    this.speed = speed;
    console.log(`[NavigationController] Speed set to ${speed}.`);
  }

  getSpeed(): number {
    return this.speed;
  }

  isMoving(): boolean {
    return this.isNavigating;
  }

  getCurrentWaypoint(): THREE.Vector3 | null {
    return this.path[this.currentWaypoint]?.clone() ?? null;
  }

  getRemainingWaypoints(): THREE.Vector3[] {
    return this.path.slice(this.currentWaypoint).map((point) => point.clone());
  }
}
