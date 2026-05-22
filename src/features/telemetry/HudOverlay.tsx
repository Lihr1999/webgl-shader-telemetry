import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import { formatBytes, formatTime } from '@/utils/metrics';

export default function HudOverlay() {
  const latest = useSelector((s: RootState) => s.telemetry.latest);
  const activeShader = useSelector((s: RootState) => {
    const programs = s.shaders.programs;
    return programs.find((p) => p.id === s.shaders.activeId) ?? null;
  });

  if (!latest) return null;

  return (
    <>
      <div className="floating top-3 right-3 flex flex-col gap-1.5">
        <div className="chip">
          <span style={{ color: 'var(--text-muted)' }}>FPS</span>
          <span className="mono font-semibold" style={{ color: latest.fps < 30 ? 'var(--danger)' : 'var(--accent)' }}>
            {latest.fps.toFixed(0)}
          </span>
        </div>
        <div className="chip">
          <span style={{ color: 'var(--text-muted)' }}>帧时</span>
          <span className="mono">{latest.frameTime.toFixed(1)}ms</span>
        </div>
        <div className="chip">
          <span style={{ color: 'var(--text-muted)' }}>DC</span>
          <span className="mono">{latest.drawCalls}</span>
        </div>
        <div className="chip">
          <span style={{ color: 'var(--text-muted)' }}>三角</span>
          <span className="mono">{latest.triangles.toLocaleString()}</span>
        </div>
        <div className="chip">
          <span style={{ color: 'var(--text-muted)' }}>内存</span>
          <span className="mono">{formatBytes(latest.memoryMB)}</span>
        </div>
      </div>
      <div className="floating bottom-3 left-3">
        <div className="chip">
          <span style={{ color: 'var(--text-muted)' }}>着色器</span>
          <span className="mono">
            {activeShader ? activeShader.name : '默认'}
            {activeShader && <span className="tag tag-ok ml-2">就绪</span>}
          </span>
        </div>
      </div>
      <div className="floating top-3 left-3">
        <div className="chip">
          <span style={{ color: 'var(--text-muted)' }}>时间</span>
          <span className="mono">{formatTime(latest.timestamp)}</span>
        </div>
      </div>
    </>
  );
}
