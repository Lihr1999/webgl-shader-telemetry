import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '@/utils/storage';

beforeEach(() => {
  window.localStorage.clear();
});

describe('storage utils', () => {
  it('load and save shaders', () => {
    expect(storage.loadShaders()).toEqual([]);
    storage.saveShaders([{ id: '1', name: 'x', vertexSource: '', fragmentSource: '', compileLog: '', compileMs: 0, status: 'idle', createdAt: 0 } as any]);
    expect(storage.loadShaders().length).toBe(1);
  });

  it('load settings with fallback', () => {
    const fallback = { theme: 'dark' };
    expect(storage.loadSettings(fallback)).toEqual(fallback);
    storage.saveSettings({ theme: 'light' });
    expect(storage.loadSettings(fallback)).toEqual({ theme: 'light' });
  });

  it('survives malformed data', () => {
    window.localStorage.setItem('webgl-shader-telemetry:shaders:v1', '{bad');
    expect(storage.loadShaders()).toEqual([]);
  });
});
