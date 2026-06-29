import { EffectConfig } from "@/lib/effects";

type CaptureResult = {
  dataUrl: string;
  width: number;
  height: number;
};

export function captureVideoFrame(
  video: HTMLVideoElement,
  effect: EffectConfig
): CaptureResult | null {
  const width = video.videoWidth;
  const height = video.videoHeight;

  if (!width || !height) {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  context.drawImage(video, 0, 0, width, height);
  applyLensLook(context, width, height, effect);

  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.92),
    width,
    height
  };
}

function applyLensLook(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  effect: EffectConfig
) {
  const centerX = width / 2;
  const centerY = height / 2;

  context.save();
  context.globalCompositeOperation = "screen";
  context.globalAlpha = effect.bloomOpacity;
  const glow = context.createRadialGradient(
    centerX,
    centerY * 0.76,
    width * 0.02,
    centerX,
    centerY,
    width * 0.56
  );
  glow.addColorStop(0, "rgba(186, 231, 255, 0.44)");
  glow.addColorStop(0.35, "rgba(88, 158, 255, 0.16)");
  glow.addColorStop(1, "rgba(5, 7, 11, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.restore();

  context.save();
  context.globalCompositeOperation = "multiply";
  context.globalAlpha = effect.vignetteOpacity;
  const vignette = context.createRadialGradient(
    centerX,
    centerY,
    width * 0.18,
    centerX,
    centerY,
    width * 0.75
  );
  vignette.addColorStop(0, "rgba(15, 18, 24, 0)");
  vignette.addColorStop(0.7, "rgba(10, 14, 20, 0.08)");
  vignette.addColorStop(1, "rgba(2, 4, 8, 0.88)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, width, height);
  context.restore();

  context.save();
  context.globalCompositeOperation = "overlay";
  context.globalAlpha = effect.overlayOpacity;
  context.fillStyle = "rgba(114, 179, 255, 0.14)";
  context.fillRect(0, 0, width, height);
  context.restore();

  context.save();
  context.globalCompositeOperation = "screen";
  context.globalAlpha = Math.min(effect.chromaShift * 0.035, 0.18);
  context.filter = `blur(${Math.max(effect.chromaShift * 0.45, 0.8)}px)`;
  context.drawImage(canvasOffset(context.canvas, effect.chromaShift, 0), 0, 0);
  context.restore();
}

function canvasOffset(
  source: HTMLCanvasElement,
  dx: number,
  dy: number
): HTMLCanvasElement {
  const clone = document.createElement("canvas");
  clone.width = source.width;
  clone.height = source.height;
  const context = clone.getContext("2d");

  if (!context) {
    return clone;
  }

  context.drawImage(source, dx, dy, source.width, source.height, 0, 0, source.width, source.height);
  return clone;
}
