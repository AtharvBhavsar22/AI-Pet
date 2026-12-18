import * as THREE from "three";

export class PathPlanner {
  createPath(
    destination: THREE.Vector3,
    waypoints: THREE.Vector3[] = [],
  ): THREE.Vector3[] {
    const path = [
      ...waypoints.map((point) => point.clone()),
      destination.clone(),
    ];
    console.log(
      `[PathPlanner] Path created (waypoints=${waypoints.length}, target=${destination.toArray()}).`,
    );
    return path;
  }

  getDirectPath(destination: THREE.Vector3): THREE.Vector3[] {
    return this.createPath(destination);
  }
}
