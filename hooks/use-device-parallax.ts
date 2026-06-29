"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ParallaxInput = {
  x: number;
  y: number;
  source: "device" | "touch" | "idle";
  permissionState: "unknown" | "granted" | "denied" | "unsupported";
  requestPermission: () => Promise<void>;
  setTouchOffset: (x: number, y: number) => void;
  resetTouchOffset: () => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function useDeviceParallax(range = 12): ParallaxInput {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [source, setSource] = useState<"device" | "touch" | "idle">("idle");
  const [permissionState, setPermissionState] = useState<
    "unknown" | "granted" | "denied" | "unsupported"
  >("unknown");
  const frame = useRef<number | null>(null);

  const handleOrientation = useCallback(
    (event: DeviceOrientationEvent) => {
      const gamma = clamp(event.gamma ?? 0, -20, 20);
      const beta = clamp((event.beta ?? 0) - 35, -20, 20);

      if (frame.current) {
        cancelAnimationFrame(frame.current);
      }

      frame.current = requestAnimationFrame(() => {
        setOffset({
          x: (gamma / 20) * range,
          y: (beta / 20) * range
        });
        setSource("device");
      });
    },
    [range]
  );

  const bindOrientation = useCallback(async () => {
    if (typeof window === "undefined" || typeof DeviceOrientationEvent === "undefined") {
      setPermissionState("unsupported");
      return;
    }

    try {
      const permissionAPI = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };

      if (typeof permissionAPI.requestPermission === "function") {
        const result = await permissionAPI.requestPermission();
        if (result !== "granted") {
          setPermissionState("denied");
          return;
        }
      }

      window.addEventListener("deviceorientation", handleOrientation, true);
      setPermissionState("granted");
    } catch {
      setPermissionState("denied");
    }
  }, [handleOrientation]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (typeof DeviceOrientationEvent === "undefined") {
      setPermissionState("unsupported");
      return;
    }

    const permissionAPI = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (typeof permissionAPI.requestPermission !== "function") {
      window.addEventListener("deviceorientation", handleOrientation, true);
      setPermissionState("granted");
    }

    return () => {
      window.removeEventListener("deviceorientation", handleOrientation, true);
      if (frame.current) {
        cancelAnimationFrame(frame.current);
      }
    };
  }, [handleOrientation]);

  const setTouchOffset = useCallback(
    (x: number, y: number) => {
      setOffset({
        x: clamp(x, -1, 1) * range,
        y: clamp(y, -1, 1) * range
      });
      setSource("touch");
    },
    [range]
  );

  const resetTouchOffset = useCallback(() => {
    setOffset((current) => ({
      x: current.x * 0.32,
      y: current.y * 0.32
    }));
    setSource("idle");
  }, []);

  return useMemo(
    () => ({
      x: offset.x,
      y: offset.y,
      source,
      permissionState,
      requestPermission: bindOrientation,
      setTouchOffset,
      resetTouchOffset
    }),
    [bindOrientation, offset.x, offset.y, permissionState, resetTouchOffset, setTouchOffset, source]
  );
}
