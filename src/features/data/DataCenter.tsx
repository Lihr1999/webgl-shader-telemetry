import { useDispatch, useSelector } from 'react-redux';
import { Download, Trash2, Upload, Database, FileJson, FileSpreadsheet } from 'lucide-react';
import type { RootState } from '@/app/store';
import { telemetryActions, alertsActions } from '@/app/store';
import { exportAsCSV, exportAsJSON, readFileAsText } from '@/utils/storage';
import type { TelemetrySample } from '@/types';

export default function DataCenter() {
  const dispatch = useDispatch();
  const samples = useSelector((s: RootState) => s.telemetry.samples);
  const alerts = useSelector((s: RootState) => s.alerts.events);

  const exportCSV = () => {
    const headers = ['timestamp', 'fps', 'frameTime', 'drawCalls', 'triangles', 'memoryMB'];
    const rows = samples.map((s) => [
      s.timestamp,
      s.fps.toFixed(1),
      s.frameTime.toFixed(2),
      s.drawCalls,
      s.triangles,
      s.memoryMB.toFixed(1),
    ]);
    exportAsCSV(`telemetry-${Date.now()}.csv`, headers, rows);
  };

  const exportJson = () => {
    exportAsJSON(`telemetry-${Date.now()}.json`, samples);
  };

  const exportAlerts = () => {
    exportAsJSON(`alerts-${Date.now()}.json`, alerts);
  };

  const importSamples = async (file: File) => {
    try {
      const text = await readFileAsText(file);
      const data = JSON.parse(text) as TelemetrySample[];
      if (Array.isArray(data)) dispatch(telemetryActions.importSamples(data));
    } catch {
      // ignore
    }
  };

  return (
    <div className="h-full flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gradient">数据中心</h2>
      </div>

      <div className="grid grid-cols-3 gap-4 flex-1">
        <div className="col-span-2 panel flex flex-col gap-4 overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Database size={18} className="text-[var(--accent)]" />
              <div className="panel-header !mb-0">遥测数据</div>
              <span className="tag tag-info">{samples.length} 条</span>
            </div>
            <div className="flex gap-2">
              <label className="btn btn-sm cursor-pointer flex items-center gap-1.5">
                <Upload size={14} /> 导入 JSON
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importSamples(f);
                    e.target.value = '';
                  }}
                />
              </label>
              <button className="btn btn-sm flex items-center gap-1.5" onClick={exportCSV}>
                <FileSpreadsheet size={14} /> CSV
              </button>
              <button className="btn btn-sm flex items-center gap-1.5" onClick={exportJson}>
                <FileJson size={14} /> JSON
              </button>
              <button className="btn btn-sm btn-danger flex items-center gap-1.5" onClick={() => dispatch(telemetryActions.clearSamples())}>
                <Trash2 size={14} /> 清空
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[var(--text-muted)] border-b border-[var(--border-subtle)] sticky top-0 bg-[var(--bg-panel)]">
                  <th className="text-left py-3 px-4">时间</th>
                  <th className="text-right py-3 px-4">FPS</th>
                  <th className="text-right py-3 px-4">帧时(ms)</th>
                  <th className="text-right py-3 px-4">Draw Call</th>
                  <th className="text-right py-3 px-4">三角面</th>
                  <th className="text-right py-3 px-4">内存(MB)</th>
                </tr>
              </thead>
              <tbody>
                {samples.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[var(--text-muted)]">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  samples.slice(-100).map((s, i) => (
                    <tr
                      key={i}
                      className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <td className="py-2 px-4 mono">
                        {new Date(s.timestamp).toLocaleString()}
                      </td>
                      <td className="text-right py-2 px-4 mono">{s.fps.toFixed(1)}</td>
                      <td className="text-right py-2 px-4 mono">{s.frameTime.toFixed(2)}</td>
                      <td className="text-right py-2 px-4 mono">{s.drawCalls}</td>
                      <td className="text-right py-2 px-4 mono">{s.triangles.toLocaleString()}</td>
                      <td className="text-right py-2 px-4 mono">{s.memoryMB.toFixed(1)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel flex flex-col gap-4 overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Download size={18} className="text-[var(--accent)]" />
              <div className="panel-header !mb-0">告警事件</div>
              <span className="tag tag-error">{alerts.length} 条</span>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-sm flex items-center gap-1.5" onClick={exportAlerts}>
                <Download size={12} /> 导出
              </button>
              <button className="btn btn-sm btn-danger flex items-center gap-1.5" onClick={() => dispatch(alertsActions.clearAlerts())}>
                <Trash2 size={12} /> 清空
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto space-y-2">
            {alerts.length === 0 ? (
              <div className="text-xs py-8 text-center text-[var(--text-muted)]">
                暂无告警事件
              </div>
            ) : (
              alerts.slice(0, 30).map((ev) => (
                <div
                  key={ev.id}
                  className={`p-3 rounded-lg text-xs border transition-all ${
                    ev.acknowledged
                      ? 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] opacity-60'
                      : 'bg-[var(--accent-soft)] border-[var(--accent)] animate-fade-in'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`tag tag-${ev.type === 'fps' || ev.type === 'memory' || ev.type === 'drawCall' || ev.type === 'shaderCompile' ? 'error' : 'info'}`}>
                      {ev.type}
                    </span>
                    <span className="mono text-[var(--text-muted)]">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-[var(--text-primary)] mb-1">{ev.message}</div>
                  <div className="flex justify-between">
                    <span className="mono text-[var(--text-muted)]">
                      值: {ev.value.toFixed(1)} / 阈值: {ev.threshold}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
