import * as THREE from "three";

export class CharacterTransform {
  setPosition(model: THREE.Object3D, position: THREE.Vector3): void {
    model.position.copy(position);
  }

  setRotation(model: THREE.Object3D, rotation: THREE.Euler): void {
    model.rotation.copy(rotation);
  }

  setScale(model: THREE.Object3D, scale: number): void {
    model.scale.setScalar(scale);
  }

  setVisibility(model: THREE.Object3D, visible: boolean): void {
    model.visible = visible;
  }

  getPosition(model: THREE.Object3D): THREE.Vector3 {
    return model.position.clone();
  }

  getRotation(model: THREE.Object3D): THREE.Euler {
    return model.rotation.clone();
  }

  getScale(model: THREE.Object3D): THREE.Vector3 {
    return model.scale.clone();
  }
}
