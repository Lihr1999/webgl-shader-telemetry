import { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Play, Trash2, Download, Upload, ChevronRight } from 'lucide-react';
import type { RootState } from '@/app/store';
import { shadersActions } from '@/app/store';
import type { ShaderProgram } from '@/types';
import { defaultVertexShader, defaultFragmentShader, compileShaderMaterial } from '@/features/shaders/shaderService';
import { readFileAsText } from '@/utils/storage';

function makeId(): string {
  return `sh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function ShaderManager() {
  const dispatch = useDispatch();
  const state = useSelector((s: RootState) => s.shaders);
  const [tab, setTab] = useState<'vertex' | 'fragment'>('fragment');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [log, setLog] = useState('');

  const selected = state.programs.find((p) => p.id === state.selectedId) ?? state.programs[0] ?? null;

  const createNew = () => {
    const prog: ShaderProgram = {
      id: makeId(),
      name: `着色器 ${state.programs.length + 1}`,
      vertexSource: defaultVertexShader,
      fragmentSource: defaultFragmentShader,
      compileLog: '',
      compileMs: 0,
      status: 'idle',
      createdAt: Date.now(),
    };
    dispatch(shadersActions.addProgram(prog));
    dispatch(shadersActions.setSelected(prog.id));
  };

  const removeCurrent = () => {
    if (selected) dispatch(shadersActions.removeProgram(selected.id));
  };

  const updateSource = (source: string) => {
    if (!selected) return;
    const updated: ShaderProgram = {
      ...selected,
      [tab === 'vertex' ? 'vertexSource' : 'fragmentSource']: source,
      status: 'idle',
    };
    dispatch(shadersActions.updateProgram(updated));
  };

  const applyShader = () => {
    if (!selected) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2') as WebGL2RenderingContext;
      if (!gl) {
        setLog('无法获取 WebGL2 上下文用于编译。');
        return;
      }
    } catch (e) {
      setLog('WebGL2 上下文初始化失败。');
      return;
    }
    const res = compileShaderMaterial(gl, selected.vertexSource, selected.fragmentSource);
    const updated: ShaderProgram = {
      ...selected,
      compileLog: res.log,
      compileMs: res.durationMs,
      status: res.ok ? 'ok' : 'error',
    };
    dispatch(shadersActions.updateProgram(updated));
    if (res.ok) {
      dispatch(shadersActions.setActive(selected.id));
    }
    setLog(res.log);
  };

  const importFile = async (file: File) => {
    try {
      const text = await readFileAsText(file);
      if (!selected) return;
      if (file.name.endsWith('.vert') || file.name.includes('vertex')) {
        updateSource(text);
        setTab('vertex');
      } else {
        updateSource(text);
        setTab('fragment');
      }
      setLog(`已从 ${file.name} 加载`);
    } catch {
      setLog('文件读取失败');
    }
  };

  const exportCurrent = () => {
    if (!selected) return;
    const blob = new Blob(
      [
        `// ${selected.name}\n// Vertex\n${selected.vertexSource}\n\n// Fragment\n${selected.fragmentSource}\n`,
      ],
      { type: 'text/plain' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selected.name}.glsl`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="grid-layout" style={{ gridTemplateColumns: '280px 1fr 340px' }}>
      <div className="panel flex flex-col gap-3 overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="panel-header !mb-0">着色器库</div>
          <button className="btn btn-sm flex items-center gap-1.5" onClick={createNew}>
            <Plus size={12} /> 新建
          </button>
        </div>
        <div className="flex-1 overflow-y-auto flex flex-col gap-1 pr-1">
          {state.programs.length === 0 ? (
            <div className="text-xs py-8 text-center text-[var(--text-muted)]">
              尚未创建着色器
            </div>
          ) : (
            state.programs.map((p) => (
              <button
                key={p.id}
                onClick={() => dispatch(shadersActions.setSelected(p.id))}
                className={`w-full px-3 py-2.5 rounded-lg text-left text-sm flex items-center justify-between transition-all duration-200 group ${
                  state.selectedId === p.id
                    ? 'bg-[var(--accent-soft)] border border-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border border-transparent hover:border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {state.activeId === p.id && (
                    <div className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse" />
                  )}
                  <span className="truncate">{p.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`tag tag-${p.status === 'ok' ? 'ok' : p.status === 'error' ? 'error' : 'info'}`}>
                    {p.status === 'ok' ? '就绪' : p.status === 'error' ? '错误' : p.status === 'compiling' ? '编译中' : '空闲'}
                  </span>
                  <ChevronRight
                    size={14}
                    className={`text-[var(--text-muted)] transition-transform ${
                      state.selectedId === p.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  />
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="panel flex flex-col gap-3 overflow-hidden p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
          <div className="flex gap-2">
            {(['vertex', 'fragment'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  tab === t
                    ? 'bg-[var(--accent)] text-white shadow-[var(--shadow-glow)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t === 'vertex' ? '顶点着色器' : '片元着色器'}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <label className="btn btn-sm cursor-pointer flex items-center gap-1.5">
              <Upload size={14} /> 导入
              <input
                type="file"
                accept=".glsl,.vert,.frag,.txt"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) importFile(f);
                  e.target.value = '';
                }}
              />
            </label>
            <button className="btn btn-sm flex items-center gap-1.5" onClick={exportCurrent} disabled={!selected}>
              <Download size={14} /> 导出
            </button>
            <button className="btn btn-sm btn-danger flex items-center gap-1.5" onClick={removeCurrent} disabled={!selected}>
              <Trash2 size={14} /> 删除
            </button>
            <button className="btn btn-sm btn-primary flex items-center gap-1.5" onClick={applyShader} disabled={!selected}>
              <Play size={14} /> 编译应用
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          {selected ? (
            <Editor
              height="100%"
              defaultLanguage="glsl"
              theme="vs-dark"
              value={tab === 'vertex' ? selected.vertexSource : selected.fragmentSource}
              onChange={(v) => updateSource(v ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: 'JetBrains Mono, monospace',
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                tabSize: 2,
                lineNumbers: 'on',
                scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
              }}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)]">
              <div className="text-lg mb-2">选择或创建着色器</div>
              <button className="btn btn-primary mt-4" onClick={createNew}>
                <Plus size={16} /> 创建新着色器
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="panel flex flex-col gap-3 overflow-hidden">
        <div className="panel-header">编译日志</div>
        <div
          className="flex-1 overflow-y-auto mono text-xs leading-relaxed p-3 rounded-lg"
          style={{
            background: '#030712',
            border: '1px solid var(--border-subtle)',
            color: log.includes('error') ? 'var(--danger)' : log.includes('success') ? 'var(--success)' : 'var(--accent)',
          }}
        >
          {log || (
            <div className="text-[var(--text-muted)]">
              <div>等待编译...</div>
              <div className="mt-2 text-[10px]">点击"编译应用"按钮编译当前着色器</div>
            </div>
          )}
        </div>
        {selected && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">状态</span>
              <span className={`tag tag-${selected.status === 'ok' ? 'ok' : selected.status === 'error' ? 'error' : 'info'}`}>
                {selected.status === 'ok' ? '编译成功' : selected.status === 'error' ? '编译失败' : selected.status === 'compiling' ? '编译中' : '未编译'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">编译耗时</span>
              <span className="mono text-[var(--accent)]">{selected.compileMs.toFixed(1)} ms</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">激活状态</span>
              <span className={`tag ${state.activeId === selected.id ? 'tag-ok' : 'tag-info'}`}>
                {state.activeId === selected.id ? '已激活' : '未激活'}
              </span>
            </div>
          </div>
        )}
        <canvas ref={canvasRef} width={1} height={1} style={{ display: 'none' }} />
      </div>
    </div>
  );
}
