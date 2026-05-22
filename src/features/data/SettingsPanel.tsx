import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import { settingsActions } from '@/app/store';
import { Settings, Shield, Zap, Bell, RotateCcw } from 'lucide-react';

export default function SettingsPanel() {
  const dispatch = useDispatch();
  const s = useSelector((state: RootState) => state.settings);

  return (
    <div className="h-full flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gradient">系统设置</h2>
        <button className="btn btn-sm flex items-center gap-1.5" onClick={() => {
          dispatch(settingsActions.updateSettings({
            theme: 'dark',
            thresholds: { fpsMin: 30, memoryMaxMB: 1500, drawCallMax: 500, shaderCompileMaxMs: 500 },
            telemetryBufferSize: 10000,
            autoDegrade: true,
            degradeResolution: 1,
            alertsMuted: false,
          }));
        }}>
          <RotateCcw size={14} /> 重置默认
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 flex-1">
        <div className="panel flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-[var(--accent)]" />
            <div className="panel-header !mb-0">告警阈值</div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="form-label flex justify-between">
                <span>最低 FPS</span>
                <span className="mono text-[var(--accent)]">{s.thresholds.fpsMin}</span>
              </label>
              <input
                type="range"
                min={10}
                max={60}
                step={1}
                value={s.thresholds.fpsMin}
                onChange={(e) => dispatch(settingsActions.updateThresholds({ fpsMin: Number(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
                <span>10</span>
                <span>60</span>
              </div>
            </div>

            <div>
              <label className="form-label flex justify-between">
                <span>最大内存 (MB)</span>
                <span className="mono text-[var(--accent)]">{s.thresholds.memoryMaxMB}</span>
              </label>
              <input
                type="range"
                min={500}
                max={3000}
                step={100}
                value={s.thresholds.memoryMaxMB}
                onChange={(e) => dispatch(settingsActions.updateThresholds({ memoryMaxMB: Number(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
                <span>500 MB</span>
                <span>3000 MB</span>
              </div>
            </div>

            <div>
              <label className="form-label flex justify-between">
                <span>最大 Draw Call</span>
                <span className="mono text-[var(--accent)]">{s.thresholds.drawCallMax}</span>
              </label>
              <input
                type="range"
                min={100}
                max={1000}
                step={50}
                value={s.thresholds.drawCallMax}
                onChange={(e) => dispatch(settingsActions.updateThresholds({ drawCallMax: Number(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
                <span>100</span>
                <span>1000</span>
              </div>
            </div>

            <div>
              <label className="form-label flex justify-between">
                <span>最大着色器编译耗时 (ms)</span>
                <span className="mono text-[var(--accent)]">{s.thresholds.shaderCompileMaxMs}</span>
              </label>
              <input
                type="range"
                min={100}
                max={2000}
                step={100}
                value={s.thresholds.shaderCompileMaxMs}
                onChange={(e) => dispatch(settingsActions.updateThresholds({ shaderCompileMaxMs: Number(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
                <span>100 ms</span>
                <span>2000 ms</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <Bell size={16} className={s.alertsMuted ? 'text-[var(--danger)]' : 'text-[var(--accent)]'} />
              <span className="text-sm">告警静音</span>
            </div>
            <button
              className={`w-12 h-6 rounded-full transition-all ${s.alertsMuted ? 'bg-[var(--danger)]' : 'bg-[var(--accent)]'}`}
              onClick={() => dispatch(settingsActions.updateSettings({ alertsMuted: !s.alertsMuted }))}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${s.alertsMuted ? 'translate-x-6' : 'translate-x-0.5'}`}
              />
            </button>
          </div>
        </div>

        <div className="panel flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-[var(--warning)]" />
            <div className="panel-header !mb-0">渲染性能</div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="form-label flex justify-between">
                <span>分辨率倍率</span>
                <span className="mono text-[var(--warning)]">{s.degradeResolution}x</span>
              </label>
              <input
                type="range"
                min={0.25}
                max={2}
                step={0.25}
                value={s.degradeResolution}
                onChange={(e) => dispatch(settingsActions.updateSettings({ degradeResolution: Number(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
                <span>0.25x (低性能)</span>
                <span>2x (高性能)</span>
              </div>
            </div>

            <div>
              <label className="form-label flex justify-between">
                <span>遥测缓冲长度</span>
                <span className="mono text-[var(--warning)]">{s.telemetryBufferSize.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min={1000}
                max={50000}
                step={1000}
                value={s.telemetryBufferSize}
                onChange={(e) => dispatch(settingsActions.updateSettings({ telemetryBufferSize: Number(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
                <span>1,000</span>
                <span>50,000</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)">
              <div className="flex items-center gap-2">
                <Settings size={16} className="text-[var(--warning)]" />
                <span className="text-sm">自动降级</span>
              </div>
              <button
                className={`w-12 h-6 rounded-full transition-all ${s.autoDegrade ? 'bg-[var(--success)]' : 'bg-[var(--border-subtle)]'}`}
                onClick={() => dispatch(settingsActions.updateSettings({ autoDegrade: !s.autoDegrade }))}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${s.autoDegrade ? 'translate-x-6' : 'translate-x-0.5'}`}
                />
              </button>
            </div>
          </div>

          <div className="mt-auto p-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)] mb-2">当前配置摘要</div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>告警静音</span>
                <span className={s.alertsMuted ? 'text-[var(--danger)]' : 'text-[var(--success)]'}>
                  {s.alertsMuted ? '是' : '否'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>自动降级</span>
                <span className={s.autoDegrade ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'}>
                  {s.autoDegrade ? '启用' : '禁用'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>分辨率倍率</span>
                <span className="mono text-[var(--warning)]">{s.degradeResolution}x</span>
              </div>
              <div className="flex justify-between">
                <span>缓冲长度</span>
                <span className="mono">{s.telemetryBufferSize.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
