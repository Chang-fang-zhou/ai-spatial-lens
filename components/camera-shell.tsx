"use client";

import { useMemo, useState } from "react";
import { LiveCamera } from "@/components/live-camera";
import { SpatialPhotoViewer } from "@/components/spatial-photo-viewer";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { EFFECT_PRESETS, EffectLevel } from "@/lib/effects";

type CapturedPhoto = {
  dataUrl: string;
  width: number;
  height: number;
};

export function CameraShell() {
  const [effectLevel, setEffectLevel] = useState<EffectLevel>("medium");
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhoto | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installMessage, setInstallMessage] = useState<string | null>(null);
  const effect = useMemo(() => EFFECT_PRESETS[effectLevel], [effectLevel]);
  const install = usePwaInstall();

  const handleInstall = async () => {
    if (install.hasPrompt) {
      const result = await install.promptInstall();
      if (result === "dismissed") {
        setInstallMessage("你稍后也可以从浏览器菜单里再次安装。");
      }
      return;
    }

    if (install.isIOS) {
      setInstallMessage("请在 Safari 点分享按钮，再选择“添加到主屏幕”。");
    }
  };

  return (
    <main className="page-shell">
      {install.canInstall ? (
        <section className="install-banner glass-panel" aria-label="安装应用">
          <div>
            <p className="eyebrow">PWA 安装</p>
            <h2>把它放到手机主屏幕，像独立工具一样打开</h2>
            <p className="install-text">
              {install.isIOS
                ? "iPhone 请用 Safari 打开，再通过分享菜单添加到主屏幕。"
                : "当前浏览器支持安装，装到主屏幕后打开会更像原生相机工具。"}
            </p>
          </div>
          <button className="primary-button" onClick={() => void handleInstall()}>
            {install.hasPrompt ? "立即安装" : "查看安装方式"}
          </button>
        </section>
      ) : null}

      {installMessage ? (
        <section className="inline-message glass-panel" aria-label="安装提示">
          <p>{installMessage}</p>
          <button className="ghost-button" onClick={() => setInstallMessage(null)}>
            关闭
          </button>
        </section>
      ) : null}

      {capturedPhoto ? (
        <SpatialPhotoViewer
          photo={capturedPhoto}
          effectLevel={effectLevel}
          onRetake={() => setCapturedPhoto(null)}
        />
      ) : (
        <LiveCamera
          effect={effect}
          effectLevel={effectLevel}
          onEffectLevelChange={setEffectLevel}
          onCapture={setCapturedPhoto}
          onShowHelp={() => setShowHelp(true)}
        />
      )}

      {showHelp ? (
        <div className="help-backdrop" onClick={() => setShowHelp(false)} role="presentation">
          <section
            className="help-panel glass-panel"
            onClick={(event) => event.stopPropagation()}
            aria-label="使用说明"
          >
            <p className="help-kicker">使用说明</p>
            <h2>先把空间感做得自然，再慢慢升级到真实深度</h2>
            <p>
              现在这个版本通过镜头滤镜、中心清晰区、轻微色差、柔焦和手机倾斜位移，模拟一种克制的空间镜头感。
            </p>
            <p>
              如果浏览器不支持陀螺仪权限，拍照后的查看页也可以直接用手指左右拖动，依然能看到自然的轻微视差。
            </p>
            <p>
              如果你是通过公网地址打开它，建议直接安装到主屏幕。这样下次就能像独立小工具一样使用，不需要再经过浏览器标签页。
            </p>
            <button className="secondary-button" onClick={() => setShowHelp(false)}>
              我知道了
            </button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
