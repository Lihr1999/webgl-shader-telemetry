import { Outlet, NavLink } from 'react-router-dom';
import { Box, Layers, Activity, Database, Settings as SettingsIcon, MapPin } from 'lucide-react';

const navItems = [
  { to: '/', label: '渲染', icon: Box },
  { to: '/shaders', label: '着色器', icon: Layers },
  { to: '/telemetry', label: '遥测', icon: Activity },
  { to: '/map', label: '地图', icon: MapPin },
  { to: '/data', label: '数据', icon: Database },
  { to: '/settings', label: '设置', icon: SettingsIcon },
];

export default function App() {
  return (
    <div className="h-full flex flex-col bg-[var(--bg-base)]">
      <header className="flex items-center gap-4 px-6 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] shadow-[var(--shadow-sm)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-gradient)] flex items-center justify-center shadow-lg">
            <Layers size={20} color="#ffffff" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col leading-tight">
            <h1 className="font-bold text-lg text-gradient">WebGL Shader Telemetry</h1>
            <span className="text-[11px] mono text-[var(--text-muted)]">
              v0.1.0 · WebGL 2.0
            </span>
          </div>
        </div>
        <nav className="ml-auto flex gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`
                }
              >
                <Icon size={16} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </header>
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
