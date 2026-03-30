# 全局筛选重构 — 设计文档

**日期：** 2026-03-30
**状态：** approved

---

## 背景与目标

现有全局筛选（`src/components/filter-builder/`）存在三类问题：

1. **功能未跑通** — 筛选条件选择后不影响查询结果；查询时无校验
2. **UI 体验差** — 筛选行布局拥挤、属性名截断、无类型感知输入、无多值支持
3. **代码质量差** — 单文件承载所有逻辑，无法独立测试和维护

本次重构三个目标全覆盖：功能跑通 + UI 升级 + 代码结构整理。

---

## 方案决策

- **布局方向：** 方案 A（原地升级），保持左侧面板结构不变，改造 FilterBuilder 内部
- **数据来源：** Mock 先行，按真实 API 结构设计，后续只需换 URL
- **属性加载：** API 动态加载（`getFilterProperties()`）
- **AND/OR 逻辑：** 每条筛选独立设置（与前一条的逻辑关系）
- **值类型支持：** string、number、date、boolean 四种
- **多值支持：** string 类型支持 `in` / `not_in` 操作符，Tag 式输入

---

## 一、组件架构

### 目录结构（重构后）

```
src/components/filter-builder/
  index.tsx              # 对外接口：行的增删 + 属性列表加载
  FilterRow.tsx          # 单行：属性选择 + 操作符 + 值输入 + AND/OR + 删除
  PropertySelector.tsx   # 属性选择下拉（搜索 + 分类 Tab）
  ValueInput.tsx         # 类型感知输入（四种形态）
  operators.ts           # 各类型操作符配置表
```

### 对外 Props（向后兼容）

```typescript
interface FilterBuilderProps {
  filters: FilterCondition[];
  onChange: (filters: FilterCondition[]) => void;
  properties?: FilterProperty[];   // 新增：外部传入属性列表
  loading?: boolean;               // 新增：属性加载中状态
}
```

---

## 二、类型定义（`src/interface/index.ts`）

```typescript
// 增强现有 FilterCondition
export interface FilterCondition {
  id: string;
  property: string;
  propertyType: 'string' | 'number' | 'date' | 'boolean'; // 新增
  operator: string;
  value?: string | string[] | number | boolean;            // 支持多值
  logic?: 'and' | 'or';
}

// 新增：从 API 获取的属性描述
export interface FilterProperty {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  category: 'user' | 'event';
}
```

---

## 三、操作符配置（`src/components/filter-builder/operators.ts`）

```typescript
export const OPERATORS_BY_TYPE = {
  string:  ['eq','neq','contains','not_contains','in','not_in','is_null','not_null'],
  number:  ['eq','neq','gt','gte','lt','lte','is_null','not_null'],
  date:    ['before','after','between','is_null','not_null'],
  boolean: ['eq'],
}

export const OPERATOR_LABELS: Record<string, string> = {
  eq: '等于', neq: '不等于',
  contains: '包含', not_contains: '不包含',
  in: '属于', not_in: '不属于',
  gt: '大于', gte: '大于等于', lt: '小于', lte: '小于等于',
  before: '早于', after: '晚于', between: '介于',
  is_null: '为空', not_null: '不为空',
}

// 这些操作符不需要填写值
export const NO_VALUE_OPERATORS = ['is_null', 'not_null']
// 这些操作符支持多值（Tag 输入）
export const MULTI_VALUE_OPERATORS = ['in', 'not_in']
```

---

## 四、数据流

### 属性列表加载

```
Analysis 页面初始化
  → useEffect → getFilterProperties()
  → 存入 page state: filterProperties
  → 传给 <FilterBuilder properties={filterProperties} />
```

### Mock 数据结构（`src/constant/mock.ts`）

```typescript
export const MOCK_FILTER_PROPERTIES: FilterProperty[] = [
  { key: 'device_id',    label: '设备ID',       type: 'string',  category: 'user' },
  { key: 'country',      label: '国家',          type: 'string',  category: 'user' },
  { key: 'install_time', label: 'install_time', type: 'date',    category: 'user' },
  { key: 'install_ver',  label: 'install_ver',  type: 'string',  category: 'user' },
  { key: 'is_test_user', label: '是否测试用户', type: 'boolean', category: 'user' },
  { key: 'afid',         label: 'afid',          type: 'string',  category: 'event' },
  { key: 'platform',     label: '平台',          type: 'string',  category: 'event' },
]
```

### 查询参数序列化（`src/domain/analysis.ts` 扩展）

```typescript
// 验证：返回第一个不完整条件的 id，全部完整返回 null
export const validateFilters = (filters: FilterCondition[]): string | null

// 序列化为查询参数
export const buildFilterParams = (filters: FilterCondition[]) => ({
  conditions: filters.map(f => ({
    field: f.property,
    op: f.operator,
    value: f.value,
    logic: f.logic ?? 'and',
  }))
})
```

### 查询时校验流程

```
用户点击「查询」
  → validateFilters(globalFilters)
    ├─ 有不完整条件 → setInvalidFilterId(id) → 对应行红色高亮 + "必填"提示 → 阻止查询
    └─ 全部完整 → buildFilterParams() → 加入查询请求参数 → 调 API / mock
```

---

## 五、UI 交互规范

### 筛选行设计

- **属性标签：** `#e6f4ff` 蓝色背景，点击展开 PropertySelector
- **操作符：** 灰色文字 + 虚线下划线，点击展开操作符下拉
- **值输入：** 根据 `propertyType` 渲染不同组件：
  - `string`：普通文本输入框；`in/not_in` 操作符时切换为 Tag 输入
  - `number`：数字输入框（`type="number"`）；value 存为 `number` 类型
  - `date`：`before/after` 操作符用单个 `DatePicker`，value 存为 `"YYYY-MM-DD"` 字符串；`between` 操作符用 `DatePicker.RangePicker`，value 存为 `[startDate, endDate]` 字符串数组
  - `boolean`：AntD `Switch`（`true` = 是，`false` = 否）；value 存为 `boolean` 类型
- **`is_null` / `not_null` 操作符：** 隐藏值输入区域
- **AND/OR 徽章：** 第二行起显示，橙色胶囊样式，点击切换 `and ↔ or`

### 属性选择器（PropertySelector）

- 搜索框 + 分类 Tab（全部 / 用户属性 / 事件属性）
- 选中属性后：自动设置 `propertyType`，重置 `operator` 为该类型默认操作符，清空 `value`

### 校验错误状态

- 筛选行整体 border 变红（`#ff4d4f`）
- 值输入框 border 变红 + 右侧显示「⚠ 必填」
- 仅当用户点击「查询」按钮时触发，不实时校验

---

## 六、改动范围

### 新建文件

| 文件 | 说明 |
|------|------|
| `src/components/filter-builder/FilterRow.tsx` | 单行组件 |
| `src/components/filter-builder/PropertySelector.tsx` | 属性选择下拉 |
| `src/components/filter-builder/ValueInput.tsx` | 类型感知值输入 |
| `src/components/filter-builder/operators.ts` | 操作符配置表 |

### 修改文件

| 文件 | 改动内容 |
|------|---------|
| `src/components/filter-builder/index.tsx` | 精简为容器，渲染交给子组件 |
| `src/interface/index.ts` | 增强 `FilterCondition`；新增 `FilterProperty` |
| `src/domain/analysis.ts` | 新增 `validateFilters()`、`buildFilterParams()` |
| `src/services/index.ts` | 新增 `getFilterProperties()` |
| `src/constant/mock.ts` | 新增 `MOCK_FILTER_PROPERTIES` |
| `src/constant/index.ts` | 新增 `OPERATORS_BY_TYPE`、`OPERATOR_LABELS` 等常量 |
| `src/pages/analysis/index.tsx` | 接属性加载；查询前校验；传 `properties` 给 FilterBuilder |

### 不改动

- `src/models/` — 全局筛选状态继续放 analysis page reducer
- 路由、布局、其他页面 — 零影响

---

## 七、测试要点

- `validateFilters()` — 空属性、空值、`is_null` 操作符（无需值）、多值为空数组各场景
- `buildFilterParams()` — 各类型、多值、AND/OR 逻辑正确序列化
- `operators.ts` — 各 type 对应操作符列表完整
- `FilterRow` — 切换属性后 operator 和 value 重置
- `ValueInput` — 四种类型分支渲染正确
- `PropertySelector` — 搜索过滤、分类 Tab 切换

---

## 八、不在本次范围内

- 指标级别的筛选（`AnalysisMetric.filters`）
- 筛选条件持久化（localStorage）
- 真实后端 API 对接（Mock 先行）
- 筛选条件预设/保存
