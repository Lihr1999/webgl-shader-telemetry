# WebGL Shader Telemetry

基于 WebGL 2.0 的高性能 3D 渲染终端与指标遥测系统。

## 功能

- 基于 WebGL 2.0 的高性能 3D 渲染引擎（three.js + @react-three/fiber）
- 动态着色器管理系统（GLSL 实时编译、热切换、缓存）
- 3D 场景管理（相机、光照、材质、几何体、InstancedMesh 上万实例）
- 渲染性能指标遥测（FPS、Draw Call、三角数、内存、着色器编译耗时）
- 实时图表可视化（D3 折线图）、告警阈值、CSV/JSON 导出
- 响应式三栏布局，桌面/平板/移动端自适应

## 技术栈

- **前端框架**：React 19 + TypeScript 5
- **构建工具**：Vite 6
- **状态管理**：Redux Toolkit + React Redux
- **3D 渲染**：three.js + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- **图表**：d3
- **代码编辑器**：@monaco-editor/react
- **样式**：TailwindCSS 3
- **测试**：Vitest 2 + @testing-library/react + @vitest/coverage-v8
- **代码规范**：ESLint 9 + Prettier

## 快速开始

```bash
npm install
npm run dev        # 启动开发服务器 http://localhost:5173
npm run build      # 构建生产包到 dist/
npm run preview    # 预览生产构建
npm run check      # TypeScript 类型检查
npm run lint       # ESLint 检查
npm run test       # 运行单元/集成测试
npm run test:coverage  # 输出覆盖率报告到 coverage/
```

## 项目结构

```
webgl-shader-telemetry/
├── src/
│   ├── app/                # 应用入口（store/router/persist）
│   ├── features/
│   │   ├── render/         # R3F Canvas、场景、相机、后处理
│   │   ├── shaders/        # ShaderService + ShaderManager 编辑器
│   │   ├── telemetry/      # TelemetryCollector、图表、告警、HUD
│   │   └── data/           # DataCenter 导入导出、SettingsPanel
│   ├── pages/              # 页面（渲染/着色器/遥测/数据/设置）
│   ├── types/              # 全局类型
│   ├── utils/              # 工具函数（metrics/storage）
│   ├── hooks/              # 自定义 hooks
│   ├── App.tsx
│   └── main.tsx
├── tests/                  # Vitest 测试用例
├── .github/workflows/      # CI/CD
├── index.html
├── vite.config.ts
├── tsconfig.json
├── eslint.config.js
└── package.json
```

## 关键模块

### 渲染核心（`src/features/render/`）

- `RenderCanvas.tsx`：初始化 R3F Canvas，配置 WebGL2 上下文，捕获上下文可用性。
- `SceneGeometry.tsx`：使用 `THREE.InstancedMesh` 批量渲染几何体（默认 200 个实例，可配置到 2000），支持 Box/Sphere/TorusKnot/Particles。
- `SceneLighting.tsx`：多光源系统（Ambient + Directional + Point）。
- `RenderControls.tsx`：渲染控制面板（几何体、实例数、Bloom、阴影、采样启停）。

### 着色器系统（`src/features/shaders/`）

- `shaderService.ts`：纯函数 `compileShaderMaterial(gl, vs, fs)`，实现 GLSL 源码 → WebGL 程序编译，返回编译日志与耗时。
- `ShaderManager.tsx`：Monaco 编辑器 + 着色器库管理，支持新建、导入、导出、删除、编译、热切换。

### 遥测系统（`src/features/telemetry/`）

- `useTelemetry.ts`：以 rAF 为节拍，通过 `three.WebGLRenderer.info` 采集 FPS、Draw Call、三角数、内存，输出到 Redux。
- `TelemetryChart.tsx`：基于 D3 渲染的多指标叠加折线图。
- `AlertsPanel.tsx`：告警中心（阈值超限实时告警，可静音、已读、清空）。
- `HudOverlay.tsx`：画布上实时 HUD 叠层。

### 数据中心（`src/features/data/`）

- `DataCenter.tsx`：历史遥测数据列表、CSV/JSON 导入导出。
- `SettingsPanel.tsx`：告警阈值、分辨率降级、遥测缓冲配置。

## 状态管理

Redux Toolkit 5 个 slice（`src/app/store.ts`）：

| Slice | 状态 |
|------|------|
| `telemetry` | samples（环形缓冲）、latest、recording |
| `shaders` | 着色器库、activeId、selectedId |
| `scene` | 几何体、实例数、Bloom、阴影 |
| `alerts` | 告警事件、已读状态 |
| `settings` | 主题、阈值、降级策略 |

持久化：`src/app/persist.ts` 将 shaders、alerts、settings 持久化到 LocalStorage。

## CI/CD

`.github/workflows/ci.yml` 实现推送/PR 时自动 lint、type-check、test、build、上传覆盖率。

## 部署

```bash
npm run build
# 将 dist/ 部署到任意静态文件服务器（Nginx、Vercel、Netlify、GitHub Pages 等）
```

## 浏览器兼容

- Chrome 110+
- Firefox 110+
- Safari 16+
- 低性能设备：通过设置页调整分辨率倍率以降级渲染负载。
