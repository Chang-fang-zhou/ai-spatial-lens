export type EffectLevel = "low" | "medium" | "high";

export type EffectConfig = {
  previewBlur: number;
  previewContrast: number;
  previewSaturate: number;
  overlayOpacity: number;
  vignetteOpacity: number;
  bloomOpacity: number;
  chromaShift: number;
  parallaxRange: number;
  viewerDepth: number;
};

export const EFFECT_PRESETS: Record<EffectLevel, EffectConfig> = {
  low: {
    previewBlur: 0.6,
    previewContrast: 1.05,
    previewSaturate: 1.08,
    overlayOpacity: 0.2,
    vignetteOpacity: 0.26,
    bloomOpacity: 0.14,
    chromaShift: 1.5,
    parallaxRange: 8,
    viewerDepth: 10
  },
  medium: {
    previewBlur: 1.1,
    previewContrast: 1.1,
    previewSaturate: 1.14,
    overlayOpacity: 0.26,
    vignetteOpacity: 0.34,
    bloomOpacity: 0.18,
    chromaShift: 2.8,
    parallaxRange: 12,
    viewerDepth: 16
  },
  high: {
    previewBlur: 1.5,
    previewContrast: 1.16,
    previewSaturate: 1.2,
    overlayOpacity: 0.32,
    vignetteOpacity: 0.42,
    bloomOpacity: 0.22,
    chromaShift: 4,
    parallaxRange: 16,
    viewerDepth: 22
  }
};
