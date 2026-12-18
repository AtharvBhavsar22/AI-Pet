import * as THREE from "three";

import libraryFile from "../behaviours/data/behaviours.json" with { type: "json" };

import { SceneManager } from "../scene/SceneManager";
import { CameraController } from "../scene/CameraController";
import { RenderManager } from "../scene/RenderManager";

import { CharacterController } from "../character/CharacterController";

import { AnimationLoader } from "../animation/AnimationLoader";
import { AnimationRegistry } from "../animation/AnimationRegistry";
import { AnimationPlayer } from "../animation/AnimationPlayer";
import { AnimationFSM } from "../animation/fsm/AnimationFSM";

import { MovementController } from "../movement/MovementController";
import { MovementFSM } from "../movement/fsm/MovementFSM";

import { parseBehaviourLibrary } from "../behaviours/BehaviourLoader";
import { BehaviourRegistry } from "../behaviours/BehaviourRegistry";
import { BehaviourOrchestrator } from "../behaviours/BehaviourOrchestrator";
import type { BehaviourDefinition } from "../behaviours/BehaviourTypes";

export class PetRuntime {
  private container: HTMLElement;

  private sceneManager!: SceneManager;
  private cameraController!: CameraController;
  private renderManager!: RenderManager;

  private characterController!: CharacterController;

  private animationFSM: AnimationFSM | null = null;
  private movement: MovementController | null = null;
  private movementFSM: MovementFSM | null = null;
  private orchestrator: BehaviourOrchestrator | null = null;

  private scene!: THREE.Scene;
  private camera!: THREE.OrthographicCamera;

  private resizeObserver!: ResizeObserver;
  private clock = new THREE.Clock();

  private animationFrameId = 0;
  private isRunning = false;
  private isInitialized = false;
  private disposed = false;

  private petApi: Window["pet"] | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized || this.disposed) return;

    console.log("[PetRuntime] Initializing runtime...");

    try {
      this.initializeScene();
      this.initializeCharacter();

      await this.characterController.load();

      if (this.disposed) {
        this.characterController.dispose();
        return;
      }

      this.initializeBehaviour();
      this.initializeResizeObserver();

      this.isInitialized = true;
      this.isRunning = true;
      this.clock.start();

      console.log("[PetRuntime] Runtime initialized.");

      this.start();
      void this.playStartupBehaviour();
    } catch (error) {
      console.error("[PetRuntime] Runtime initialization failed:", error);

      this.dispose();

      throw error;
    }
  }

  async play(behaviourId: string): Promise<void> {
    if (!this.orchestrator) {
      throw new Error("[PetRuntime] Behaviour orchestrator is not ready.");
    }

    await this.orchestrator.play(behaviourId);
  }

  private initializeScene(): void {
    this.sceneManager = new SceneManager();
    this.scene = this.sceneManager.getScene();

    this.cameraController = new CameraController(
      this.container.clientWidth,
      this.container.clientHeight,
    );

    this.camera = this.cameraController.getCamera();

    this.renderManager = new RenderManager(this.container);
  }

  private initializeCharacter(): void {
    this.characterController = new CharacterController(this.scene);
  }

  private initializeBehaviour(): void {
    const model = this.characterController.getModel();

    if (!model) {
      throw new Error("[PetRuntime] Character model is missing.");
    }

    const clips = new AnimationRegistry();
    const player = new AnimationPlayer(model, clips);
    this.animationFSM = new AnimationFSM(player);

    this.movement = new MovementController(model);
    this.movementFSM = new MovementFSM({
      setSpeed: (speed) => {
        this.movement?.setSpeed(speed);
      },
      stopMovement: () => {
        this.movement?.stop();
      },
      stopRotation: () => {
        this.movement?.stop();
      },
      isMoving: () => this.movement?.isMoving() ?? false,
      isRotating: () => this.movement?.isRotating() ?? false,
      isFalling: () => false,
    });

    const behaviours = new BehaviourRegistry(parseBehaviourLibrary(libraryFile));

    this.orchestrator = new BehaviourOrchestrator({
      behaviours,
      clips,
      loader: new AnimationLoader(),
      animation: this.animationFSM,
      movement: this.movement,
      movementState: this.movementFSM,
    });

    this.petApi = {
      play: (behaviourId: string) => this.play(behaviourId),
      playDefinition: (behaviour: BehaviourDefinition) => {
        if (!this.orchestrator) {
          return Promise.reject(
            new Error("[PetRuntime] Behaviour orchestrator is not ready."),
          );
        }

        return this.orchestrator.playDefinition(behaviour);
      },
      list: () => this.orchestrator?.list() ?? [],
    };

    window.pet = this.petApi;
  }

  private async playStartupBehaviour(): Promise<void> {
    if (!this.orchestrator || this.disposed) return;

    const requested = new URLSearchParams(window.location.search).get(
      "behaviour",
    );
    const behaviourId = requested ?? this.orchestrator.list().includes("walk_and_wave")
      ? requested || "walk_and_wave"
      : (this.orchestrator.list()[0] ?? "");

    if (!behaviourId) return;

    try {
      await this.orchestrator.play(behaviourId);
    } catch (error) {
      console.error("[PetRuntime] Failed to play startup behaviour:", error);
    }
  }

  private initializeResizeObserver(): void {
    const resize = () => {
      this.renderManager.resize(
        this.container.clientWidth,
        this.container.clientHeight,
        this.cameraController,
      );
    };

    this.resizeObserver = new ResizeObserver(resize);

    this.resizeObserver.observe(this.container);

    resize();
  }

  private start(): void {
    const update = () => {
      if (!this.isRunning) return;

      this.animationFrameId = requestAnimationFrame(update);

      const delta = Math.min(this.clock.getDelta(), 0.05);

      this.update(delta);

      this.render();
    };

    update();
  }

  private update(delta: number): void {
    this.orchestrator?.update(delta);
    this.movement?.update(delta);
    this.movementFSM?.update(delta);
    this.animationFSM?.update(delta);
    this.characterController.update();
  }

  private render(): void {
    this.renderManager.render(this.scene, this.camera);
  }

  dispose(): void {
    this.disposed = true;
    this.isRunning = false;

    cancelAnimationFrame(this.animationFrameId);

    this.resizeObserver?.disconnect();

    this.orchestrator?.dispose();
    this.animationFSM?.dispose();
    this.movementFSM?.dispose();
    this.movement?.dispose();
    this.characterController?.dispose();

    this.sceneManager?.dispose();
    this.cameraController?.dispose();
    this.renderManager?.dispose();

    if (window.pet === this.petApi) {
      Reflect.deleteProperty(window, "pet");
    }

    this.orchestrator = null;
    this.animationFSM = null;
    this.movementFSM = null;
    this.movement = null;
    this.petApi = null;
    this.isInitialized = false;

    console.log("[PetRuntime] Runtime disposed.");
  }
}
