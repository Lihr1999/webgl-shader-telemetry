import type { TelemetrySample, AlertThresholds } from '@/types';

export function computeFps(samples: TelemetrySample[]): number {
  if (samples.length < 2) return 0;
  const n = Math.min(samples.length, 30);
  const recent = samples.slice(-n);
  let sum = 0;
  for (let i = 1; i < recent.length; i++) {
    const dt = (recent[i].timestamp - recent[i - 1].timestamp) / 1000;
    if (dt > 0) sum += 1 / dt;
  }
  return sum / (recent.length - 1);
}

export function averageFps(samples: TelemetrySample[]): number {
  if (samples.length === 0) return 0;
  const total = samples.reduce((acc, s) => acc + s.fps, 0);
  return total / samples.length;
}

export function checkAlerts(
  sample: TelemetrySample,
  thresholds: AlertThresholds,
): { type: 'fps' | 'memory' | 'drawCall' | 'shaderCompile'; value: number; threshold: number; message: string } | null {
  if (sample.fps > 0 && sample.fps < thresholds.fpsMin) {
    return { type: 'fps', value: sample.fps, threshold: thresholds.fpsMin, message: `帧率 ${sample.fps.toFixed(1)} 低于阈值 ${thresholds.fpsMin}` };
  }
  if (sample.memoryMB > thresholds.memoryMaxMB) {
    return { type: 'memory', value: sample.memoryMB, threshold: thresholds.memoryMaxMB, message: `内存占用 ${sample.memoryMB.toFixed(1)}MB 超过阈值 ${thresholds.memoryMaxMB}MB` };
  }
  if (sample.drawCalls > thresholds.drawCallMax) {
    return { type: 'drawCall', value: sample.drawCalls, threshold: thresholds.drawCallMax, message: `Draw Call ${sample.drawCalls} 超过阈值 ${thresholds.drawCallMax}` };
  }
  if (sample.shaderCompileMs !== null && sample.shaderCompileMs > thresholds.shaderCompileMaxMs) {
    return { type: 'shaderCompile', value: sample.shaderCompileMs, threshold: thresholds.shaderCompileMaxMs, message: `着色器编译耗时 ${sample.shaderCompileMs.toFixed(1)}ms 超过阈值 ${thresholds.shaderCompileMaxMs}ms` };
  }
  return null;
}

export function formatBytes(mb: number): string {
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function clampRingBuffer<T>(buffer: T[], max: number): T[] {
  if (buffer.length <= max) return buffer;
  return buffer.slice(buffer.length - max);
}
