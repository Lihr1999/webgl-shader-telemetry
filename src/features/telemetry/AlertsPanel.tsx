import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '@/app/store';
import { alertsActions } from '@/app/store';
import { AlertTriangle, CheckCircle, X } from 'lucide-react';
import { formatTime } from '@/utils/metrics';

export default function AlertsPanel() {
  const dispatch = useDispatch();
  const events = useSelector((s: RootState) => s.alerts.events);
  const muted = useSelector((s: RootState) => s.settings.alertsMuted);

  if (muted) {
    return (
      <div className="panel">
        <div className="panel-header">告警</div>
        <div className="text-xs flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <CheckCircle size={12} />
          告警已静音
        </div>
      </div>
    );
  }

  return (
    <div className="panel flex flex-col gap-2 max-h-full overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="panel-header !mb-0 flex items-center gap-2">
          <AlertTriangle size={12} /> 告警中心
          <span className="tag">{events.length}</span>
        </div>
        {events.length > 0 && (
          <button className="btn btn-sm btn-danger" onClick={() => dispatch(alertsActions.clearAlerts())}>
            <X size={10} /> 清空
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto scroll-thin flex flex-col gap-1.5 pr-1">
        {events.length === 0 ? (
          <div className="text-xs py-8 text-center" style={{ color: 'var(--text-muted)' }}>
            暂无告警
          </div>
        ) : (
          events.slice(0, 50).map((ev) => (
            <div
              key={ev.id}
              className="px-3 py-2 rounded-md text-[11px] flex flex-col gap-1"
              style={{
                background: ev.acknowledged ? 'var(--bg-elevated)' : 'rgba(248, 113, 113, 0.08)',
                border: '1px solid var(--border-subtle)',
                opacity: ev.acknowledged ? 0.6 : 1,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="tag tag-error">{ev.type}</span>
                <span className="mono" style={{ color: 'var(--text-muted)' }}>
                  {formatTime(ev.timestamp)}
                </span>
              </div>
              <div className="text-[11px] leading-tight">{ev.message}</div>
              <div className="flex items-center justify-between">
                <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                  {ev.value.toFixed(1)} / {ev.threshold}
                </span>
                {!ev.acknowledged && (
                  <button
                    className="btn btn-sm"
                    onClick={() => dispatch(alertsActions.acknowledge(ev.id))}
                  >
                    已读
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
