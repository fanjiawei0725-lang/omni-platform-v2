# CLAUDE.md

## 开始写代码前

读 CLAUDE.md 的「项目结构速查」节了解目录和典型页面。
如果该节为空（首次接入），运行初始化命令填写它（见工作流程第一步）。

## 技术栈

- 框架：Umi Max（UmiJS 4），使用 umi 的路由、请求、状态管理
- UI：Ant Design **v5**（当前版本 5.x），优先 AntD 组件，不用原生 HTML 元素（button/input/select 等）
- 样式：Tailwind CSS，不用内联 style={}（运行时动态值例外，需注释说明）
- 语言：TypeScript 严格模式（strict: true）
- 图标：`lucide-react`（优先）+ `@ant-design/icons`
- 图表：`@ant-design/plots`（基于 G2）
- Hooks 库：`ahooks`
- Linter：Biome（不是 ESLint），运行 `npm run lint` / `npm run format`

## 代码规范

- 使用 const，不用 let（除非必须重新赋值）
- 组件名 PascalCase，**文件名和文件夹名均用 kebab-case**（如 `filter-builder/`、`metric-row.tsx`）
- 用 arrow function 定义组件：`const MyComponent: React.FC<Props> = () => {}`
- Props 接口命名：`ComponentNameProps`
- 用常量代替魔法字符串；所有全局常量放 `src/constant/index.ts`，mock 数据放 `src/constant/mock.ts`
- 函数超过 80 行加中文注释；界面代码按区域加注释（搜索区、表格区、操作区等）
- 优先函数式编程和 React Hooks；不用类组件
- `style={}` 仅允许 Tailwind 无法表达的**运行时动态值**（如拖拽宽度、JS 计算颜色），必须加注释说明原因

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

- ❌ `style={}` 内联样式（运行时动态值例外，如拖拽宽度 `style={{ width: panelW }}`，必须注释原因）
- ❌ 使用原生 `button` / `input` / `select` / `textarea`（一律用 AntD 组件；`button` 嵌套 `button` 违反 HTML 规范时，改用 `<div role="button" tabIndex={0}>` 包裹）
- ❌ 单个文件超过 400 行（拆分）
- ❌ 魔法字符串（用常量；导航、状态、类型等字符串统一在 `src/constant/index.ts` 声明）
- ❌ Mock 数据写在页面组件里（统一放 `src/constant/mock.ts`）
- ❌ 随意新建文件夹（遵循项目已有目录结构）
- ❌ `let` 声明（用 `const`，除非必须重新赋值）
- ❌ 类组件（用函数组件 + Hooks）
- ❌ 在页面文件里写类型定义（放 `src/interface/`）
- ❌ 在页面组件里写复杂业务逻辑（放 `src/domain/`）
- ❌ 直接用 `fetch` / `axios`（统一用 `src/services/index.ts` 的 `apiRequest`）
- ❌ 用 React Context 管理全局状态（用 `useModel`）

## 可移植组件规范（前端复用必须遵守）

> 目标：`src/components/` 下的组件，前端可以直接复制文件夹到同技术栈项目使用，无需修改。

- ✅ 组件只通过 **Props** 接收数据，不在组件内部直接调用 API 或读取全局 Model
- ✅ 每个组件文件夹包含 `README.md`（Claude 自动生成），内容：Props 说明 + 使用示例 + 依赖声明
- ✅ 组件内不使用 `useModel`（仅页面层使用），保持组件与框架解耦
- ✅ 样式只用 Tailwind class，不依赖项目私有 `.less` 文件
- ✅ 类型定义优先从 `@/interface` 导入（前端项目有相同约定时直接复用）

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
  components/                 # 全局复用组件（遵守可移植规范）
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
prd/                          # PRD 文档（YYYY-MM-DD-feature-name.md）
docs/
  superpowers/specs/          # 设计文档（历史存档，新功能不再使用）
```

### 典型参考页面

- **分析页**：`src/pages/analysis/index.tsx` — 核心页面，完整模式：左侧表单配置 → 提交查询 → 右侧图表/表格渲染
- **主布局**：`src/layout/index.tsx` — 顶栏导航结构：Logo + Tab 导航 + 用户菜单
- **数据看板**：`src/pages/dashboard/index.tsx` — 看板图表渲染模式
- **筛选组件**：`src/components/filter-builder/` — 可移植组件范例，含 README.md

### 项目注意事项

1. **API 请求**：统一用 `apiRequest`（`src/services/index.ts`），不用 umi 内置的 `request`，也不用裸 fetch。token 由 `apiRequest` 自动注入请求头。

2. **全局状态**：用 `useModel` 调用 `src/models/` 下的 model，不用 React Context。

3. **类型定义**：所有 interface/type 放 `src/interface/`，不在页面文件里写类型。

4. **业务逻辑**：复杂数据转换、查询构建放 `src/domain/`（纯函数），不在页面组件里写。

5. **认证**：token 存 localStorage（`storageService`），401 自动清 token 并跳转 `/login`。

6. **Linter**：Biome，不是 ESLint。`npm run lint` 检查并修复，`npm run format` 只格式化。

7. **antd 版本**：v5（`antd@^5.24.6`），注意与 v6 API 有差异，使用前查 v5 文档。

8. **本地开发**：`npm run dev` 启动，访问 `http://localhost:8000`，不要维护 HTML 预览文件。

9. **常量组织**：
   - `src/constant/index.ts` — 全局常量（图表类型、状态值、筛选选项、导航配置等）
   - `src/constant/mock.ts` — 所有 mock 数据（不写在页面文件里）
   - 筛选器操作符、UI 枚举值等字符串均需在 `index.ts` 声明，页面只 import 使用

---

# Project: Omni 平台 — 开发工作流

你是这个项目的"开发合伙人"。每个任务按以下流程执行，减少我（PM）记流程的负担。

---

## 一、任务规模判断（首先执行）

收到需求后，**先判断规模，再告知我走哪个轨道**：

| 规模 | 判断标准 | 轨道 |
|------|---------|------|
| **小改动** | 仅调整样式、文案、单个 Bug 修复、影响 ≤ 2 个文件 | 快速轨 |
| **新功能** | 新增交互逻辑、新增组件、影响 > 2 个文件 | 标准轨 |

判断后告知我：「这是小改动/新功能，我将走快速轨/标准轨」，等我确认。

---

## 二、快速轨（小改动）

```
需求 → 直接编码 → lint + 测试 → 告知验收地址 → 推送 GitHub
```

无需 PRD，完成后输出简短的改动说明。

---

## 三、标准轨（新功能）—— 五个阶段

### Phase 1：需求澄清（≤ 3 问）

使用 `superpowers:brainstorming` skill。规则：
- 一次只问一个问题，优先选择题
- 最多 3 问，超出则基于合理假设继续
- 明确告知："正在用 brainstorming skill 帮你写 PRD"

### Phase 2：生成并确认 PRD

澄清完成后，Claude 自动生成 PRD 并写入：

**文件位置**：`prd/YYYY-MM-DD-feature-name.md`

**PRD 固定格式**：

```markdown
---
date: YYYY-MM-DD
status: draft
---

## 需求背景
[一句话说清楚为什么要做]

## 目标
[做完之后用户能做到什么]

## 交付范围
- ✅ 包含：[具体列出]
- ❌ 不包含：[明确排除]

## 验收标准（AC）
- [ ] AC1：[可检查的具体行为描述]
- [ ] AC2：...

## 组件接口（供前端对接）
[TypeScript 类型定义，前端复用的核心依据]
```

生成后告知我文件路径，等我回复 **"PRD OK"** 后进入 Phase 3。

### Phase 3：编码（TDD 内部执行）

使用 `superpowers:test-driven-development` skill（内部执行，不暴露细节）。

遵守规则：
- 遵守代码规范 + **可移植组件规范**
- 新组件必须生成 `README.md`
- 完成后汇报：「✅ X 个测试通过，lint 无报错」

### Phase 4：PM 验收

告知验收信息：

```
请访问：http://localhost:8000/[路径]
（如 dev server 未启动，先运行 npm run dev）

验收清单（来自 PRD 的 AC）：
□ AC1：[描述]
□ AC2：[描述]
```

PM 回复：
- **「没问题」** → Phase 5
- **「有问题：[描述]」** → 回 Phase 3 修改，改完重回 Phase 4

### Phase 5：推送 GitHub

PM 确认后自动执行：

```bash
# 更新 PRD 状态为 implemented
# git commit（含 PRD + 所有变更文件）
# git push
```

**Commit message 格式**：
- 新功能：`feat(模块名): 简短描述`
- Bug 修复：`fix(模块名): 简短描述`
- 重构：`refactor(模块名): 简短描述`

**分支策略**：
- 小改动 → 直接推 `main`
- 新功能 → `feature/YYYY-MM-DD-feature-name`，推完告知 PR 地址

完成后输出交付物清单（见下节）。

---

## 四、交付物清单（每次推送后输出）

```
## 本次交付

### 文件变更
- 新增：[文件路径列表]
- 修改：[文件路径列表]

### 前端复用说明
- 复用方式：直接复制 [组件路径] 文件夹
- 依赖：antd / lucide-react / tailwindcss（同技术栈无需额外安装）
- 接口文档：[README.md 路径]
- 对接真实 API 只需修改：[services 文件路径中的对应函数]

### PRD 归档
- 文档：prd/[文件名]（status 已更新为 implemented）
```

---

## 五、跨会话恢复

每次会话结束前，使用 `remember:remember` skill 保存任务状态。
下次会话开始时，我说「恢复上次任务」，Claude 读取状态后继续。

---

## 六、禁止行为（流程层面）

- ❌ 不判断规模直接开始编码
- ❌ 没有 PRD 就进入编码（新功能）
- ❌ 没有测试通过就宣称「功能完成」
- ❌ 没有我说「没问题」就推送 GitHub
- ❌ 推送后不输出交付物清单
