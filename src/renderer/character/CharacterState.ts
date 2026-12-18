import * as THREE from "three";

export type CharacterStatus =
  | "unloaded"
  | "loading"
  | "loaded"
  | "ready"
  | "disposed";

export interface CharacterState {
  status: CharacterStatus;

  model: THREE.Group | null;

  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: number;

  isVisible: boolean;
}

export function createCharacterState(): CharacterState {
  return {
    status: "unloaded",

    model: null,

    position: new THREE.Vector3(),
    rotation: new THREE.Euler(),
    scale: 1,

    isVisible: false,
  };
}
