import { describe, it, expect } from 'vitest';
import { computeFps, averageFps, checkAlerts, formatBytes, clampRingBuffer } from '@/utils/metrics';
import type { AlertThresholds, TelemetrySample } from '@/types';

const baseSample = (overrides: Partial<TelemetrySample> = {}): TelemetrySample => ({
  timestamp: 0,
  fps: 60,
  frameTime: 16.67,
  drawCalls: 10,
  triangles: 1000,
  memoryMB: 100,
  shaderCompileMs: null,
  ...overrides,
});

describe('metrics utils', () => {
  it('averageFps returns 0 for empty', () => {
    expect(averageFps([])).toBe(0);
  });

  it('averageFps computes mean', () => {
    const samples = [baseSample({ fps: 30 }), baseSample({ fps: 60 }), baseSample({ fps: 90 })];
    expect(averageFps(samples)).toBeCloseTo(60, 0);
  });

  it('computeFps returns 0 when insufficient samples', () => {
    expect(computeFps([])).toBe(0);
    expect(computeFps([baseSample()])).toBe(0);
  });

  it('computeFps computes from interval', () => {
    const now = performance.now();
    const samples = [
      baseSample({ timestamp: now }),
      baseSample({ timestamp: now + 1000 / 60 }),
    ];
    const fps = computeFps(samples);
    expect(fps).toBeGreaterThan(50);
    expect(fps).toBeLessThan(70);
  });

  it('formatBytes formats MB and GB', () => {
    expect(formatBytes(512)).toBe('512.0 MB');
    expect(formatBytes(2048)).toBe('2.00 GB');
  });

  it('clampRingBuffer keeps latest', () => {
    const arr = Array.from({ length: 100 }, (_, i) => i);
    const out = clampRingBuffer(arr, 10);
    expect(out.length).toBe(10);
    expect(out[0]).toBe(90);
    expect(out[9]).toBe(99);
  });

  it('checkAlerts triggers fps', () => {
    const t: AlertThresholds = { fpsMin: 30, memoryMaxMB: 1500, drawCallMax: 500, shaderCompileMaxMs: 500 };
    const sample = baseSample({ fps: 20 });
    const alert = checkAlerts(sample, t);
    expect(alert?.type).toBe('fps');
  });

  it('checkAlerts triggers memory', () => {
    const t: AlertThresholds = { fpsMin: 30, memoryMaxMB: 100, drawCallMax: 500, shaderCompileMaxMs: 500 };
    const sample = baseSample({ memoryMB: 200 });
    const alert = checkAlerts(sample, t);
    expect(alert?.type).toBe('memory');
  });

  it('checkAlerts triggers drawCall', () => {
    const t: AlertThresholds = { fpsMin: 30, memoryMaxMB: 1500, drawCallMax: 5, shaderCompileMaxMs: 500 };
    const sample = baseSample({ drawCalls: 50 });
    const alert = checkAlerts(sample, t);
    expect(alert?.type).toBe('drawCall');
  });

  it('checkAlerts triggers shaderCompile', () => {
    const t: AlertThresholds = { fpsMin: 30, memoryMaxMB: 1500, drawCallMax: 500, shaderCompileMaxMs: 100 };
    const sample = baseSample({ shaderCompileMs: 200 });
    const alert = checkAlerts(sample, t);
    expect(alert?.type).toBe('shaderCompile');
  });

  it('checkAlerts returns null when within thresholds', () => {
    const t: AlertThresholds = { fpsMin: 30, memoryMaxMB: 1500, drawCallMax: 500, shaderCompileMaxMs: 500 };
    expect(checkAlerts(baseSample(), t)).toBeNull();
  });
});
