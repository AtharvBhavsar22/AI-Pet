import type {
  AnimateStep,
  BehaviourDefinition,
  BehaviourLibrary,
  BehaviourStep,
  ExitStep,
  FrameFill,
  MoveStep,
  MovementGait,
  ParallelStep,
  RotateStep,
  TeleportStep,
  TeleportRandomStep,
  Vector3JSON,
  WaitStep,
} from "./BehaviourTypes";

export function parseBehaviourLibrary(input: unknown): BehaviourLibrary {
  const record = expectRecord(input, "Behaviour library");
  const defaultBehaviour = expectString(
    record.defaultBehaviour,
    "defaultBehaviour",
  );
  const behaviours = expectArray(record.behaviours, "behaviours").map(
    (entry, index) => parseBehaviour(entry, `behaviours[${index}]`),
  );

  if (!behaviours.some((behaviour) => behaviour.id === defaultBehaviour)) {
    throw new Error(
      `[BehaviourLoader] Default behaviour was not found: ${defaultBehaviour}`,
    );
  }

  return { defaultBehaviour, behaviours };
}

export function parseBehaviour(
  input: unknown,
  label = "behaviour",
): BehaviourDefinition {
  const record = expectRecord(input, label);
  const id = expectString(record.id, `${label}.id`);
  const name = expectString(record.name, `${label}.name`);
  const steps = expectArray(record.steps, `${label}.steps`).map((step, index) =>
    parseStep(step, `${label}.steps[${index}]`, false),
  );

  const behaviour: BehaviourDefinition = { id, name, steps };

  if (record.group !== undefined) {
    behaviour.group = expectString(record.group, `${label}.group`);
  }

  return behaviour;
}

function parseStep(
  input: unknown,
  label: string,
  insideParallel: boolean,
): BehaviourStep {
  const record = expectRecord(input, label);
  const type = expectString(record.type, `${label}.type`);

  switch (type) {
    case "animate":
      return parseAnimateStep(record, label);
    case "move":
      return parseMoveStep(record, label);
    case "rotate":
      return parseRotateStep(record, label);
    case "wait":
      return parseWaitStep(record, label);
    case "teleport":
      return parseTeleportStep(record, label);
    case "teleport_random":
      return parseTeleportRandomStep(record, label);
    case "exit":
      return parseExitStep(record, label);
    case "parallel":
      if (insideParallel) {
        throw new Error(
          `[BehaviourLoader] ${label} cannot nest a parallel step inside another parallel step.`,
        );
      }

      return parseParallelStep(record, label);
    default:
      throw new Error(`[BehaviourLoader] ${label} has unknown type: ${type}`);
  }
}

function parseAnimateStep(
  record: Record<string, unknown>,
  label: string,
): AnimateStep {
  const step: AnimateStep = {
    type: "animate",
    animation: expectString(record.animation, `${label}.animation`),
  };

  const startFrame = optionalNumber(record.startFrame, `${label}.startFrame`);
  const endFrame = optionalNumber(record.endFrame, `${label}.endFrame`);
  const fps = optionalNumber(record.fps, `${label}.fps`);
  const duration = optionalNumber(record.duration, `${label}.duration`);
  const times = optionalNumber(record.times, `${label}.times`);
  const fade = optionalNumber(record.fade, `${label}.fade`);
  const timeScale = optionalNumber(record.timeScale, `${label}.timeScale`);

  if (startFrame !== undefined) step.startFrame = startFrame;
  if (endFrame !== undefined) step.endFrame = endFrame;
  if (fps !== undefined) step.fps = fps;
  if (duration !== undefined) step.duration = duration;
  if (times !== undefined) step.times = times;
  if (fade !== undefined) step.fade = fade;
  if (timeScale !== undefined) step.timeScale = timeScale;
  if (record.fill !== undefined) step.fill = expectFill(record.fill, label);
  if (record.inPlace !== undefined) {
    step.inPlace = expectBoolean(record.inPlace, `${label}.inPlace`);
  }
  if (record.movement !== undefined) {
    step.movement = expectGait(record.movement, label);
  }

  return step;
}

function parseMoveStep(
  record: Record<string, unknown>,
  label: string,
): MoveStep {
  const step: MoveStep = { type: "move" };

  if (record.to !== undefined) {
    step.to = expectVector(record.to, `${label}.to`);
  }

  if (record.relative !== undefined) {
    const rel = expectRecord(record.relative, `${label}.relative`);
    step.relative = {
      dx: expectNumber(rel.dx, `${label}.relative.dx`),
      dz: expectNumber(rel.dz, `${label}.relative.dz`),
    };
  }

  if (!step.to && !step.relative) {
    throw new Error(
      `[BehaviourLoader] ${label} must have either "to" or "relative".`,
    );
  }

  const speed = optionalNumber(record.speed, `${label}.speed`);
  if (speed !== undefined) step.speed = speed;

  if (record.movement !== undefined) {
    const gait = expectGait(record.movement, label);

    if (gait === "stationary") {
      throw new Error(
        `[BehaviourLoader] ${label}.movement cannot be stationary on a move step.`,
      );
    }

    step.movement = gait;
  }

  if (record.waypoints !== undefined) {
    step.waypoints = expectArray(record.waypoints, `${label}.waypoints`).map(
      (waypoint, index) =>
        expectVector(waypoint, `${label}.waypoints[${index}]`),
    );
  }

  return step;
}

function parseRotateStep(
  record: Record<string, unknown>,
  label: string,
): RotateStep {
  const step: RotateStep = { type: "rotate" };
  const x = optionalNumber(record.x, `${label}.x`);
  const y = optionalNumber(record.y, `${label}.y`);
  const z = optionalNumber(record.z, `${label}.z`);

  if (x !== undefined) step.x = x;
  if (y !== undefined) step.y = y;
  if (z !== undefined) step.z = z;

  return step;
}

function parseWaitStep(
  record: Record<string, unknown>,
  label: string,
): WaitStep {
  return {
    type: "wait",
    duration: expectNumber(record.duration, `${label}.duration`),
  };
}

function parseTeleportStep(
  record: Record<string, unknown>,
  label: string,
): TeleportStep {
  return {
    type: "teleport",
    to: expectVector(record.to, `${label}.to`),
  };
}

function parseTeleportRandomStep(
  record: Record<string, unknown>,
  label: string,
): TeleportRandomStep {
  const xs = expectArray(record.xs, `${label}.xs`).map((value, index) =>
    expectNumber(value, `${label}.xs[${index}]`),
  );

  if (xs.length === 0) {
    throw new Error(`[BehaviourLoader] ${label}.xs must not be empty.`);
  }

  return {
    type: "teleport_random",
    xs,
    y: expectNumber(record.y, `${label}.y`),
    z: expectNumber(record.z, `${label}.z`),
  };
}

function parseExitStep(
  record: Record<string, unknown>,
  label: string,
): ExitStep {
  const step: ExitStep = { type: "exit" };

  if (record.movement !== undefined) {
    const gait = expectGait(record.movement, label);

    if (gait === "stationary") {
      throw new Error(
        `[BehaviourLoader] ${label}.movement cannot be stationary on an exit step.`,
      );
    }

    step.movement = gait;
  }

  const speed = optionalNumber(record.speed, `${label}.speed`);
  if (speed !== undefined) step.speed = speed;

  const distance = optionalNumber(record.distance, `${label}.distance`);
  if (distance !== undefined) step.distance = distance;

  return step;
}

function parseParallelStep(
  record: Record<string, unknown>,
  label: string,
): ParallelStep {
  return {
    type: "parallel",
    steps: expectArray(record.steps, `${label}.steps`).map((step, index) =>
      parseStep(step, `${label}.steps[${index}]`, true),
    ),
  };
}

function expectFill(value: unknown, label: string): FrameFill {
  if (value === "once" || value === "loop" || value === "hold") {
    return value;
  }

  throw new Error(
    `[BehaviourLoader] ${label}.fill must be "once", "loop", or "hold".`,
  );
}

function expectGait(value: unknown, label: string): MovementGait {
  if (value === "stationary" || value === "walking" || value === "running") {
    return value;
  }

  throw new Error(
    `[BehaviourLoader] ${label}.movement must be "stationary", "walking", or "running".`,
  );
}

function expectVector(value: unknown, label: string): Vector3JSON {
  const record = expectRecord(value, label);

  return {
    x: expectNumber(record.x, `${label}.x`),
    y: expectNumber(record.y, `${label}.y`),
    z: expectNumber(record.z, `${label}.z`),
  };
}

function optionalNumber(value: unknown, label: string): number | undefined {
  if (value === undefined) return undefined;

  return expectNumber(value, label);
}

function expectNumber(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`[BehaviourLoader] ${label} must be a finite number.`);
  }

  return value;
}

function expectBoolean(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") {
    throw new Error(`[BehaviourLoader] ${label} must be true or false.`);
  }

  return value;
}

function expectString(value: unknown, label: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`[BehaviourLoader] ${label} must be a non-empty string.`);
  }

  return value;
}

function expectArray(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`[BehaviourLoader] ${label} must be an array.`);
  }

  return value;
}

function expectRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`[BehaviourLoader] ${label} must be an object.`);
  }

  return value as Record<string, unknown>;
}
