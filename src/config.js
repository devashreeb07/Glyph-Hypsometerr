export const GAME_CONFIG = {
  width: 1280,
  height: 720,
  maxDeltaSeconds: 0.05,
  dustCount: 48,
  windStreakCount: 16,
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
