const WHITE = "#ffffff";
const INK = "#1f2a37";
const TEXT_CONTRAST = 4.5;
const LARGE_TEXT_CONTRAST = 3;
const GRAPHIC_CONTRAST = 3;
const STRONG_TEXT_CONTRAST = 11;
const TEXT_STEP_TARGET = 4.6;
const HOVER_DARKEN = 0.05;
const LIGHTNESS_STEP = 0.005;
const MAX_LIGHTNESS_SHIFT = 0.6;
const GAMUT_SEARCH_ITERATIONS = 24;
const COMPACT_BAND_SPACE = "var(--space-l)";
const ROOMY_BAND_SPACE = "var(--space-xl)";
const FOOTER_LINE_WIDTH = "4px";

const LIGHT_STEPS = [
  { lightness: 0.99, chromaRatio: 0.08 },
  { lightness: 0.975, chromaRatio: 0.16 },
  { lightness: 0.95, chromaRatio: 0.28 },
  { lightness: 0.92, chromaRatio: 0.4 },
  { lightness: 0.885, chromaRatio: 0.52 },
  { lightness: 0.84, chromaRatio: 0.62 },
  { lightness: 0.78, chromaRatio: 0.74 },
  { lightness: 0.7, chromaRatio: 0.88 },
];

const STEP = {
  activeBackground: 2,
  focus: 7,
  text: 10,
  strongText: 11,
};

const toLinear = (channel) => {
  const srgb = channel / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
};

const toGamma = (linear) =>
  linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;

const hexToRgb = (hex) => {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const rgbToHex = (rgb) =>
  "#" +
  rgb
    .map((channel) =>
      Math.round(Math.min(255, Math.max(0, channel)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

const hexToOklch = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    lightness,
    chroma: Math.hypot(a, bAxis),
    hue: Math.atan2(bAxis, a),
  };
};

const oklchToLinearRgb = (lightness, chroma, hue) => {
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707612701 * s,
  ];
};

const isInGamut = (linearRgb) =>
  linearRgb.every((channel) => channel >= -0.0001 && channel <= 1.0001);

const largestChromaInGamut = (lightness, chroma, hue) => {
  if (isInGamut(oklchToLinearRgb(lightness, chroma, hue))) return chroma;
  let low = 0;
  let high = chroma;
  for (let i = 0; i < GAMUT_SEARCH_ITERATIONS; i++) {
    const middle = (low + high) / 2;
    if (isInGamut(oklchToLinearRgb(lightness, middle, hue))) low = middle;
    else high = middle;
  }
  return low;
};

const oklchToHex = (lightness, chroma, hue) => {
  const safeChroma = largestChromaInGamut(lightness, chroma, hue);
  return rgbToHex(
    oklchToLinearRgb(lightness, safeChroma, hue).map(
      (channel) => toGamma(Math.max(0, channel)) * 255,
    ),
  );
};

const relativeLuminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (hex, otherHex) => {
  const [lighter, darker] = [
    relativeLuminance(hex),
    relativeLuminance(otherHex),
  ].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

const darkestShadeReaching = (seed, chromaRatio, targetContrast) => {
  for (
    let lightness = Math.min(seed.lightness, 0.72);
    lightness > 0.05;
    lightness -= LIGHTNESS_STEP
  ) {
    const shade = oklchToHex(lightness, seed.chroma * chromaRatio, seed.hue);
    if (contrastRatio(shade, WHITE) >= targetContrast) return shade;
  }
  return INK;
};

export const buildShadeScale = (hex) => {
  const seed = hexToOklch(hex);
  const lightShades = LIGHT_STEPS.map((step) =>
    oklchToHex(step.lightness, seed.chroma * step.chromaRatio, seed.hue),
  );
  const hoverShade = oklchToHex(
    seed.lightness - HOVER_DARKEN,
    seed.chroma,
    seed.hue,
  );
  return [
    ...lightShades,
    hex,
    hoverShade,
    darkestShadeReaching(seed, 0.9, TEXT_STEP_TARGET),
    darkestShadeReaching(seed, 0.5, STRONG_TEXT_CONTRAST),
  ];
};

const surfaceWithText = (background, text) => ({ background, text });

export const readableSurface = (hex) => {
  if (contrastRatio(hex, WHITE) >= TEXT_CONTRAST)
    return surfaceWithText(hex, WHITE);
  if (contrastRatio(hex, INK) >= TEXT_CONTRAST)
    return surfaceWithText(hex, INK);

  const seed = hexToOklch(hex);
  for (
    let shift = LIGHTNESS_STEP;
    shift < MAX_LIGHTNESS_SHIFT;
    shift += LIGHTNESS_STEP
  ) {
    const lighter = oklchToHex(
      Math.min(0.99, seed.lightness + shift),
      seed.chroma,
      seed.hue,
    );
    if (contrastRatio(lighter, INK) >= TEXT_CONTRAST)
      return surfaceWithText(lighter, INK);
    const darker = oklchToHex(
      Math.max(0.05, seed.lightness - shift),
      seed.chroma,
      seed.hue,
    );
    if (contrastRatio(darker, WHITE) >= TEXT_CONTRAST)
      return surfaceWithText(darker, WHITE);
  }
  return surfaceWithText(INK, WHITE);
};

const darkenForHover = (hex) => {
  const seed = hexToOklch(hex);
  return oklchToHex(seed.lightness - HOVER_DARKEN, seed.chroma, seed.hue);
};

const isVisibleOnWhite = (hex) => contrastRatio(hex, WHITE) >= GRAPHIC_CONTRAST;

const logoColours = (primaryColor, secondaryColor) => {
  if (isVisibleOnWhite(primaryColor) || !isVisibleOnWhite(secondaryColor))
    return { petals: primaryColor, centre: secondaryColor };
  return { petals: secondaryColor, centre: primaryColor };
};

export const pickThemeEdition = (editions) => {
  const activeEditionsWithColors = editions.filter(
    (edition) =>
      edition.state === "ACTIVE" &&
      edition.primaryColor &&
      edition.secondaryColor,
  );
  const byNewestYear = [...activeEditionsWithColors].sort(
    (a, b) => b.year - a.year,
  );
  return byNewestYear[0] ?? null;
};

export const editionThemeTokens = ({ primaryColor, secondaryColor }) => {
  const logo = logoColours(primaryColor, secondaryColor);
  const primaryShades = buildShadeScale(primaryColor);
  const button = readableSurface(primaryColor);
  const band = readableSurface(secondaryColor);
  const bandTitle =
    contrastRatio(primaryColor, band.background) >= LARGE_TEXT_CONTRAST
      ? primaryColor
      : band.text;

  return {
    "--color-edition-button": button.background,
    "--color-edition-button-ink": button.text,
    "--color-edition-button-hover": darkenForHover(button.background),
    "--color-edition-link": primaryShades[STEP.text],
    "--color-edition-active": primaryShades[STEP.activeBackground],
    "--color-edition-active-ink": primaryShades[STEP.strongText],
    "--color-edition-focus": primaryShades[STEP.focus],
    "--color-edition-band": band.background,
    "--color-edition-band-ink": band.text,
    "--color-edition-band-title": bandTitle,
    "--color-edition-dots": primaryColor,
    "--space-edition-band":
      band.text === INK ? COMPACT_BAND_SPACE : ROOMY_BAND_SPACE,
    "--color-logo-petals": logo.petals,
    "--color-logo-centre": logo.centre,
    "--color-logo-text": INK,
    "--color-edition-footer-line": band.background,
    "--edition-footer-line-width": FOOTER_LINE_WIDTH,
  };
};
