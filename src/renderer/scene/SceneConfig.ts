
export const SCENE_CONFIG = {
  worldHeight: 18,
  cameraDepth: 30,
  cameraNear: 0.1,
  cameraFar: 1000,

  maxPixelRatio: 2,
  antialias: true,

  referenceLine: {
    color: 0xffff00,
    startX: -50,
    endX: 50,
    startY: 0,
    endY: 20,
  },

  lighting: {
    ambientIntensity: 2,
    directionalIntensity: 2,
    directionalPosition: {
      x: 3,
      y: 6,
      z: 5,
    },
  },
} as const;
