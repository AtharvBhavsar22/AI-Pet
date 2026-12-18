import { useEffect, useRef } from "react";

import { PetRuntime } from "../core/PetRuntime";

export default function PetScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    console.log("[PetScene] Mounted.");

    const runtime = new PetRuntime(container);

    runtime.initialize().catch((error) => {
      console.error("[PetScene] Runtime initialization failed:", error);
    });

    return () => {
      console.log("[PetScene] Unmounting — disposing runtime.");
      runtime.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="pet-scene"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    />
  );
}
