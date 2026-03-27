# omni-platform-v2

Omni DATA 数据分析平台 v2 —— 基于 Umi Max + Ant Design 规范重构版本。

## 技术栈

- **框架**：Umi Max (UmiJS 4)
- **UI**：Ant Design v5
- **样式**：Tailwind CSS
- **图表**：@ant-design/plots (G2)
- **图标**：lucide-react + @ant-design/icons
- **Hooks**：ahooks
- **Linter**：Biome
- **语言**：TypeScript (strict)

## 功能模块

| 路由 | 页面 | 状态 |
|------|------|------|
| `/dashboard` | 数据看板（6种图表 + KPI卡片 + 数据表格） | ✅ |
| `/analysis` | 事件分析（左右分栏 + 指标配置 + 多图表类型） | ✅ |
| `/account/logs` | 操作日志（搜索过滤 + 分页） | ✅ |
| `/user/segment` | 用户分群 | 🚧 建设中 |
| `/user/tags` | 用户标签 | 🚧 建设中 |
| `/data` | 数据管理 | 🚧 建设中 |
| `/settings/permission` | 权限管理 | 🚧 建设中 |
| `/account/settings` | 账号设置 | 🚧 建设中 |

## 目录结构

```
src/
  access.ts           # 路由权限
  app.tsx             # initialState
  global.less         # 全局样式
  constant/           # 常量 + mock 数据
  interface/          # TypeScript 类型定义
  domain/             # 纯业务逻辑函数
  models/             # useModel 全局状态
  services/           # apiRequest 封装
  components/         # 全局复用组件
  layout/             # 主布局 + TopNav + SideNav
  pages/              # 各页面
```

## 开发

```bash
npm install
npm run dev
```

## Lint

```bash
npm run lint    # 检查 + 修复
npm run format  # 仅格式化
```
