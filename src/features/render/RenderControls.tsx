import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import { sceneActions } from '@/app/store';
import type { GeometryKind } from '@/types';
import { Play, Square } from 'lucide-react';

export default function RenderControls() {
  const dispatch = useDispatch();
  const scene = useSelector((s: RootState) => s.scene);
  const telemetry = useSelector((s: RootState) => s.telemetry);

  const geometryOptions: { value: GeometryKind; label: string }[] = [
    { value: 'box', label: '立方体' },
    { value: 'sphere', label: '球体' },
    { value: 'torusKnot', label: '环面结' },
    { value: 'particles', label: '粒子' },
  ];

  return (
    <div className="panel flex flex-col gap-3">
      <div className="panel-header">渲染控制</div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
          几何体
        </label>
        <select
          className="w-full px-2 py-1.5 rounded text-xs"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
          value={scene.geometry}
          onChange={(e) => dispatch(sceneActions.updateScene({ geometry: e.target.value as GeometryKind }))}
        >
          {geometryOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] flex justify-between" style={{ color: 'var(--text-secondary)' }}>
          <span>实例数量</span>
          <span className="mono">{scene.count}</span>
        </label>
        <input
          type="range"
          min={1}
          max={2000}
          step={1}
          value={scene.count}
          onChange={(e) => dispatch(sceneActions.updateScene({ count: Number(e.target.value) }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex items-center gap-2 text-[11px] cursor-pointer">
          <input
            type="checkbox"
            checked={scene.bloom}
            onChange={(e) => dispatch(sceneActions.updateScene({ bloom: e.target.checked }))}
          />
          Bloom
        </label>
        <label className="flex items-center gap-2 text-[11px] cursor-pointer">
          <input
            type="checkbox"
            checked={scene.shadows}
            onChange={(e) => dispatch(sceneActions.updateScene({ shadows: e.target.checked }))}
          />
          阴影
        </label>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          className="btn btn-sm flex-1"
          onClick={() => dispatch({ type: 'telemetry/setRecording', payload: !telemetry.recording } as any)}
        >
          {telemetry.recording ? <Square size={10} /> : <Play size={10} />}
          {telemetry.recording ? '暂停采样' : '继续采样'}
        </button>
      </div>
    </div>
  );
}
