import * as THREE from "three";

import { RotationController } from "./RotationController";
import { NavigationController } from "./NavigationController";
import { PathPlanner } from "./PathPlanner";
import { PositionManager } from "./PositionManager";
import { BoundaryManager } from "./BoundaryManager";
import { MovementSynchronizer } from "./MovementSynchronizer";
import { CollisionManager } from "./CollisionManager";

import type { MovementBounds } from "./MovementConfig";

export class MovementController {
  private positionManager: PositionManager;
  private rotationController: RotationController;
  private navigationController: NavigationController;
  private boundaryManager: BoundaryManager;
  private collisionManager: CollisionManager;
  private movementSynchronizer: MovementSynchronizer;

  constructor(
    model: THREE.Object3D,
    onMovementStateChange?: (state: "idle" | "moving") => void,
  ) {
    this.positionManager = new PositionManager(model);
    this.rotationController = new RotationController(model);
    this.boundaryManager = new BoundaryManager();
    this.collisionManager = new CollisionManager();
    this.navigationController = new NavigationController(
      this.positionManager,
      new PathPlanner(),
      this.boundaryManager,
      this.collisionManager,
    );
    this.movementSynchronizer = new MovementSynchronizer(onMovementStateChange);
    console.log("[MovementController] Initialized.");
  }

  moveTo(destination: THREE.Vector3, waypoints: THREE.Vector3[] = []): void {
    this.navigationController.moveTo(destination, waypoints);
    this.syncMovementState();
  }

  rotateTo(rotation: THREE.Euler): void {
    this.rotationController.rotateTo(rotation);
  }

  update(delta: number): void {
    const isMoving = this.navigationController.update(delta);
    this.rotationController.update(delta);
    this.movementSynchronizer.setState(isMoving ? "moving" : "idle");
  }

  stop(): void {
    this.navigationController.stop();
    this.rotationController.stop();
    this.movementSynchronizer.reset();
  }

  setSpeed(speed: number): void {
    this.navigationController.setSpeed(speed);
  }

  setBounds(bounds: MovementBounds): void {
    this.boundaryManager.setBounds(bounds);
  }

  clearBounds(): void {
    this.boundaryManager.clearBounds();
  }

  setObstacles(obstacles: THREE.Object3D[]): void {
    this.collisionManager.setObstacles(obstacles);
  }

  addObstacle(obstacle: THREE.Object3D): void {
    this.collisionManager.addObstacle(obstacle);
  }

  clearObstacles(): void {
    this.collisionManager.clearObstacles();
  }

  /** Instantly move the character to a position (used by teleport step). */
  setPosition(position: THREE.Vector3): void {
    this.positionManager.setPosition(position);
  }

  getPosition(): THREE.Vector3 {
    return this.positionManager.getPosition();
  }

  getRotation(): THREE.Euler {
    return this.rotationController.getRotation();
  }

  isMoving(): boolean {
    return this.navigationController.isMoving();
  }

  isRotating(): boolean {
    return this.rotationController.isRotating();
  }

  private syncMovementState(): void {
    this.movementSynchronizer.setState(
      this.navigationController.isMoving() ? "moving" : "idle",
    );
  }

  dispose(): void {
    this.stop();
    this.boundaryManager.clearBounds();
    this.collisionManager.clearObstacles();
    console.log("[MovementController] Disposed.");
  }
}
