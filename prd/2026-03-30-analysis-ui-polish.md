---
date: 2026-03-30
status: implemented
---

## 需求背景

事件分析页左侧配置区组件尺寸不统一、部分区域存在挤压，指标行缺少可编辑名称入口，自定义指标面板底部布局可能换行，整体视觉密度偏高。

## 目标

统一左侧配置区组件高度，增加指标可编辑名称功能，优化自定义指标面板布局，提升页头操作区视觉权重。

## 交付范围

- ✅ 包含：
  - MetricRow：A/B/C 圆圈后增加内联可编辑名称（单行嵌入式，方案 B）
  - MetricRow：所有组件高度统一
  - CustomMetricPanel：底部名称 + 确定/取消保持单行；"添加事件" Select 样式统一
  - PropertySelector：下拉面板宽度扩大（minWidth: 220），Tab 顺序改为全部→事件属性→用户属性
  - 页头行：高度收紧（py-3→py-2），保存/刷新/下载按钮升为 size="middle"
  - 左侧配置区：内边距、section 间距收紧，消除组件挤压
  - 底部查询栏：高度提升，按钮统一 h-8
- ❌ 不包含：
  - 右侧 ResultPanel 任何改动
  - 图表逻辑、数据流变更

## 验收标准（AC）

- [ ] AC1：MetricRow 的 A/B/C 圆圈后有名称区域，默认值为「事件名 · 聚合方式」，虚线下划线提示可编辑
- [ ] AC2：点击名称区域变为 Input，失焦或回车保存并更新 metric.name；未手动编辑时，切换事件/聚合自动同步默认名称
- [ ] AC3：MetricRow 主行组件高度与 FilterRow 高度视觉一致
- [ ] AC4：CustomMetricPanel 底部名称 Input + Checkbox + 取消/确定在同一行，不换行
- [ ] AC5：CustomMetricPanel "添加事件" Select 无硬编码 style border
- [ ] AC6：PropertySelector 下拉面板宽度 ≥ 220px，Tab 顺序为：全部 → 事件属性 → 用户属性
- [ ] AC7：页头保存/刷新/下载按钮高度不小于 32px
- [ ] AC8：左侧面板无明显组件挤压，各 section 间距合理

## 组件接口（供前端对接）

```typescript
// MetricRow — 新增本地状态（不影响 Props 接口）
// AnalysisMetric.name 字段已存在，无需修改 interface

// 名称自动同步规则（MetricRow 内部）：
// nameManuallyEdited === false 时，onUpdate({ name: `${eventName} · ${aggLabel}` })

// PropertySelector — 无 Props 变更，只改 dropdownStyle 和 PROPERTY_CATEGORIES 顺序

// PROPERTY_CATEGORIES 新顺序（src/constant/index.ts）：
// { label: '全部', value: 'all' }
// { label: '事件属性', value: 'event' }
// { label: '用户属性', value: 'user' }
```
