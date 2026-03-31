# 事件分析页 UI 迭代设计文档

**日期**：2026-03-30
**状态**：approved

---

## 需求背景

事件分析页左侧配置区组件尺寸不统一、部分区域存在挤压，指标行缺少可编辑名称入口，自定义指标面板底部布局可能换行，整体视觉密度偏高。

---

## 目标

统一左侧配置区组件高度，增加指标可编辑名称功能，优化自定义指标面板布局，提升页头操作区视觉权重。

---

## 交付范围

- ✅ MetricRow：A/B/C 圆圈后增加内联可编辑名称（单行嵌入式）
- ✅ MetricRow：所有组件高度统一
- ✅ CustomMetricPanel：底部名称 + 确定/取消保持单行；"添加事件" Select 样式统一
- ✅ PropertySelector：下拉面板宽度扩大（minWidth: 220），Tab 顺序改为全部→事件属性→用户属性
- ✅ 页头行：高度收紧（`py-3 → py-2`），保存/刷新/下载按钮升为 `size="middle"`
- ✅ 左侧配置区：内边距、section 间距收紧，消除组件挤压
- ✅ 底部查询栏：高度提升，按钮统一 `h-8`
- ❌ 不修改右侧 ResultPanel 的任何内容
- ❌ 不改动图表逻辑、数据流

---

## 验收标准（AC）

- [ ] AC1：MetricRow 的 A/B/C 圆圈后有名称区域，默认值为「事件名 · 聚合方式」，虚线下划线提示可编辑
- [ ] AC2：点击名称区域变为 Input，失焦或回车保存并更新 `metric.name`；未手动编辑时，切换事件/聚合自动同步默认名称
- [ ] AC3：MetricRow 主行组件（事件 Select、聚合 Select）高度与 FilterRow 高度视觉一致
- [ ] AC4：CustomMetricPanel 底部名称 Input + Checkbox + 取消/确定在同一行，不换行
- [ ] AC5：CustomMetricPanel "添加事件" Select 无硬编码 style border，使用 AntD 标准样式
- [ ] AC6：PropertySelector 下拉面板宽度 ≥ 220px，Tab 顺序为：全部 → 事件属性 → 用户属性
- [ ] AC7：页头保存/刷新/下载按钮视觉高度一致，不小于 32px
- [ ] AC8：左侧面板无明显组件挤压，各 section 间距合理

---

## 组件改动说明

### MetricRow（`src/pages/analysis/components/MetricRow.tsx`）

新增本地状态 `isEditingName: boolean`，控制名称区域在「只读展示」和「Input 输入」之间切换。

新增本地状态 `nameManuallyEdited: boolean`，记录用户是否手动修改过名称。切换事件或聚合时，若 `nameManuallyEdited === false`，自动将 `metric.name` 更新为 `${eventName} · ${aggLabel}`。

布局（从左到右）：
```
[GripVertical] [●Label] [名称区域] [事件Select flex-1] [聚合Select w-20] [操作按钮组]
```

名称区域只读态：`<span>` 带 `border-b border-dashed border-[#D9D9D9]`，`text-[11px] text-[#8C8C8C]`，`cursor-pointer`，`min-w-[48px] max-w-[80px]`，文字超出截断。
名称区域编辑态：`<Input size="small" autoFocus />`，失焦（onBlur）或回车（onPressEnter）触发 `onUpdate({ name })` 并退出编辑。

### CustomMetricPanel（`src/pages/analysis/components/CustomMetricPanel.tsx`）

底部行改为单行不换行：
```
flex items-center gap-2 px-3 pb-3 flex-nowrap
```
结构：`[Input w-28 flex-shrink-0]  [Checkbox flex-shrink-0]  [flex-1]  [取消 flex-shrink-0]  [确定 flex-shrink-0]`

"添加事件" Select：移除 `style={{ border, borderRadius }}`，改用 AntD `variant="outlined"`（默认）。

### PropertySelector（`src/components/filter-builder/PropertySelector.tsx`）

`dropdownStyle={{ minWidth: 220 }}` 添加至 Select 组件。

### `src/constant/index.ts`

`PROPERTY_CATEGORIES` 数组顺序改为：
```ts
{ label: '全部', value: 'all' },
{ label: '事件属性', value: 'event' },
{ label: '用户属性', value: 'user' },
```

### AnalysisMetric interface（`src/interface/index.ts`）

无需修改，`name` 字段已存在。

### `src/pages/analysis/index.tsx`（页头）

```diff
- <div className="... px-6 py-3 ...">
+ <div className="... px-6 py-2 ...">

- <Button size="small" icon={<Save ...>} ...>保存</Button>
- <Button size="small" icon={<RefreshCw ...>} ...>刷新</Button>
- <Button size="small" icon={<Download ...>} ...>下载</Button>
+ <Button size="middle" ... className="h-8 ...">保存</Button>
+ <Button size="middle" ... className="h-8 ...">刷新</Button>
+ <Button size="middle" ... className="h-8 ...">下载</Button>
```

### `src/pages/analysis/components/ConfigPanel.tsx`

- 外层 padding: `px-4 pt-5 → px-3 pt-4`
- Section 标题 margin: `mb-3 → mb-2`
- MetricRow 容器间距: `mb-2 → mb-1.5`
- 底部操作栏: `py-3 → py-3.5`，Select + 按钮统一 `h-8` className

---

## 技术约束

- 名称编辑不引入新的全局状态，仅 MetricRow 内部 `useState`
- 名称自动同步逻辑在 `onChange` 回调中处理，不修改 reducer
- 所有尺寸调整只用 Tailwind class，不新增 `style={}`
