import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AlertEvent, AlertThresholds, SceneConfig, SettingsState, ShaderProgram, TelemetrySample } from '@/types';
import { storage } from '@/utils/storage';
import { clampRingBuffer } from '@/utils/metrics';

const defaultThresholds: AlertThresholds = {
  fpsMin: 30,
  memoryMaxMB: 1500,
  drawCallMax: 500,
  shaderCompileMaxMs: 500,
};

const defaultSettings: SettingsState = {
  theme: 'dark',
  thresholds: defaultThresholds,
  telemetryBufferSize: 10000,
  autoDegrade: true,
  degradeResolution: 1,
  alertsMuted: false,
};

const defaultScene: SceneConfig = {
  geometry: 'torusKnot',
  count: 200,
  bloom: true,
  fxaa: true,
  shadows: true,
  cameraMode: 'orbit',
  modelUrl: null,
};

const telemetrySlice = createSlice({
  name: 'telemetry',
  initialState: {
    samples: storage.loadTelemetry() as TelemetrySample[],
    latest: null as TelemetrySample | null,
    recording: true,
  },
  reducers: {
    pushSample(state, action: PayloadAction<TelemetrySample>) {
      state.latest = action.payload;
      if (state.recording) {
        state.samples.push(action.payload);
        if (state.samples.length > 10000) {
          state.samples = state.samples.slice(state.samples.length - 10000);
        }
      }
    },
    setRecording(state, action: PayloadAction<boolean>) {
      state.recording = action.payload;
    },
    clearSamples(state) {
      state.samples = [];
      state.latest = null;
    },
    importSamples(state, action: PayloadAction<TelemetrySample[]>) {
      state.samples = clampRingBuffer([...state.samples, ...action.payload], 10000);
    },
  },
});

const shadersSlice = createSlice({
  name: 'shaders',
  initialState: {
    programs: storage.loadShaders() as ShaderProgram[],
    activeId: null as string | null,
    selectedId: null as string | null,
  },
  reducers: {
    addProgram(state, action: PayloadAction<ShaderProgram>) {
      state.programs.push(action.payload);
    },
    updateProgram(state, action: PayloadAction<ShaderProgram>) {
      const idx = state.programs.findIndex((p) => p.id === action.payload.id);
      if (idx >= 0) state.programs[idx] = action.payload;
    },
    removeProgram(state, action: PayloadAction<string>) {
      state.programs = state.programs.filter((p) => p.id !== action.payload);
      if (state.activeId === action.payload) state.activeId = null;
      if (state.selectedId === action.payload) state.selectedId = null;
    },
    setActive(state, action: PayloadAction<string | null>) {
      state.activeId = action.payload;
    },
    setSelected(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    replaceAll(state, action: PayloadAction<ShaderProgram[]>) {
      state.programs = action.payload;
    },
  },
});

const sceneSlice = createSlice({
  name: 'scene',
  initialState: defaultScene,
  reducers: {
    updateScene(state, action: PayloadAction<Partial<SceneConfig>>) {
      Object.assign(state, action.payload);
    },
    resetScene() {
      return defaultScene;
    },
  },
});

const alertsSlice = createSlice({
  name: 'alerts',
  initialState: {
    events: storage.loadAlerts() as AlertEvent[],
  },
  reducers: {
    pushAlert(state, action: PayloadAction<AlertEvent>) {
      state.events.unshift(action.payload);
      if (state.events.length > 500) state.events = state.events.slice(0, 500);
    },
    acknowledge(state, action: PayloadAction<string>) {
      const ev = state.events.find((e) => e.id === action.payload);
      if (ev) ev.acknowledged = true;
    },
    clearAlerts(state) {
      state.events = [];
    },
  },
});

const settingsSlice = createSlice({
  name: 'settings',
  initialState: storage.loadSettings<SettingsState>(defaultSettings),
  reducers: {
    updateSettings(state, action: PayloadAction<Partial<SettingsState>>) {
      Object.assign(state, action.payload);
    },
    updateThresholds(state, action: PayloadAction<Partial<AlertThresholds>>) {
      Object.assign(state.thresholds, action.payload);
    },
  },
});

export const store = configureStore({
  reducer: {
    telemetry: telemetrySlice.reducer,
    shaders: shadersSlice.reducer,
    scene: sceneSlice.reducer,
    alerts: alertsSlice.reducer,
    settings: settingsSlice.reducer,
  },
});

export const telemetryActions = telemetrySlice.actions;
export const shadersActions = shadersSlice.actions;
export const sceneActions = sceneSlice.actions;
export const alertsActions = alertsSlice.actions;
export const settingsActions = settingsSlice.actions;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
