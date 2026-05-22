import type { RootState } from './store';
import { storage } from '@/utils/storage';

const PERSIST_INTERVAL = 2000;

export function bindStorePersistence(store: { getState: () => RootState }): () => void {
  let lastShadersLen = -1;
  let lastAlertsLen = -1;
  let lastSettingsStr = '';

  const tick = () => {
    const state = store.getState();
    if (state.shaders.programs.length !== lastShadersLen) {
      storage.saveShaders(state.shaders.programs);
      lastShadersLen = state.shaders.programs.length;
    }
    if (state.alerts.events.length !== lastAlertsLen) {
      storage.saveAlerts(state.alerts.events);
      lastAlertsLen = state.alerts.events.length;
    }
    const settingsStr = JSON.stringify(state.settings);
    if (settingsStr !== lastSettingsStr) {
      storage.saveSettings(state.settings);
      lastSettingsStr = settingsStr;
    }
  };

  const id = setInterval(tick, PERSIST_INTERVAL);
  window.addEventListener('beforeunload', tick);
  return () => {
    clearInterval(id);
    window.removeEventListener('beforeunload', tick);
    tick();
  };
}
