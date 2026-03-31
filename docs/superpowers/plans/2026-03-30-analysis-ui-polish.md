# 事件分析页 UI 迭代 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 统一事件分析页左侧配置区组件高度、增加指标可编辑名称、修复自定义指标面板布局、优化属性选择下拉宽度与 Tab 顺序，提升页头按钮视觉权重。

**Architecture:** 纯 UI 层修改，不涉及状态管理结构变更。MetricRow 新增两个本地 `useState`（编辑态 + 手动编辑标记），自动同步名称逻辑内联在 onChange 回调中。其余改动均为 Tailwind class 和 AntD props 调整。

**Tech Stack:** Umi Max + Ant Design v5 + Tailwind CSS + TypeScript + Vitest + @testing-library/react

---

## 文件变更一览

| 文件 | 操作 | 说明 |
|------|------|------|
| `src/constant/index.ts` | 修改 | `PROPERTY_CATEGORIES` 顺序改为 全部→事件属性→用户属性 |
| `src/components/filter-builder/PropertySelector.tsx` | 修改 | 下拉面板 `dropdownStyle={{ minWidth: 220 }}` |
| `src/pages/analysis/components/MetricRow.tsx` | 修改 | 增加内联可编辑名称 + 高度统一 |
| `src/pages/analysis/components/CustomMetricPanel.tsx` | 修改 | 底部单行不换行 + 移除 Select 硬编码 border |
| `src/pages/analysis/components/ConfigPanel.tsx` | 修改 | 间距收紧 + 底部操作栏高度提升 |
| `src/pages/analysis/index.tsx` | 修改 | 页头高度收紧 + 按钮升为 size="middle" |
| `src/components/filter-builder/__tests__/PropertySelector.test.tsx` | 修改 | 更新 Tab 顺序断言 |
| `src/pages/analysis/components/__tests__/MetricRow.test.tsx` | 新建 | 可编辑名称行为测试 |

---

## Task 1: 修改 PROPERTY_CATEGORIES 顺序

**Files:**
- Modify: `src/constant/index.ts:198-202`
- Modify: `src/components/filter-builder/__tests__/PropertySelector.test.tsx`

- [ ] **Step 1: 更新常量顺序**

在 `src/constant/index.ts` 找到 `PROPERTY_CATEGORIES`，修改为：

```typescript
export const PROPERTY_CATEGORIES = [
  { label: '全部', value: 'all' },
  { label: '事件属性', value: 'event' },
  { label: '用户属性', value: 'user' },
] as const;
```

- [ ] **Step 2: 更新 PropertySelector 测试中的 Tab 顺序断言**

打开 `src/components/filter-builder/__tests__/PropertySelector.test.tsx`，找到检查 Tab 标签的测试，将顺序从 `用户属性` 在前改为 `事件属性` 在前。如果测试写的是检查"全部"默认激活，则无需修改，只需确认 Tab 出现顺序。

- [ ] **Step 3: 运行受影响的测试**

```bash
cd "/Users/mac/Claudecode/omni平台" && npx vitest run src/components/filter-builder/__tests__/PropertySelector.test.tsx
```

Expected: PASS（如有顺序断言失败，按 Step 2 修改）

- [ ] **Step 4: Commit**

```bash
cd "/Users/mac/Claudecode/omni平台" && git add src/constant/index.ts src/components/filter-builder/__tests__/PropertySelector.test.tsx && git commit -m "fix(filter): 属性分类 Tab 顺序改为全部→事件属性→用户属性"
```

---

## Task 2: PropertySelector 下拉面板宽度

**Files:**
- Modify: `src/components/filter-builder/PropertySelector.tsx:46-87`

- [ ] **Step 1: 添加 dropdownStyle**

在 `PropertySelector.tsx` 的 `<Select>` 组件上增加 `dropdownStyle` prop（紧跟 `className="w-28"` 下方）：

```typescript
<Select
  size="small"
  value={value || undefined}
  placeholder="选择属性"
  options={options}
  onChange={handleChange}
  loading={loading}
  showSearch
  filterOption={false}
  onSearch={(v) => setSearch(v)}
  onBlur={() => setSearch('')}
  className="w-28"
  dropdownStyle={{ minWidth: 220 }}
  dropdownRender={(menu) => (
```

- [ ] **Step 2: 运行全部 filter-builder 测试**

```bash
cd "/Users/mac/Claudecode/omni平台" && npx vitest run src/components/filter-builder/
```

Expected: All PASS

- [ ] **Step 3: Commit**

```bash
cd "/Users/mac/Claudecode/omni平台" && git add src/components/filter-builder/PropertySelector.tsx && git commit -m "fix(filter): PropertySelector 下拉面板最小宽度 220px"
```

---

## Task 3: MetricRow 可编辑名称（核心功能）

**Files:**
- Create: `src/pages/analysis/components/__tests__/MetricRow.test.tsx`
- Modify: `src/pages/analysis/components/MetricRow.tsx`

### 3a: 先写失败测试

- [ ] **Step 1: 创建测试文件**

创建 `src/pages/analysis/components/__tests__/MetricRow.test.tsx`：

```typescript
import { AGG_OPTIONS } from '@/constant';
import { MOCK_EVENTS } from '@/constant/mock';
import type { AnalysisMetric } from '@/interface';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MetricRow from '../MetricRow';

const mockMetric: AnalysisMetric = {
  id: 'm1',
  label: 'A',
  color: '#1677FF',
  name: '购买商品 · 总次数',
  eventId: MOCK_EVENTS[0].id,
  agg: 'count',
  filters: [],
  showFilter: false,
};

describe('MetricRow 可编辑名称', () => {
  it('默认以 span 展示名称，有虚线下划线样式', () => {
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    const nameSpan = screen.getByText('购买商品 · 总次数');
    expect(nameSpan.tagName).toBe('SPAN');
    expect(nameSpan.className).toContain('border-b');
    expect(nameSpan.className).toContain('border-dashed');
  });

  it('点击名称进入编辑态，渲染 Input', () => {
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    const nameSpan = screen.getByText('购买商品 · 总次数');
    fireEvent.click(nameSpan);
    // 编辑态：Input 出现，span 消失
    expect(screen.queryByText('购买商品 · 总次数')).toBeNull();
    const input = screen.getByRole('textbox');
    expect(input).toBeTruthy();
    expect((input as HTMLInputElement).value).toBe('购买商品 · 总次数');
  });

  it('在 Input 中输入后失焦触发 onUpdate({ name })', () => {
    const onUpdate = vi.fn();
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('购买商品 · 总次数'));
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '我的指标' } });
    fireEvent.blur(input);
    expect(onUpdate).toHaveBeenCalledWith({ name: '我的指标' });
  });

  it('在 Input 中回车触发 onUpdate({ name })', () => {
    const onUpdate = vi.fn();
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('购买商品 · 总次数'));
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '回车保存' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onUpdate).toHaveBeenCalledWith({ name: '回车保存' });
  });
});
```

- [ ] **Step 2: 运行确认测试 RED**

```bash
cd "/Users/mac/Claudecode/omni平台" && npx vitest run src/pages/analysis/components/__tests__/MetricRow.test.tsx
```

Expected: FAIL（MetricRow.test.tsx 文件找不到或组件中没有名称 span）

### 3b: 实现 MetricRow

- [ ] **Step 3: 重写 MetricRow.tsx**

将 `src/pages/analysis/components/MetricRow.tsx` 替换为：

```typescript
import FilterBuilder from '@/components/filter-builder';
import { AGG_OPTIONS } from '@/constant';
import { MOCK_EVENTS } from '@/constant/mock';
import type { AnalysisMetric, FilterCondition } from '@/interface';
import { Button, Input, Select } from 'antd';
import { Copy, Filter, GripVertical, X } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

interface MetricRowProps {
  metric: AnalysisMetric;
  onUpdate: (patch: Partial<AnalysisMetric>) => void;
  onDelete: () => void;
  onCopy: () => void;
}

const eventOptions = MOCK_EVENTS.map((e) => ({ label: e.name, value: e.id }));
const aggOptions = AGG_OPTIONS.map((a) => ({ label: a.label, value: a.value }));

// ── 单个指标行 ─────────────────────────────────────────────────────
const MetricRow: React.FC<MetricRowProps> = ({ metric, onUpdate, onDelete, onCopy }) => {
  const [showFilter, setShowFilter] = useState(metric.showFilter ?? false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editingValue, setEditingValue] = useState(metric.name);
  // 标记用户是否手动修改过名称（手动修改后不再自动同步）
  const [nameManuallyEdited, setNameManuallyEdited] = useState(false);

  const toggleFilter = () => {
    const next = !showFilter;
    setShowFilter(next);
    onUpdate({ showFilter: next });
  };

  const updateFilters = (filters: FilterCondition[]) => onUpdate({ filters });

  const handleEventChange = (v: string) => {
    const event = MOCK_EVENTS.find((e) => e.id === v);
    const aggLabel = AGG_OPTIONS.find((a) => a.value === metric.agg)?.label ?? metric.agg;
    const autoName = `${event?.name ?? v} · ${aggLabel}`;
    const patch: Partial<AnalysisMetric> = { eventId: v };
    if (!nameManuallyEdited) {
      patch.name = autoName;
      setEditingValue(autoName);
    }
    onUpdate(patch);
  };

  const handleAggChange = (v: string) => {
    const eventName = MOCK_EVENTS.find((e) => e.id === metric.eventId)?.name ?? metric.eventId;
    const aggLabel = AGG_OPTIONS.find((a) => a.value === v)?.label ?? v;
    const autoName = `${eventName} · ${aggLabel}`;
    const patch: Partial<AnalysisMetric> = { agg: v };
    if (!nameManuallyEdited) {
      patch.name = autoName;
      setEditingValue(autoName);
    }
    onUpdate(patch);
  };

  const commitName = (val: string) => {
    setIsEditingName(false);
    if (val !== metric.name) {
      setNameManuallyEdited(true);
      onUpdate({ name: val });
    }
  };

  return (
    <div className="mb-1.5 group">
      <div className="flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-[#FAFAFA] transition-colors">
        {/* 拖拽把手 */}
        <GripVertical
          size={13}
          className="text-[#D9D9D9] cursor-grab flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
        />

        {/* 指标标签圆圈 */}
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
          style={{ backgroundColor: metric.color }} /* 运行时动态颜色，Tailwind 无法处理 */
        >
          {metric.label}
        </div>

        {/* 可编辑名称区域 */}
        {isEditingName ? (
          <Input
            size="small"
            autoFocus
            value={editingValue}
            onChange={(e) => setEditingValue(e.target.value)}
            onBlur={() => commitName(editingValue)}
            onPressEnter={() => commitName(editingValue)}
            className="w-20 flex-shrink-0 text-[11px]"
          />
        ) : (
          <span
            className="text-[11px] text-[#8C8C8C] border-b border-dashed border-[#D9D9D9] cursor-pointer min-w-[48px] max-w-[80px] truncate flex-shrink-0"
            onClick={() => {
              setEditingValue(metric.name);
              setIsEditingName(true);
            }}
            title={metric.name}
          >
            {metric.name}
          </span>
        )}

        {/* 事件选择 */}
        <Select
          size="small"
          value={metric.eventId || undefined}
          placeholder="选择事件"
          options={eventOptions}
          onChange={handleEventChange}
          className="flex-1 min-w-0 text-xs"
        />

        {/* 聚合方式 */}
        <Select
          size="small"
          value={metric.agg}
          options={aggOptions}
          onChange={handleAggChange}
          className="w-20 flex-shrink-0"
        />

        {/* 操作按钮（hover 显示） */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <Button
            type="text"
            size="small"
            onClick={toggleFilter}
            icon={<Filter size={11} />}
            className={`w-6 h-6 p-0 ${showFilter ? 'text-[#1677FF]' : 'text-[#BFBFBF]'}`}
          />
          <Button
            type="text"
            size="small"
            onClick={onCopy}
            icon={<Copy size={11} />}
            className="w-6 h-6 p-0 text-[#BFBFBF]"
          />
          <Button
            type="text"
            size="small"
            danger
            onClick={onDelete}
            icon={<X size={11} />}
            className="w-6 h-6 p-0"
          />
        </div>
      </div>

      {/* 筛选区（展开） */}
      {showFilter && (
        <div className="ml-8 px-2 pt-2 pb-2 border-l-2 border-[#E6F4FF]">
          <FilterBuilder filters={metric.filters ?? []} onChange={updateFilters} />
        </div>
      )}
    </div>
  );
};

export default MetricRow;
```

- [ ] **Step 4: 运行测试确认 GREEN**

```bash
cd "/Users/mac/Claudecode/omni平台" && npx vitest run src/pages/analysis/components/__tests__/MetricRow.test.tsx
```

Expected: 4 tests PASS

- [ ] **Step 5: Commit**

```bash
cd "/Users/mac/Claudecode/omni平台" && git add src/pages/analysis/components/__tests__/MetricRow.test.tsx src/pages/analysis/components/MetricRow.tsx && git commit -m "feat(analysis): MetricRow 增加内联可编辑指标名称"
```

---

## Task 4: CustomMetricPanel 底部单行 + Select 样式

**Files:**
- Modify: `src/pages/analysis/components/CustomMetricPanel.tsx:133-156`

- [ ] **Step 1: 修改底部行 — 单行不换行**

找到 `CustomMetricPanel.tsx` 第 133 行附近的底部 div，替换为：

```typescript
{/* 底部：名称 + 保存选项 + 操作按钮，单行不换行 */}
<div className="flex items-center gap-2 px-3 pb-3 flex-nowrap">
  <Input
    size="small"
    value={metricName}
    onChange={(e) => setMetricName(e.target.value)}
    className="w-28 flex-shrink-0"
  />
  <Checkbox
    checked={saveToLibrary}
    onChange={(e) => setSaveToLibrary(e.target.checked)}
    className="text-xs whitespace-nowrap flex-shrink-0"
  >
    保存到指标管理
  </Checkbox>
  <div className="flex-1" />
  <Button size="small" onClick={onCancel} className="flex-shrink-0">
    取 消
  </Button>
  <Button
    type="primary"
    size="small"
    onClick={() => onConfirm(metricName, tokens)}
    className="flex-shrink-0"
  >
    确 定
  </Button>
</div>
```

- [ ] **Step 2: 修改 "添加事件" Select — 移除硬编码 style border**

找到工具栏区域（约第 92 行）的 "添加事件" Select，移除 `style={{ border, borderRadius }}` 属性，改为标准 outlined 样式：

```typescript
<Select
  size="small"
  placeholder="+ 添加事件"
  options={eventOptions}
  value={undefined}
  onSelect={(v: string) => {
    const event = MOCK_EVENTS.find((e) => e.id === v);
    addToken({ type: 'event', display: event?.name ?? v, value: v });
  }}
  className="w-28"
/>
```

（删除原来的 `style={{ border: '1px solid #D9D9D9', borderRadius: 4 }}` 及其注释）

- [ ] **Step 3: 运行 lint 确认无报错**

```bash
cd "/Users/mac/Claudecode/omni平台" && npm run lint
```

Expected: `Checked N files. No fixes applied.`

- [ ] **Step 4: Commit**

```bash
cd "/Users/mac/Claudecode/omni平台" && git add src/pages/analysis/components/CustomMetricPanel.tsx && git commit -m "fix(analysis): CustomMetricPanel 底部单行布局，移除 Select 硬编码 border"
```

---

## Task 5: ConfigPanel 间距收紧 + 底部操作栏高度

**Files:**
- Modify: `src/pages/analysis/components/ConfigPanel.tsx`

- [ ] **Step 1: 收紧 SectionLabel margin**

找到 `SectionLabel` 组件（约第 21 行），将 `mb-3` 改为 `mb-2`：

```typescript
const SectionLabel: React.FC<{ title: string }> = ({ title }) => (
  <p className="text-xs font-medium text-[#8C8C8C] mb-2">{title}</p>
);
```

- [ ] **Step 2: 收紧外层 padding**

找到 `<div className="flex-1 overflow-y-auto px-4 pt-5">` (约第 77 行)，改为：

```typescript
<div className="flex-1 overflow-y-auto px-3 pt-4">
```

- [ ] **Step 3: 底部操作栏高度提升 + 按钮统一 h-8**

找到底部操作栏 div（约第 179 行），将 `py-3` 改为 `py-3.5`，并将三个组件加上 `className="h-8 ..."` 保证高度统一：

```typescript
{/* 底部操作栏 */}
<div className="flex items-center gap-2 px-3 py-3.5 border-t border-[#E8E8E8] bg-[#FAFAFA] flex-shrink-0">
  <Select
    size="small"
    value={calcMode}
    options={CALC_OPTIONS}
    onChange={setCalcMode}
    className="w-24 flex-shrink-0 h-8"
  />
  <Button
    size="small"
    icon={<RotateCcw size={11} />}
    onClick={onReset}
    className="flex-shrink-0 h-8"
  >
    重置
  </Button>
  <Button
    type="primary"
    size="small"
    loading={isLoading}
    onClick={onQuery}
    icon={!isLoading && <Search size={12} />}
    className="flex-1 h-8"
  >
    查询
  </Button>
</div>
```

- [ ] **Step 4: Commit**

```bash
cd "/Users/mac/Claudecode/omni平台" && git add src/pages/analysis/components/ConfigPanel.tsx && git commit -m "fix(analysis): ConfigPanel 间距收紧，底部操作栏高度提升"
```

---

## Task 6: 页头高度收紧 + 按钮升为 size="middle"

**Files:**
- Modify: `src/pages/analysis/index.tsx:172-192`

- [ ] **Step 1: 修改页头 padding 和按钮 size**

找到 `src/pages/analysis/index.tsx` 约第 172 行的页头 div，将 `py-3` 改为 `py-2`，三个按钮从 `size="small"` 改为 `size="middle"`，并统一加 `className="h-8"`：

```typescript
{/* 页头 */}
<div className="flex items-center justify-between px-6 py-2 bg-white border-b border-[#E8E8E8] shadow-sm flex-shrink-0 z-20">
  <h1 className="text-base font-semibold text-[#262626]">事件分析</h1>
  <div className="flex items-center gap-2">
    <span className="text-xs text-[#BFBFBF]">数据更新于 10 分钟前</span>
    <Button
      type="primary"
      size="middle"
      icon={<Save size={13} />}
      disabled={!state.data.length}
      className="h-8 px-3"
    >
      保存
    </Button>
    <Button size="middle" icon={<RefreshCw size={13} />} onClick={handleQuery} className="h-8">
      刷新
    </Button>
    <Button size="middle" icon={<Download size={13} />} disabled={!state.data.length} className="h-8">
      下载
    </Button>
  </div>
</div>
```

- [ ] **Step 2: 运行全量测试**

```bash
cd "/Users/mac/Claudecode/omni平台" && npx vitest run
```

Expected: All PASS（重点：MetricRow 4 tests + filter-builder tests + domain tests）

- [ ] **Step 3: 运行 lint**

```bash
cd "/Users/mac/Claudecode/omni平台" && npm run lint
```

Expected: `No fixes applied.`

- [ ] **Step 4: Commit**

```bash
cd "/Users/mac/Claudecode/omni平台" && git add src/pages/analysis/index.tsx && git commit -m "fix(analysis): 页头高度收紧，保存/刷新/下载按钮升为 size=middle"
```

---

## Self-Review Checklist

**Spec coverage:**
- AC1 ✅ Task 3 — 名称 span + 虚线 border-b border-dashed
- AC2 ✅ Task 3 — `isEditingName` / `commitName` / `nameManuallyEdited`
- AC3 ✅ Task 3 — `py-1` 统一行高，与 FilterRow 一致
- AC4 ✅ Task 4 — `flex-nowrap` + `flex-shrink-0`
- AC5 ✅ Task 4 — 删除 `style={{ border, borderRadius }}`
- AC6 ✅ Task 1 + 2 — 常量顺序 + `dropdownStyle={{ minWidth: 220 }}`
- AC7 ✅ Task 6 — `size="middle"` + `className="h-8"`（32px）
- AC8 ✅ Task 5 — `px-3 pt-4`、`mb-2`

**Placeholder scan:** 无 TBD/TODO ✅

**Type consistency:**
- `onUpdate(patch: Partial<AnalysisMetric>)` — Task 3 中的 `patch.name`、`patch.eventId`、`patch.agg` 均为 `AnalysisMetric` 已有字段 ✅
- `commitName(val: string)` 内部调用 `onUpdate({ name: val })` ✅
- `handleEventChange` / `handleAggChange` 返回 `Partial<AnalysisMetric>` ✅
