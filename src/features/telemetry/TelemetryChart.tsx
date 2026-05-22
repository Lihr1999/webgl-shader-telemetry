import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import * as d3 from 'd3';
import type { RootState } from '@/app/store';
import type { TelemetrySample } from '@/types';

interface Props {
  width?: number;
  height?: number;
}

type MetricKey = 'fps' | 'frameTime' | 'memoryMB' | 'drawCalls';

const METRICS: { key: MetricKey; label: string; color: string; unit: string }[] = [
  { key: 'fps', label: 'FPS', color: '#22D3EE', unit: '' },
  { key: 'frameTime', label: '帧时', color: '#FBBF24', unit: 'ms' },
  { key: 'memoryMB', label: '内存', color: '#A78BFA', unit: 'MB' },
  { key: 'drawCalls', label: 'DC', color: '#F87171', unit: '' },
];

export default function TelemetryChart({ width = 320, height = 160 }: Props) {
  const samples = useSelector((s: RootState) => s.telemetry.samples);
  const display = samples.slice(-240);

  const paths = useMemo(() => {
    if (display.length < 2) return null;
    const xScale = d3.scaleLinear().domain([0, display.length - 1]).range([0, width]);
    return METRICS.map((m) => {
      const values = display.map((s) => s[m.key] as number);
      const max = d3.max(values) || 1;
      const min = d3.min(values) || 0;
      const yScale = d3.scaleLinear().domain([min, max]).range([height - 4, 4]);
      const line = d3
        .line<number>()
        .x((_, i) => xScale(i))
        .y((d) => yScale(d))
        .curve(d3.curveMonotoneX);
      return { ...m, path: line(values) ?? '', last: values[values.length - 1], max, min };
    });
  }, [display, width, height]);

  return (
    <div className="panel flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="panel-header !mb-0">实时指标</div>
        <span className="mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
          采样 {display.length}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {paths?.map((m) => (
          <div
            key={m.key}
            className="chip flex items-center gap-1.5"
            style={{ borderLeft: `3px solid ${m.color}` }}
          >
            <span style={{ color: 'var(--text-muted)' }}>{m.label}</span>
            <span className="mono font-semibold" style={{ color: m.color }}>
              {typeof m.last === 'number' ? m.last.toFixed(m.key === 'fps' ? 0 : 1) : '-'}
              {m.unit}
            </span>
          </div>
        ))}
      </div>
      <svg width={width} height={height} className="rounded" style={{ background: '#05070f' }}>
        {paths?.map((m, i) => (
          <g key={m.key}>
            <path d={m.path || ''} stroke={m.color} strokeWidth={1.5} fill="none" opacity={0.9} />
          </g>
        ))}
        {paths && paths.length > 0 && (
          <text x={4} y={14} fill="var(--text-muted)" fontSize="10" fontFamily="JetBrains Mono">
            max {paths[0].max.toFixed(0)}
          </text>
        )}
      </svg>
    </div>
  );
}
