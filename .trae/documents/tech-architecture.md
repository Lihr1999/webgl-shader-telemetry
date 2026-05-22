# 技术架构

## 1. 架构设计

```mermaid
flowchart TB
  subgraph 前端 "前端 React 18 + TypeScript"
    UI[UI 层 React/Redux]
    Renderer[渲染核心 WebGL2]
    Telemetry[遥测采集层]
    Loader[资源加载层]
    Store["状态管理 Redux Toolkit"]
    UI --> Store
    Renderer --> Telemetry
    Telemetry --> Store
    Loader --> Renderer
    UI --> Renderer
  end
  subgraph 数据 "本地存储"
    LS[LocalStorage]
    FS[IndexedDB]
  end
  Store --> LS
  Store --> FS
```

## 2. 技术选型
- 前端框架：React 18 + TypeScript 5
- 构建工具：Vite 5
- 状态管理：Redux Toolkit + React-Redux
- 3D 渲染：three.js 0.160 + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- 图表：@ant-design/charts（基于 G2Plot）或 d3 + 自定义 SVG
- 代码编辑器：@monaco-editor/react
- 样式：TailwindCSS 3
- 测试：Vitest + @testing-library/react
- 代码规范：ESLint 8 + Prettier + TypeScript-ESLint
- CI/CD：GitHub Actions（可选）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| `/` | 渲染工作台（默认） |
| `/shaders` | 着色器管理器 |
| `/scene` | 场景与模型管理 |
| `/telemetry` | 指标遥测面板 |
| `/data` | 数据中心（历史与导出） |
| `/settings` | 设置页面 |

## 4. API 定义（仅前端，无后端）
```ts
// 渲染指标采样结果
export interface TelemetrySample {
  timestamp: number;
  fps: number;
  frameTime: number;        // ms
  drawCalls: number;
  triangles: number;
  memoryMB: number;         // 估算值（GPU 不可直接读取，使用 performance.memory 兜底）
  shaderCompileMs: number | null;
}

// 告警配置
export interface AlertThresholds {
  fpsMin: number;           // 默认 30
  memoryMaxMB: number;      // 默认 1500
  drawCallMax: number;      // 默认 500
  shaderCompileMaxMs: number;
}

// 着色器程序
export interface ShaderProgram {
  id: string;
  name: string;
  vertexSource: string;
  fragmentSource: string;
  compileLog: string;
  compileMs: number;
  status: 'idle' | 'compiling' | 'ok' | 'error';
  createdAt: number;
}
```

## 5. 服务架构（纯前端）

```mermaid
flowchart LR
  UI[React UI] --> Actions[Redux Actions]
  Actions --> Store[Redux Store]
  Store --> UI
  Renderer[R3F Canvas] --> Collector[TelemetryCollector]
  Collector --> Actions
  Loader[GLTFLoader] --> Renderer
  ShaderSvc[ShaderService] --> Renderer
  Persist[LocalStorage Persist] --> Store
```

## 6. 数据模型

### 6.1 数据模型定义
```mermaid
erDiagram
  SHADER_PROGRAM ||--o{ SHADER_VERSION : has
  TELEMETRY_SAMPLE ||--o{ ALERT_EVENT : triggers
  SHADER_PROGRAM {
    string id PK
    string name
    string vertexSource
    string fragmentSource
    string status
    number compileMs
  }
  TELEMETRY_SAMPLE {
    number timestamp PK
    number fps
    number frameTime
    number drawCalls
    number memoryMB
  }
  ALERT_EVENT {
    string id PK
    string type
    number value
    number threshold
    number timestamp
  }
```

### 6.2 数据定义语言（LocalStorage Schema）
- `shaders:v1`：`ShaderProgram[]` JSON
- `telemetry:v1`：`TelemetrySample[]` 环形缓冲（最近 10000 条）
- `alerts:v1`：`AlertEvent[]`
- `settings:v1`：`{ theme, thresholds, renderer }`

## 7. 目录结构
```
webgl-shader-telemetry/
├── src/
│   ├── app/                # 应用入口、路由、store
│   ├── components/         # UI 组件
│   ├── features/
│   │   ├── render/         # 渲染核心（R3F Canvas、场景、相机）
│   │   ├── shaders/        # 着色器服务、编辑器、热切换
│   │   ├── telemetry/      # 指标采集、图表、告警
│   │   └── data/           # 历史数据、导入导出
│   ├── hooks/              # 自定义 hooks
│   ├── utils/              # 通用工具
│   ├── types/              # 全局类型
│   └── styles/             # 全局样式
├── public/
├── tests/
├── .github/workflows/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── eslint.config.js
├── vitest.config.ts
└── package.json
```
