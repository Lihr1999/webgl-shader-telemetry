import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as THREE from 'three';
import { telemetryActions, alertsActions } from '@/app/store';
import type { RootState } from '@/app/store';
import { checkAlerts, computeFps } from '@/utils/metrics';
import type { AlertEvent, TelemetrySample } from '@/types';

declare global {
  interface MemoryInfo {
    usedJSHeapSize?: number;
    totalJSHeapSize?: number;
    jsHeapSizeLimit?: number;
  }
  interface Performance {
    memory?: MemoryInfo;
  }
}

function readMemoryMB(): number {
  try {
    const mem = performance.memory;
    if (mem?.usedJSHeapSize != null) {
      return mem.usedJSHeapSize / 1024 / 1024;
    }
  } catch {
    /* ignore */
  }
  return 0;
}

export function useTelemetry() {
  const dispatch = useDispatch();
  const thresholds = useSelector((s: RootState) => s.settings.thresholds);
  const samplesRef = useRef<TelemetrySample[]>([]);
  const alertCooldownRef = useRef<Record<string, number>>({});

  const register = useCallback(
    (gl: THREE.WebGLRenderer) => {
      const info = gl.info;
      let raf = 0;
      let lastFrame = performance.now();

      const loop = () => {
        const now = performance.now();
        const frameTime = now - lastFrame;
        lastFrame = now;
        const drawCalls = info.render.calls;
        const triangles = info.render.triangles;
        const memoryMB = readMemoryMB();

        samplesRef.current.push({
          timestamp: now,
          fps: 1000 / Math.max(1, frameTime),
          frameTime,
          drawCalls,
          triangles,
          memoryMB,
          shaderCompileMs: null,
        });
        if (samplesRef.current.length > 60) samplesRef.current.shift();

        const smoothedFps = computeFps(samplesRef.current);
        const smoothed: TelemetrySample = {
          timestamp: now,
          fps: smoothedFps,
          frameTime,
          drawCalls,
          triangles,
          memoryMB,
          shaderCompileMs: null,
        };
        dispatch(telemetryActions.pushSample(smoothed));

        const alert = checkAlerts(smoothed, thresholds);
        if (alert) {
          const last = alertCooldownRef.current[alert.type] || 0;
          if (now - last > 2500) {
            alertCooldownRef.current[alert.type] = now;
            const event: AlertEvent = {
              id: `alert-${now}-${alert.type}`,
              type: alert.type,
              value: alert.value,
              threshold: alert.threshold,
              message: alert.message,
              timestamp: now,
              acknowledged: false,
            };
            dispatch(alertsActions.pushAlert(event));
          }
        }

        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    },
    [dispatch, thresholds],
  );

  useEffect(() => {
    return () => {
      samplesRef.current = [];
    };
  }, []);

  return register;
}
