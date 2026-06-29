"use client";

import { useMemo } from "react";
import { useDeviceParallax } from "@/hooks/use-device-parallax";
import { EFFECT_PRESETS, EffectLevel } from "@/lib/effects";

type SpatialPhotoViewerProps = {
  photo: {
    dataUrl: string;
    width: number;
    height: number;
  };
  effectLevel: EffectLevel;
  onRetake: () => void;
};

export function SpatialPhotoViewer({
  photo,
  effectLevel,
  onRetake
}: SpatialPhotoViewerProps) {
  const effect = EFFECT_PRESETS[effectLevel];
  const parallax = useDeviceParallax(effect.viewerDepth);

  const layers = useMemo(
    () => ({
      background: {
        transform: `translate3d(${parallax.x * -0.18}px, ${parallax.y * -0.14}px, 0) scale(1.08)`
      },
      mid: {
        transform: `translate3d(${parallax.x * 0.2}px, ${parallax.y * 0.14}px, 0) scale(1.03)`
      },
      front: {
        transform: `translate3d(${parallax.x * 0.46}px, ${parallax.y * 0.3}px, 0) scale(1.05)`
      },
      glare: {
        transform: `translate3d(${parallax.x * -0.5}px, ${parallax.y * -0.35}px, 0)`
      }
    }),
    [parallax.x, parallax.y]
  );

  const saveImage = () => {
    const link = document.createElement("a");
    link.href = photo.dataUrl;
    link.download = `ai-spatial-lens-${Date.now()}.jpg`;
    link.click();
  };

  return (
    <section className="viewer-layout">
      <header className="topbar glass-panel">
        <div>
          <p className="eyebrow">空间照片</p>
          <h1>轻微移动手机，看看纵深感</h1>
        </div>
        <button
          className="secondary-button"
          onClick={() => {
            if (parallax.permissionState === "granted" || parallax.permissionState === "unsupported") {
              return;
            }
            void parallax.requestPermission();
          }}
          disabled={
            parallax.permissionState === "granted" || parallax.permissionState === "unsupported"
          }
        >
          {parallax.permissionState === "granted"
            ? "感应已开启"
            : parallax.permissionState === "unsupported"
              ? "请直接滑动"
              : "启用陀螺仪"}
        </button>
      </header>

      <div
        className="viewer-card glass-panel"
        onPointerMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
          const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
          parallax.setTouchOffset(x, y);
        }}
        onPointerLeave={() => parallax.resetTouchOffset()}
        onTouchEnd={() => parallax.resetTouchOffset()}
      >
        <div className="viewer-stage">
          <div
            className="viewer-layer viewer-layer-back"
            style={{
              ...layers.background,
              backgroundImage: `url(${photo.dataUrl})`
            }}
          />
          <div
            className="viewer-layer viewer-layer-mid"
            style={{
              ...layers.mid,
              backgroundImage: `url(${photo.dataUrl})`
            }}
          />
          <div
            className="viewer-layer viewer-layer-front"
            style={{
              ...layers.front,
              backgroundImage: `url(${photo.dataUrl})`
            }}
          />
          <div className="viewer-glare" style={layers.glare} />
          <div className="viewer-frame" />
        </div>
      </div>

      <section className="viewer-note glass-panel">
        <p>
          当前版本用多层位移和中心景深模拟 2.5D 空间感。后续可以直接接入真实 depth map，让前景边缘和人物分层更准确。
        </p>
      </section>

      <footer className="bottom-toolbar glass-panel">
        <button className="ghost-button" onClick={onRetake}>
          重拍
        </button>
        <button className="primary-button" onClick={saveImage}>
          保存到本地
        </button>
      </footer>
    </section>
  );
}
