export interface TelemetrySample {
  timestamp: number;
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
  memoryMB: number;
  shaderCompileMs: number | null;
}

export interface AlertThresholds {
  fpsMin: number;
  memoryMaxMB: number;
  drawCallMax: number;
  shaderCompileMaxMs: number;
}

export type ShaderStatus = 'idle' | 'compiling' | 'ok' | 'error';

export interface ShaderProgram {
  id: string;
  name: string;
  vertexSource: string;
  fragmentSource: string;
  compileLog: string;
  compileMs: number;
  status: ShaderStatus;
  createdAt: number;
}

export type AlertType = 'fps' | 'memory' | 'drawCall' | 'shaderCompile';

export interface AlertEvent {
  id: string;
  type: AlertType;
  value: number;
  threshold: number;
  message: string;
  timestamp: number;
  acknowledged: boolean;
}

export type GeometryKind = 'box' | 'sphere' | 'torusKnot' | 'particles' | 'model';

export interface SceneConfig {
  geometry: GeometryKind;
  count: number;
  bloom: boolean;
  fxaa: boolean;
  shadows: boolean;
  cameraMode: 'orbit' | 'firstPerson';
  modelUrl: string | null;
}

export interface SettingsState {
  theme: 'dark' | 'light';
  thresholds: AlertThresholds;
  telemetryBufferSize: number;
  autoDegrade: boolean;
  degradeResolution: number;
  alertsMuted: boolean;
}
