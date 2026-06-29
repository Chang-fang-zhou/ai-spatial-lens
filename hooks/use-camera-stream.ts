"use client";

import { RefObject, useCallback, useEffect, useState } from "react";

type UseCameraStreamResult = {
  isReady: boolean;
  error: string | null;
  retry: () => void;
};

export function useCameraStream(
  videoRef: RefObject<HTMLVideoElement | null>
): UseCameraStreamResult {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setError(null);
    setIsReady(false);
    setReloadToken((value) => value + 1);
  }, []);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    let cancelled = false;

    const start = async () => {
      if (!videoRef.current || !navigator.mediaDevices?.getUserMedia) {
        setError("当前浏览器不支持摄像头访问。");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: {
              ideal: "environment"
            },
            width: {
              ideal: 1920
            },
            height: {
              ideal: 1080
            }
          }
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        activeStream = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsReady(true);
        setError(null);
      } catch (cameraError) {
        setError(
          cameraError instanceof Error
            ? `摄像头打开失败：${cameraError.message}`
            : "摄像头打开失败，请检查浏览器权限。"
        );
      }
    };

    start();

    return () => {
      cancelled = true;
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [reloadToken, videoRef]);

  return {
    isReady,
    error,
    retry
  };
}
