import * as THREE from "three";

import libraryFile from "../behaviours/data/behaviours.json" with { type: "json" };
import testerFile from "../behaviours/data/tester.json" with { type: "json" };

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
import { BehaviourScheduler } from "../behaviours/BehaviourScheduler";
import { createPetBehaviourAPI } from "../behaviours/PetBehaviourAPI";

type TesterMode = "loop" | "once";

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
  private behaviours: BehaviourRegistry | null = null;
  private scheduler: BehaviourScheduler | null = null;

  private scene!: THREE.Scene;
  private camera!: THREE.OrthographicCamera;

  private resizeObserver!: ResizeObserver;
  private clock = new THREE.Clock();

  private animationFrameId = 0;
  private isRunning = false;
  private isInitialized = false;
  private disposed = false;

  private petApi: Window["pet"] | null = null;

  // ── Tester mode state ────────────────────────────────────────────
  private isTester = false;
  private testerMode: TesterMode = "loop";
  private testerBehaviourIds: string[] = [];
  private testerBehaviourIndex = 0;
  private testerReplayDelay = 0;
  private testerFinished = false;
  private static readonly TESTER_REPLAY_PAUSE = 1;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized || this.disposed) return;

    console.log("[PetRuntime] Initializing runtime...");

    try {
      const params = new URLSearchParams(window.location.search);
      this.isTester = params.get("tester") === "1";

      const modeParam = params.get("mode");
      this.testerMode = modeParam === "once" ? "once" : "loop";

      if (this.isTester) {
        console.log(
          `[PetRuntime] TESTER MODE — tester.json, mode=${this.testerMode}`,
        );
      }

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

    this.scheduler?.notifyManualPlay(behaviourId);
    this.testerFinished = false;
    await this.orchestrator.play(behaviourId);
  }

  /** Switch between "loop" and "once" at runtime from console. */
  setTesterMode(mode: TesterMode): void {
    this.testerMode = mode;
    this.testerFinished = false;
    this.testerReplayDelay = 0;
    console.log(`[PetRuntime] Tester mode set to: ${mode}`);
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

    const source = this.isTester ? testerFile : libraryFile;
    const library = parseBehaviourLibrary(source);
    this.behaviours = new BehaviourRegistry(library);

    this.orchestrator = new BehaviourOrchestrator({
      behaviours: this.behaviours,
      clips,
      loader: new AnimationLoader(),
      animation: this.animationFSM,
      movement: this.movement,
      movementState: this.movementFSM,
    });

    if (!this.isTester) {
      this.scheduler = new BehaviourScheduler(
        this.orchestrator,
        this.behaviours,
        {
          idleDelay: 5,
          exclude: [library.defaultBehaviour],
          useReviewGate: false,
        },
      );
    } else {
      this.testerBehaviourIds = library.behaviours.map((b) => b.id);
      this.testerBehaviourIndex = 0;

      console.log(
        `[PetRuntime] Tester loaded ${this.testerBehaviourIds.length} behaviours: ${this.testerBehaviourIds.join(", ")}`,
      );
    }

    this.petApi = createPetBehaviourAPI({
      orchestrator: this.orchestrator,
      registry: this.behaviours,
    });

    // Expose mode switch to console
    const api = this.petApi as Window["pet"] & {
      setTesterMode?: (m: TesterMode) => void;
    };
    api.setTesterMode = (m: TesterMode) => this.setTesterMode(m);

    window.pet = api;
  }

  private async playStartupBehaviour(): Promise<void> {
    if (!this.orchestrator || this.disposed) return;

    const requested = new URLSearchParams(window.location.search).get(
      "behaviour",
    );

    const source = this.isTester ? testerFile : libraryFile;
    const library = parseBehaviourLibrary(source);

    const behaviourId =
      requested ||
      (this.isTester ? this.testerBehaviourIds[0] : library.defaultBehaviour);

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
    this.scheduler?.update(delta);
    this.movement?.update(delta);
    this.movementFSM?.update(delta);
    this.animationFSM?.update(delta);
    this.characterController.update();

    // ── Tester cycling ────────────────────────────────────────────
    if (
      this.isTester &&
      this.orchestrator &&
      this.testerBehaviourIds.length > 0 &&
      !this.testerFinished
    ) {
      if (this.orchestrator.isSettled()) {
        this.testerReplayDelay += delta;

        if (this.testerReplayDelay >= PetRuntime.TESTER_REPLAY_PAUSE) {
          this.testerReplayDelay = 0;

          if (this.testerMode === "once") {
            // Stop after the current behaviour finishes.
            this.testerFinished = true;
            console.log(
              `[PetRuntime] Tester mode=once — finished on: ${this.testerBehaviourIds[this.testerBehaviourIndex]}`,
            );
            return;
          }

          // Loop mode — advance to next behaviour (wrap around)
          this.testerBehaviourIndex =
            (this.testerBehaviourIndex + 1) % this.testerBehaviourIds.length;

          const nextId = this.testerBehaviourIds[this.testerBehaviourIndex];

          if (nextId) {
            console.log(`[PetRuntime] Tester cycling to: ${nextId}`);
            void this.orchestrator.play(nextId);
          }
        }
      } else {
        this.testerReplayDelay = 0;
      }
    }
  }

  private render(): void {
    this.renderManager.render(this.scene, this.camera);
  }

  dispose(): void {
    this.disposed = true;
    this.isRunning = false;

    cancelAnimationFrame(this.animationFrameId);

    this.resizeObserver?.disconnect();

    this.scheduler?.setEnabled(false);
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

    this.scheduler = null;
    this.orchestrator = null;
    this.behaviours = null;
    this.animationFSM = null;
    this.movementFSM = null;
    this.movement = null;
    this.petApi = null;
    this.isInitialized = false;

    console.log("[PetRuntime] Runtime disposed.");
  }
}
