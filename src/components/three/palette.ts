// Shared palette for the 3D scene: 1960s–70s illustrated aviation, warm paper.
// ink, orange, teal and mustard are the custom properties of the same name in styles/tokens.css,
// and sky is --sky-deep; the rest are scene-only tones derived from them (cream is a deeper --paper).
export const C = {
  cream: "#F4EAD5",
  creamShade: "#E4D6BA",
  ink: "#1F2A44",
  orange: "#E0662B",
  orangeDeep: "#C9551F",
  teal: "#2E7D74",
  mustard: "#D9A43C",
  sky: "#4F8FB0",
  glass: "#22314B",
  steel: "#8E96A3",
  rubber: "#22252C",
  propDark: "#2B2F38",
  panel: "#272D3B",
  panelDark: "#1B202B",
  interior: "#D8C7A6",
  interiorDark: "#B9A684",
  carpet: "#3B3F4A",
  headliner: "#EDE2CB",
  // landscape
  asphalt: "#4A4F5A",
  sea: "#5FA8A0",
  river: "#5C9FA2",
  sand: "#E6D3A3",
  rock: "#B7A487",
  forest: "#6F8F52",
  pine: "#4E7A4A",
  wheat: "#D8B46A",
  meadow: "#9DB66A",
  pasture: "#B9C77A",
  roof: "#C0623E",
  hangar: "#D9CBB0",
  // light
  lamp: "#F6C66B",
  cloud: "#FFFDF7",
  cloudGlow: "#FFF4E4",
} as const;

/** Arc colours for gauge levels 1..4 (teal, sky, mustard, orange). */
export const LEVEL_COLORS = [C.teal, C.sky, C.mustard, C.orange] as const;
