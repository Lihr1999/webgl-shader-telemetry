import RenderCanvas from '@/features/render/RenderCanvas';
import RenderControls from '@/features/render/RenderControls';
import TelemetryChart from '@/features/telemetry/TelemetryChart';
import AlertsPanel from '@/features/telemetry/AlertsPanel';
import HudOverlay from '@/features/telemetry/HudOverlay';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import { Activity } from 'lucide-react';

export default function RenderPage() {
  const activeShader = useSelector((s: RootState) => {
    const list = s.shaders.programs;
    return list.find((p) => p.id === s.shaders.activeId) ?? null;
  });

  const latest = useSelector((s: RootState) => s.telemetry.latest);
  const fps = latest?.fps ?? 0;
  const isHighFps = fps >= 55;
  const isMediumFps = fps >= 30 && fps < 55;

  return (
    <div className="grid-layout">
      <div className="flex flex-col gap-4 overflow-hidden">
        <RenderControls />
        <div className="panel flex flex-col gap-3 flex-1">
          <div className="flex items-center justify-between">
            <div className="panel-header">当前着色器</div>
            <div className="flex items-center gap-2">
              <Activity
                size={14}
                className={`${
                  isHighFps ? 'text-[var(--success)]' : isMediumFps ? 'text-[var(--warning)]' : 'text-[var(--danger)]'
                } ${!isHighFps ? 'animate-pulse-alert' : ''}`}
              />
              <span className={`mono text-sm font-semibold ${
                isHighFps ? 'text-[var(--success)]' : isMediumFps ? 'text-[var(--warning)]' : 'text-[var(--danger)]'
              }`}>
                {fps.toFixed(0)} FPS
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <span className="text-sm font-medium truncate">
              {activeShader?.name ?? '默认内置着色器'}
            </span>
            <span className={`tag ${activeShader?.status === 'ok' ? 'tag-ok' : activeShader?.status === 'error' ? 'tag-error' : 'tag-info'}`}>
              {activeShader?.status === 'ok' ? '编译成功' : activeShader?.status === 'error' ? '编译失败' : activeShader?.status === 'compiling' ? '编译中' : '内置'}
            </span>
          </div>
          {activeShader && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">编译耗时</span>
              <span className="mono text-[var(--accent)]">{activeShader.compileMs.toFixed(1)} ms</span>
            </div>
          )}
          {activeShader?.compileLog && (
            <div className="mt-2 p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <div className="text-[11px] text-[var(--text-muted)] mb-1">编译日志</div>
              <pre className="mono text-[11px] text-[var(--text-secondary)] max-h-32 overflow-auto whitespace-pre-wrap">
                {activeShader.compileLog}
              </pre>
            </div>
          )}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--bg-panel)] to-[var(--bg-base)] opacity-50" />
        <RenderCanvas />
        <HudOverlay />
        <div className="absolute top-4 left-4 glass rounded-lg px-3 py-2">
          <div className="text-xs text-[var(--text-muted)] mono">
            WebGL 2.0 Active
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 overflow-hidden">
        <TelemetryChart />
        <AlertsPanel />
      </div>
    </div>
  );
}
