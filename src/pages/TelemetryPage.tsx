import TelemetryChart from '@/features/telemetry/TelemetryChart';
import AlertsPanel from '@/features/telemetry/AlertsPanel';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';
import { averageFps } from '@/utils/metrics';
import { Activity, Cpu, HardDrive, Gauge } from 'lucide-react';

export default function TelemetryPage() {
  const samples = useSelector((s: RootState) => s.telemetry.samples);
  const avg = averageFps(samples);
  const maxMemory = samples.reduce((m, s) => Math.max(m, s.memoryMB), 0);
  const maxDrawCalls = samples.reduce((m, s) => Math.max(m, s.drawCalls), 0);
  const maxTriangles = samples.reduce((m, s) => Math.max(m, s.triangles), 0);

  const stats = [
    {
      label: '平均 FPS',
      value: avg.toFixed(1),
      unit: '',
      icon: Activity,
      color: '#06b6d4',
      bgColor: 'rgba(6, 182, 212, 0.1)',
    },
    {
      label: '峰值内存',
      value: maxMemory.toFixed(1),
      unit: 'MB',
      icon: HardDrive,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.1)',
    },
    {
      label: '峰值 Draw Call',
      value: maxDrawCalls.toLocaleString(),
      unit: '',
      icon: Cpu,
      color: '#ef4444',
      bgColor: 'rgba(239, 68, 68, 0.1)',
    },
    {
      label: '峰值三角面',
      value: maxTriangles.toLocaleString(),
      unit: '',
      icon: Gauge,
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
    },
  ];

  return (
    <div className="h-full flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gradient">性能遥测</h2>
        <div className="flex items-center gap-2">
          <span className="chip mono">采样数: {samples.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="panel flex items-center gap-4 p-4 transition-all hover:border-[var(--border-glow)]"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: stat.bgColor }}
              >
                <Icon size={24} style={{ color: stat.color }} />
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)] mb-1">{stat.label}</div>
                <div className="text-2xl font-bold" style={{ color: stat.color }}>
                  {stat.value}
                  {stat.unit && <span className="text-sm font-normal text-[var(--text-muted)] ml-1">{stat.unit}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex-1 flex gap-4">
        <div className="flex-1 flex flex-col gap-4">
          <TelemetryChart width={800} height={300} />
          <div className="panel flex-1">
            <div className="panel-header">采样历史</div>
            <div className="overflow-auto max-h-64">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                    <th className="text-left py-2 px-3">时间</th>
                    <th className="text-right py-2 px-3">FPS</th>
                    <th className="text-right py-2 px-3">帧时(ms)</th>
                    <th className="text-right py-2 px-3">DC</th>
                    <th className="text-right py-2 px-3">三角</th>
                    <th className="text-right py-2 px-3">内存(MB)</th>
                  </tr>
                </thead>
                <tbody>
                  {samples.slice(-50).map((s, i) => (
                    <tr
                      key={i}
                      className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <td className="py-1.5 px-3 mono">
                        {new Date(s.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="text-right py-1.5 px-3 mono">{s.fps.toFixed(1)}</td>
                      <td className="text-right py-1.5 px-3 mono">{s.frameTime.toFixed(2)}</td>
                      <td className="text-right py-1.5 px-3 mono">{s.drawCalls}</td>
                      <td className="text-right py-1.5 px-3 mono">{s.triangles.toLocaleString()}</td>
                      <td className="text-right py-1.5 px-3 mono">{s.memoryMB.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="w-80">
          <AlertsPanel />
        </div>
      </div>
    </div>
  );
}
