import type { PresetConfig } from "react-native-animated-glow";

export const AnimatedButtonPreset: PresetConfig = {
  outlineWidth: 0,
  randomness: 0.01,
  animationSpeed: 1,
  cornerRadius: 1000,
  borderSpeedMultiplier: 1,
  backgroundColor: "#fdecef",

  glowLayers: [
    {
      glowPlacement: "inside",
      colors: [
        "rgba(255, 105, 180, 1)",
        "rgba(255, 20, 147, 1)",
        "rgba(219, 112, 147, 1)",
        "rgba(255, 182, 193, 1)",
        "rgba(255, 160, 180, 1)",
        "rgba(255, 140, 170, 1)",
        "rgba(255, 120, 160, 1)",
      ],
      glowSize: 24,
      opacity: 0.3,
      speedMultiplier: 1,
      coverage: 1,
      relativeOffset: 0,
    },

    {
      glowPlacement: "inside",
      colors: [
        "rgba(255, 210, 220, 1)",
        "rgba(255, 220, 230, 1)",
        "rgba(255, 200, 215, 1)",
        "rgba(255, 230, 240, 1)",
        "rgba(250, 215, 230, 1)",
        "rgba(255, 225, 235, 1)",
      ],
      glowSize: 6,
      opacity: 0.5,
      speedMultiplier: 1,
      coverage: 1,
      relativeOffset: 0,
    },

    {
      glowPlacement: "inside",
      colors: [
        "rgba(255, 245, 248, 1)",
        "rgba(255, 250, 252, 1)",
        "rgba(255, 240, 245, 1)",
        "rgba(255, 255, 255, 1)",
      ],
      glowSize: 1,
      opacity: 1,
      speedMultiplier: 1,
      coverage: 1,
      relativeOffset: 0,
    },

    {
      glowPlacement: "inside",
      colors: [
        "rgba(255, 105, 180, 1)",
        "rgba(255, 160, 200, 1)",
        "rgba(255, 120, 180, 1)",
        "rgba(255, 20, 147, 1)",
      ],
      glowSize: [0, 4, 4, 0],
      opacity: 0.2,
      speedMultiplier: 2,
      coverage: 0.4,
      relativeOffset: 0,
    },

    {
      glowPlacement: "inside",
      colors: ["rgba(255, 250, 252, 1)", "rgba(255, 235, 245, 1)", "rgba(255, 245, 250, 1)"],
      glowSize: [0, 2, 0],
      opacity: 0.2,
      speedMultiplier: 2,
      coverage: 0.4,
      relativeOffset: 0,
    },
  ],
};
