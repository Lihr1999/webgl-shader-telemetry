import type { TelemetrySample, AlertEvent, ShaderProgram } from '@/types';

const PREFIX = 'webgl-shader-telemetry';
const SHADERS_KEY = `${PREFIX}:shaders:v1`;
const TELEMETRY_KEY = `${PREFIX}:telemetry:v1`;
const ALERTS_KEY = `${PREFIX}:alerts:v1`;
const SETTINGS_KEY = `${PREFIX}:settings:v1`;

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
}

export const storage = {
  loadShaders(): ShaderProgram[] {
    return safeGet<ShaderProgram[]>(SHADERS_KEY, []);
  },
  saveShaders(list: ShaderProgram[]): void {
    safeSet(SHADERS_KEY, list);
  },
  loadTelemetry(): TelemetrySample[] {
    return safeGet<TelemetrySample[]>(TELEMETRY_KEY, []);
  },
  saveTelemetry(list: TelemetrySample[]): void {
    safeSet(TELEMETRY_KEY, list);
  },
  loadAlerts(): AlertEvent[] {
    return safeGet<AlertEvent[]>(ALERTS_KEY, []);
  },
  saveAlerts(list: AlertEvent[]): void {
    safeSet(ALERTS_KEY, list);
  },
  loadSettings<T>(fallback: T): T {
    return safeGet<T>(SETTINGS_KEY, fallback);
  },
  saveSettings<T>(value: T): void {
    safeSet(SETTINGS_KEY, value);
  },
};

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportAsJSON<T>(filename: string, data: T): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(filename, blob);
}

export function exportAsCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(row.map((c) => {
      const s = String(c);
      return s.includes(',') ? `"${s}"` : s;
    }).join(','));
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  downloadBlob(filename, blob);
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
