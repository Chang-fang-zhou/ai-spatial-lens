"use client";

import { useMemo, useRef, useState } from "react";
import { useCameraStream } from "@/hooks/use-camera-stream";
import { useDeviceParallax } from "@/hooks/use-device-parallax";
import { captureVideoFrame } from "@/lib/capture";
import { EffectConfig, EffectLevel } from "@/lib/effects";

type CapturePayload = {
  dataUrl: string;
  width: number;
  height: number;
};

type LiveCameraProps = {
  effect: EffectConfig;
  effectLevel: EffectLevel;
  onEffectLevelChange: (level: EffectLevel) => void;
  onCapture: (payload: CapturePayload) => void;
  onShowHelp: () => void;
};

const LEVELS: EffectLevel[] = ["low", "medium", "high"];

export function LiveCamera({
  effect,
  effectLevel,
  onEffectLevelChange,
  onCapture,
  onShowHelp
}: LiveCameraProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { isReady, error, retry } = useCameraStream(videoRef);
  const [isCapturing, setIsCapturing] = useState(false);
  const parallax = useDeviceParallax(effect.parallaxRange);

  const previewStyle = useMemo(
    () => ({
      transform: `translate3d(${parallax.x * 0.45}px, ${parallax.y * 0.38}px, 0) scale(1.04)`,
      filter: `saturate(${effect.previewSaturate}) contrast(${effect.previewContrast})`
    }),
    [effect.previewContrast, effect.previewSaturate, parallax.x, parallax.y]
  );

  const overlayStyle = useMemo(
    () => ({
      transform: `translate3d(${parallax.x * -0.2}px, ${parallax.y * -0.15}px, 0)`
    }),
    [parallax.x, parallax.y]
  );

  const handleCapture = () => {
    if (!videoRef.current) {
      return;
    }

    setIsCapturing(true);
    const frame = captureVideoFrame(videoRef.current, effect);

    if (frame) {
      onCapture(frame);
    }

    window.setTimeout(() => {
      setIsCapturing(false);
    }, 180);
  };

  return (
    <section className="camera-layout">
      <header className="topbar glass-panel">
        <div>
          <p className="eyebrow">AI 空间镜头</p>
          <h1>手机里的轻量空间相机</h1>
        </div>

        <div className="level-switch" aria-label="效果强度">
          {LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              className={level === effectLevel ? "chip chip-active" : "chip"}
              onClick={() => onEffectLevelChange(level)}
            >
              {level === "low" ? "低" : level === "medium" ? "中" : "高"}
            </button>
          ))}
        </div>
      </header>

      <div className={isCapturing ? "camera-stage flash-active" : "camera-stage"}>
        <div className="camera-preview-frame glass-panel">
          <div className="camera-viewport">
            <video
              ref={videoRef}
              className="camera-video"
              playsInline
              muted
              autoPlay
              style={previewStyle}
            />

            <div className="camera-depth-overlay" style={overlayStyle}>
              <div className="depth-background" />
              <div className="depth-focus-ring" />
              <div
                className="depth-chroma depth-chroma-left"
                style={{ opacity: Math.min(effect.chromaShift * 0.04, 0.22) }}
              />
              <div
                className="depth-chroma depth-chroma-right"
                style={{ opacity: Math.min(effect.chromaShift * 0.03, 0.18) }}
              />
              <div
                className="depth-vignette"
                style={{ opacity: effect.vignetteOpacity + effect.overlayOpacity * 0.45 }}
              />
              <div className="depth-bloom" style={{ opacity: effect.bloomOpacity + 0.08 }} />
              <div
                className="depth-soft-blur"
                style={{ backdropFilter: `blur(${effect.previewBlur}px)` }}
              />
            </div>

            {!isReady && !error ? (
              <div className="status-panel glass-panel">
                <p>正在连接后置摄像头…</p>
              </div>
            ) : null}

            {error ? (
              <div className="status-panel glass-panel error-panel">
                <p>{error}</p>
                <button className="secondary-button" onClick={retry}>
                  重新尝试
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <footer className="bottom-toolbar glass-panel">
        <button className="ghost-button" onClick={onShowHelp}>
          说明
        </button>

        <button
          className="capture-button"
          onClick={handleCapture}
          disabled={!isReady || Boolean(error)}
          aria-label={`拍摄${effectLevel === "low" ? "低" : effectLevel === "medium" ? "中" : "高"}强度空间照片`}
        >
          <span />
        </button>

        <button
          className="ghost-button"
          onClick={() => {
            if (parallax.permissionState === "denied" || parallax.permissionState === "unsupported") {
              return;
            }
            void parallax.requestPermission();
          }}
          disabled={
            parallax.permissionState === "granted" ||
            parallax.permissionState === "unsupported" ||
            parallax.permissionState === "denied"
          }
        >
          {parallax.permissionState === "granted"
            ? "已感应"
            : parallax.permissionState === "unsupported"
              ? "无陀螺仪"
              : parallax.permissionState === "denied"
                ? "已拒绝"
                : "启用感应"}
        </button>
      </footer>
    </section>
  );
}
