# CLAUDE.md

## 开始写代码前

读 CLAUDE.md 的「项目结构速查」节了解目录和典型页面。
如果该节为空（首次接入），运行初始化命令填写它（见工作流程第一步）。

## 技术栈

- 框架：Umi Max（UmiJS 4），使用 umi 的路由、请求、状态管理
- UI：Ant Design **v6**，优先 AntD 组件，不用原生 HTML 元素（button/input/select 等）
- 样式：Tailwind CSS，不用内联 style={}
- 语言：TypeScript 严格模式（strict: true）
- 图标：`lucide-react`（优先）+ `@ant-design/icons`
- 图表：`@ant-design/plots`（基于 G2）
- Hooks 库：`ahooks`
- Linter：Biome（不是 ESLint），运行 `yarn lint` / `yarn format`

## 代码规范

- 使用 const，不用 let（除非必须重新赋值）
- 组件名 PascalCase，文件名 kebab-case
- 用 arrow function 定义组件：const MyComponent: React.FC<Props> = () => {}
- Props 接口命名：ComponentNameProps
- 用常量代替魔法字符串
- 函数超过 80 行加中文注释；界面代码按区域加注释（搜索区、表格区、操作区等）
- 优先函数式编程和 React Hooks

## 文件拆分规则

必须单独文件：
- 类型定义 → `src/interface/` 下对应文件（不在页面文件里写类型）
- 复杂业务逻辑 → `src/domain/` 下纯函数（不在页面里写数据转换/查询构建）

按需拆分（满足条件才建，不要过度拆）：
- 表格列 > 5 列或 render 逻辑复杂 → columns.tsx
- 子组件在多处复用或超过 100 行 → 单独 ComponentName.tsx
- 表单字段 > 8 个或有联动 → Form.tsx
- 多处共用工具函数 → utils.ts

主文件（index.tsx）保留：页面布局、状态管理、只用一次的小组件、事件回调

目标：读 index.tsx 能理解完整的界面逻辑和交互，不需要跳很多文件。

## 禁止行为

- ❌ style={} 内联样式（AntD 个别不支持 className 的属性除外，需注释原因）
- ❌ 使用原生 button / input / select / textarea（一律用 AntD 组件）
- ❌ 单个文件超过 400 行（拆分）
- ❌ 魔法字符串（用常量，如 const STATUS_ACTIVE = 'active'）
- ❌ 随意新建文件夹（遵循项目已有目录结构）
- ❌ let 声明（用 const，除非必须重新赋值）
- ❌ 类组件（用函数组件 + Hooks）
- ❌ 在页面文件里写类型定义（放 src/interface/）
- ❌ 在页面组件里写复杂业务逻辑（放 src/domain/）
- ❌ 直接用 fetch / axios（统一用 src/services/index.ts 的 apiRequest）
- ❌ 用 React Context 管理全局状态（用 useModel）

---

## 项目结构速查（首次初始化后填写，项目有重大变更时更新）

> 何时更新：新增一级业务模块、目录结构调整、引入新技术层时，重新运行初始化命令刷新此节。

### 目录结构

```
src/
  app.tsx                     # Umi 入口：getInitialState、onRouteChange、layout 配置
  access.ts                   # 路由权限控制
  global.less                 # 全局样式
  config/
    routes.ts                 # 路由配置
  constant/                   # 全局常量、环境变量
  interface/                  # 所有 TypeScript 类型定义（不在页面文件里写类型）
  domain/                     # 纯业务逻辑函数（不含 UI、不含 API 调用）
  models/                     # Umi Max useModel 全局状态（不用 Context）
    useGlobalData.ts          # 用户信息、登录/登出
  services/                   # API 请求（统一用 apiRequest，不用 umi request）
    index.ts                  # apiRequest 基础方法 + 统一错误处理
  components/                 # 全局复用组件
  layout/
    index.tsx                 # 主布局：顶栏导航 + 路由出口（Outlet）
  pages/
    login.tsx                 # 登录页
    index.tsx                 # 首页（重定向）
    dashboard/
      index.tsx               # 数据看板
    analysis/
      index.tsx               # 分析页（核心页面）
      components/             # 分析页子组件
    settings/                 # 设置页
  utils/
    storage.ts                # localStorage 封装（token、userInfo）
```

### 典型参考页面

参考项目：`game-bi-insight-frontend`（同技术栈的生产项目，架构对齐）

- **分析页**：`src/pages/analysis/index.tsx` — 核心页面，展示完整模式：左侧表单配置 → 提交查询 → 右侧图表/表格渲染，包含 useModel 跨 model 协作、domain 层调用
- **主布局**：`src/layout/index.tsx` — 顶栏导航结构：Logo + Tab 导航 + 用户菜单
- **数据看板**：`src/pages/dashboard/index.tsx` — 看板图表渲染模式

### 项目注意事项

1. **API 请求**：统一用 `apiRequest`（`src/services/index.ts`），不用 umi 内置的 `request`，也不用裸 fetch。token 由 `apiRequest` 自动注入请求头。

2. **全局状态**：用 `useModel` 调用 `src/models/` 下的 model，不用 React Context。

3. **类型定义**：所有 interface/type 放 `src/interface/`，不在页面文件里写类型。

4. **业务逻辑**：复杂数据转换、查询构建放 `src/domain/`（纯函数），不在页面组件里写。

5. **认证**：token 存 localStorage（`storageService`），401 自动清 token 并跳转 `/login`。

6. **Linter**：Biome，不是 ESLint。`yarn lint` 检查并修复，`yarn format` 只格式化。

7. **antd 版本**：v6，与 v5 API 有差异，使用前查 v6 文档。
