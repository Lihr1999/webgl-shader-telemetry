import { describe, it, expect } from 'vitest';
import { store, telemetryActions, shadersActions, alertsActions, settingsActions } from '@/app/store';
import type { TelemetrySample, ShaderProgram } from '@/types';

const makeSample = (overrides: Partial<TelemetrySample> = {}): TelemetrySample => ({
  timestamp: performance.now(),
  fps: 60,
  frameTime: 16.67,
  drawCalls: 10,
  triangles: 1000,
  memoryMB: 100,
  shaderCompileMs: null,
  ...overrides,
});

describe('store slices', () => {
  it('telemetry: pushSample appends and caps', () => {
    for (let i = 0; i < 500; i++) store.dispatch(telemetryActions.pushSample(makeSample()));
    expect(store.getState().telemetry.samples.length).toBeLessThanOrEqual(10000);
    expect(store.getState().telemetry.latest).not.toBeNull();
  });

  it('telemetry: clearSamples empties', () => {
    store.dispatch(telemetryActions.pushSample(makeSample()));
    store.dispatch(telemetryActions.clearSamples());
    expect(store.getState().telemetry.samples.length).toBe(0);
    expect(store.getState().telemetry.latest).toBeNull();
  });

  it('telemetry: recording toggle pauses', () => {
    store.dispatch(telemetryActions.setRecording(false));
    store.dispatch(telemetryActions.pushSample(makeSample()));
    expect(store.getState().telemetry.samples.length).toBe(0);
    store.dispatch(telemetryActions.setRecording(true));
  });

  it('shaders: add, select, setActive, remove', () => {
    const p: ShaderProgram = {
      id: 's1',
      name: 'test',
      vertexSource: 'v',
      fragmentSource: 'f',
      compileLog: '',
      compileMs: 0,
      status: 'idle',
      createdAt: 0,
    };
    store.dispatch(shadersActions.addProgram(p));
    store.dispatch(shadersActions.setSelected('s1'));
    store.dispatch(shadersActions.setActive('s1'));
    expect(store.getState().shaders.selectedId).toBe('s1');
    expect(store.getState().shaders.activeId).toBe('s1');
    store.dispatch(shadersActions.removeProgram('s1'));
    expect(store.getState().shaders.activeId).toBeNull();
    expect(store.getState().shaders.selectedId).toBeNull();
  });

  it('alerts: push, acknowledge, clear', () => {
    store.dispatch(alertsActions.pushAlert({
      id: 'a1', type: 'fps', value: 20, threshold: 30, message: 'x', timestamp: 0, acknowledged: false,
    }));
    expect(store.getState().alerts.events[0].acknowledged).toBe(false);
    store.dispatch(alertsActions.acknowledge('a1'));
    expect(store.getState().alerts.events[0].acknowledged).toBe(true);
    store.dispatch(alertsActions.clearAlerts());
    expect(store.getState().alerts.events.length).toBe(0);
  });

  it('settings: update thresholds', () => {
    store.dispatch(settingsActions.updateThresholds({ fpsMin: 45 }));
    expect(store.getState().settings.thresholds.fpsMin).toBe(45);
  });
});
