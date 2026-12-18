import * as THREE from "three";

import { CharacterTransform } from "./CharacterTransform";
import { CharacterLifecycle } from "./CharacterLifecycle";
import { CharacterLoader } from "./CharacterLoader";

import {
  createCharacterState,
  type CharacterState,
  type CharacterStatus,
} from "./CharacterState";

export class CharacterController {
  private state: CharacterState;
  private transform: CharacterTransform;
  private lifecycle: CharacterLifecycle;

  constructor(scene: THREE.Scene) {
    this.state = createCharacterState();
    this.transform = new CharacterTransform();
    this.lifecycle = new CharacterLifecycle(scene, new CharacterLoader(), this);

    console.log("[CharacterController] Initialized.");
  }

  async load(): Promise<THREE.Group> {
    this.state.status = "loading";
    try {
      const model = await this.lifecycle.initialize();
      this.state.status = "ready";
      console.log("[CharacterController] Character loaded and ready.");
      return model;
    } catch (error) {
      this.state.status = "unloaded";
      throw error;
    }
  }

  update(delta = 0): void {
    void delta;
    // Per-frame logic handled by AnimationPlayer + MovementController.
  }

  setModel(model: THREE.Group): void {
    this.state.model = model;
    this.state.status = "loaded";
    this.syncState();
    console.log("[CharacterController] Model attached to controller.");
  }

  getModel(): THREE.Group | null {
    return this.state.model;
  }

  getState(): CharacterState {
    return this.state;
  }

  getPosition(): THREE.Vector3 {
    return this.state.model
      ? this.transform.getPosition(this.state.model)
      : new THREE.Vector3();
  }

  getRotation(): THREE.Euler {
    return this.state.model
      ? this.transform.getRotation(this.state.model)
      : new THREE.Euler();
  }

  setPosition(position: THREE.Vector3): void {
    if (!this.state.model) return;
    this.transform.setPosition(this.state.model, position);
    this.syncState();
    console.log(
      `[CharacterController] Position set (${position.x}, ${position.y}, ${position.z}).`,
    );
  }

  setRotation(rotation: THREE.Euler): void {
    if (!this.state.model) return;
    this.transform.setRotation(this.state.model, rotation);
    this.syncState();
    console.log(
      `[CharacterController] Rotation set (${rotation.x}, ${rotation.y}, ${rotation.z}).`,
    );
  }

  setScale(scale: number): void {
    if (!this.state.model) return;
    this.transform.setScale(this.state.model, scale);
    this.syncState();
    console.log(`[CharacterController] Scale set (${scale}).`);
  }

  setVisibility(visible: boolean): void {
    if (!this.state.model) return;
    this.transform.setVisibility(this.state.model, visible);
    this.syncState();
    console.log(`[CharacterController] Visibility set (${visible}).`);
  }

  setStatus(status: CharacterStatus): void {
    this.state.status = status;
  }

  private syncState(): void {
    const model = this.state.model;
    if (!model) return;
    this.state.position.copy(model.position);
    this.state.rotation.copy(model.rotation);
    this.state.scale = model.scale.x;
    this.state.isVisible = model.visible;
  }

  dispose(): void {
    this.lifecycle.dispose();
    this.state.model = null;
    this.state.status = "disposed";
    this.state.isVisible = false;
    console.log("[CharacterController] Disposed.");
  }
}
