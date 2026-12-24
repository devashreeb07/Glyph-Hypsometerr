export const GAME_CONFIG = {
  width: 1280,
  height: 720,
  maxDeltaSeconds: 0.05,
  dustCount: 48,
  windStreakCount: 16,
};

export const LEVEL_CONFIGS = {
  1: {
    name: "The First Measurement",
    tolerancePsi: 8,
    timeLimit: 120,
    hasDesertWinds: false,
    hasReversingTide: false,
    nodes: [
      { id: 1, label: "N1", x: 460, y: 465, targetElevation: 35 },
      { id: 2, label: "N2", x: 820, y: 465, targetElevation: 72 },
    ],
  },
  2: {
    name: "Reversing Tide Challenge",
    tolerancePsi: 6,
    timeLimit: 105,
    hasDesertWinds: true,
    hasReversingTide: true,
    nodes: [
      { id: 1, label: "N1", x: 367, y: 318, targetElevation: 28 },
      { id: 2, label: "N2", x: 515, y: 495, targetElevation: 52 },
      { id: 3, label: "N3", x: 765, y: 495, targetElevation: 76 },
    ],
  },
  3: {
    name: "The Eroding Monolith",
    tolerancePsi: 5,
    timeLimit: 95,
    hasDesertWinds: true,
    hasReversingTide: true,
    nodes: [
      { id: 1, label: "N1", x: 367, y: 318, targetElevation: 26 },
      { id: 2, label: "N2", x: 515, y: 495, targetElevation: 48 },
      { id: 3, label: "N3", x: 765, y: 495, targetElevation: 68 },
      { id: 4, label: "N4", x: 913, y: 318, targetElevation: 84 },
    ],
  },
  4: {
    name: "The Grand Hypsometer Trial",
    tolerancePsi: 4,
    timeLimit: 90,
    hasDesertWinds: true,
    hasReversingTide: true,
    nodes: [
      { id: 1, label: "N1", x: 367, y: 318, targetElevation: 22 },
      { id: 2, label: "N2", x: 515, y: 495, targetElevation: 44 },
      { id: 3, label: "N3", x: 765, y: 495, targetElevation: 66 },
      { id: 4, label: "N4", x: 913, y: 318, targetElevation: 88 },
    ],
  },
};

export const GAME_STATES = {
  MENU: "MENU",
  INTRO: "INTRO",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER",
};

export const PALETTE = {
  skyTop: "#2c2238",
  skyMid: "#7d4534",
  skyHorizon: "#e7a259",
  sunCore: "#fff2c6",
  sunHalo: "rgba(255, 198, 108, 0.32)",
  mesaFar: "#6c3f34",
  mesaMid: "#8d5034",
  duneFar: "#b87442",
  duneNear: "#c98549",
  sandFloorLight: "#dfab6d",
  sandFloorDark: "#8f542c",
  stoneLight: "#cfa068",
  stoneMid: "#9c683c",
  stoneDark: "#4e2f1b",
  stoneDeep: "#2c190e",
  glyphGlow: "#57e0d6",
  glyphDim: "rgba(87, 224, 214, 0.25)",
};

export const COURT_GEOMETRY = {
  horizonY: 360,
  backLeftX: 290,
  backRightX: 990,
  backY: 425,
  frontLeftX: 80,
  frontRightX: 1200,
  frontY: 690,
  pillars: [
    { x: 205, topY: 168, width: 58, height: 290, side: "left" },
    { x: 1017, topY: 168, width: 58, height: 290, side: "right" },
    { x: 350, topY: 245, width: 34, height: 185, side: "inner-left" },
    { x: 896, topY: 245, width: 34, height: 185, side: "inner-right" },
  ],
};
