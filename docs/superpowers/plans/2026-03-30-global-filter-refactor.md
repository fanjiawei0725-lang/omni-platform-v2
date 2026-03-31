# 全局筛选重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 重构全局筛选，使其支持 API 动态属性加载、四类型感知输入、多值 IN 操作符、查询前校验，并将单文件 FilterBuilder 拆分为可独立测试的子组件。

**Architecture:** FilterBuilder 拆为 PropertySelector / ValueInput / FilterRow 三个子组件，index.tsx 作容器。操作符配置独立到 operators.ts；纯业务逻辑（validateFilters / buildFilterParams）放 domain/analysis.ts；属性 mock 数据放 constant/mock.ts；属性接口调用放 services/index.ts。Analysis 页面在初始化时加载属性列表，点击查询时先调 validateFilters 再执行查询。

**Tech Stack:** React 18, TypeScript strict, Ant Design v5 (Select / DatePicker / Switch / Input / Tag), Vitest + @testing-library/react, lucide-react

---

## File Map

### New Files
| Path | Responsibility |
|------|---------------|
| `vitest.config.ts` | Vitest 配置（jsdom + @/ alias） |
| `src/test-setup.ts` | @testing-library/jest-dom matchers |
| `src/components/filter-builder/operators.ts` | 各类型操作符列表 + 标签映射 |
| `src/components/filter-builder/ValueInput.tsx` | 类型感知值输入组件 |
| `src/components/filter-builder/PropertySelector.tsx` | 属性选择下拉组件 |
| `src/components/filter-builder/FilterRow.tsx` | 单条筛选行组件 |
| `src/components/filter-builder/__tests__/operators.test.ts` | operators 单元测试 |
| `src/components/filter-builder/__tests__/ValueInput.test.tsx` | ValueInput 渲染测试 |
| `src/domain/__tests__/analysis-filter.test.ts` | validateFilters / buildFilterParams 测试 |

### Modified Files
| Path | Change |
|------|--------|
| `src/interface/index.ts` | 增强 FilterCondition（propertyType + 多值 value）；新增 FilterProperty |
| `src/constant/index.ts` | 新增 OPERATORS_BY_TYPE / OPERATOR_LABELS / MULTI_VALUE_OPERATORS；更新 PROPERTY_CATEGORIES |
| `src/constant/mock.ts` | 新增 MOCK_FILTER_PROPERTIES |
| `src/domain/analysis.ts` | 更新 createDefaultFilter；新增 validateFilters / buildFilterParams |
| `src/services/index.ts` | 新增 getFilterProperties() |
| `src/components/filter-builder/index.tsx` | 重构为容器，委托子组件渲染 |
| `src/pages/analysis/index.tsx` | 加载属性列表；查询前 validateFilters；移除全局 filterLogic 状态 |

---

## Task 1: 安装测试依赖并配置 Vitest

**Files:**
- Create: `vitest.config.ts`
- Create: `src/test-setup.ts`
- Modify: `package.json`

- [ ] **Step 1: 安装测试依赖**

```bash
cd /path/to/omni平台
npm install --save-dev vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @types/jest
```

Expected: 安装成功，package.json devDependencies 出现 vitest 等条目。

- [ ] **Step 2: 创建 vitest.config.ts**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

- [ ] **Step 3: 创建 src/test-setup.ts**

```typescript
// src/test-setup.ts
import '@testing-library/jest-dom';
```

- [ ] **Step 4: 在 package.json scripts 中添加 test 命令**

在 `"scripts"` 对象中添加：
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: 验证 Vitest 可运行**

```bash
npm test -- --reporter=verbose 2>&1 | head -10
```

Expected: 输出类似 `No test files found` 或 `✓ 0 tests passed`，不报配置错误。

- [ ] **Step 6: Commit**

```bash
git add vitest.config.ts src/test-setup.ts package.json package-lock.json
git commit -m "chore: add vitest test setup"
```

---

## Task 2: 更新类型定义

**Files:**
- Modify: `src/interface/index.ts`

- [ ] **Step 1: 替换 FilterCondition 并新增 FilterProperty**

将 `src/interface/index.ts` 中 `FilterCondition`（第 49-55 行）替换为：

```typescript
export interface FilterProperty {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  category: 'user' | 'event';
}

export interface FilterCondition {
  id: string;
  property: string;
  propertyType: 'string' | 'number' | 'date' | 'boolean';
  operator: string;
  value?: string | string[] | number | boolean;
  logic?: 'and' | 'or';
}
```

- [ ] **Step 2: 确认 TypeScript 编译无报错**

```bash
npx tsc --noEmit 2>&1 | head -30
```

Expected: 可能出现 `value` 类型不匹配的错误（旧代码期望 `string`），记录这些文件位置，后续任务逐一修复。暂时不需要全 0 错误。

- [ ] **Step 3: Commit**

```bash
git add src/interface/index.ts
git commit -m "feat(types): enhance FilterCondition and add FilterProperty interface"
```

---

## Task 3: 更新常量和 Mock 数据

**Files:**
- Modify: `src/constant/index.ts`
- Modify: `src/constant/mock.ts`

- [ ] **Step 1: 在 src/constant/index.ts 中新增操作符相关常量**

在 `NO_VALUE_OPERATORS` 定义（第 156 行）之后添加：

```typescript
// 按属性类型分类的操作符
export const OPERATORS_BY_TYPE = {
  string:  ['eq', 'neq', 'contains', 'not_contains', 'in', 'not_in', 'is_null', 'not_null'],
  number:  ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'is_null', 'not_null'],
  date:    ['before', 'after', 'between', 'is_null', 'not_null'],
  boolean: ['eq'],
} as const;

// 操作符中文标签
export const OPERATOR_LABELS: Record<string, string> = {
  eq: '等于',
  neq: '不等于',
  contains: '包含',
  not_contains: '不包含',
  in: '属于',
  not_in: '不属于',
  gt: '大于',
  gte: '大于等于',
  lt: '小于',
  lte: '小于等于',
  before: '早于',
  after: '晚于',
  between: '介于',
  is_null: '为空',
  not_null: '不为空',
};

// 多值操作符（使用 Tag 输入）
export const MULTI_VALUE_OPERATORS = ['in', 'not_in'] as const;
```

- [ ] **Step 2: 更新 PROPERTY_CATEGORIES，移除 tag / segment（全局筛选只有 user / event）**

将现有 `PROPERTY_CATEGORIES` 替换为：

```typescript
export const PROPERTY_CATEGORIES = [
  { label: '全部', value: 'all' },
  { label: '用户属性', value: 'user' },
  { label: '事件属性', value: 'event' },
] as const;
```

- [ ] **Step 3: 在 src/constant/mock.ts 末尾新增 MOCK_FILTER_PROPERTIES**

```typescript
import type { FilterProperty } from '@/interface';

export const MOCK_FILTER_PROPERTIES: FilterProperty[] = [
  { key: 'device_id',    label: '设备ID',       type: 'string',  category: 'user' },
  { key: 'country',      label: '国家',          type: 'string',  category: 'user' },
  { key: 'install_time', label: 'install_time', type: 'date',    category: 'user' },
  { key: 'install_ver',  label: 'install_ver',  type: 'string',  category: 'user' },
  { key: 'is_test_user', label: '是否测试用户', type: 'boolean', category: 'user' },
  { key: 'afid',         label: 'afid',          type: 'string',  category: 'event' },
  { key: 'platform',     label: '平台',          type: 'string',  category: 'event' },
  { key: 'ltv',          label: 'LTV金额',       type: 'number',  category: 'user' },
];
```

- [ ] **Step 4: Commit**

```bash
git add src/constant/index.ts src/constant/mock.ts
git commit -m "feat(constants): add OPERATORS_BY_TYPE, OPERATOR_LABELS, MOCK_FILTER_PROPERTIES"
```

---

## Task 4: 更新 Domain 层 — validateFilters / buildFilterParams

**Files:**
- Modify: `src/domain/analysis.ts`
- Create: `src/domain/__tests__/analysis-filter.test.ts`

- [ ] **Step 1: 先写失败的测试**

创建 `src/domain/__tests__/analysis-filter.test.ts`：

```typescript
import { describe, it, expect } from 'vitest';
import { validateFilters, buildFilterParams, createDefaultFilter } from '@/domain/analysis';
import type { FilterCondition } from '@/interface';

const makeFilter = (overrides: Partial<FilterCondition> = {}): FilterCondition => ({
  id: 'f1',
  property: 'device_id',
  propertyType: 'string',
  operator: 'eq',
  value: 'iPhone',
  logic: 'and',
  ...overrides,
});

describe('validateFilters', () => {
  it('returns null when all filters are complete', () => {
    const filters = [makeFilter()];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns filter id when value is empty string', () => {
    const filters = [makeFilter({ value: '' })];
    expect(validateFilters(filters)).toBe('f1');
  });

  it('returns filter id when value is undefined', () => {
    const filters = [makeFilter({ value: undefined })];
    expect(validateFilters(filters)).toBe('f1');
  });

  it('returns null for is_null operator even with no value', () => {
    const filters = [makeFilter({ operator: 'is_null', value: undefined })];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns null for not_null operator even with no value', () => {
    const filters = [makeFilter({ operator: 'not_null', value: '' })];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns filter id when property is empty', () => {
    const filters = [makeFilter({ property: '' })];
    expect(validateFilters(filters)).toBe('f1');
  });

  it('returns null for in operator with non-empty array', () => {
    const filters = [makeFilter({ operator: 'in', value: ['CN', 'US'] })];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns filter id for in operator with empty array', () => {
    const filters = [makeFilter({ operator: 'in', value: [] })];
    expect(validateFilters(filters)).toBe('f1');
  });
});

describe('buildFilterParams', () => {
  it('serializes single filter correctly', () => {
    const filters = [makeFilter()];
    const result = buildFilterParams(filters);
    expect(result).toEqual({
      conditions: [{ field: 'device_id', op: 'eq', value: 'iPhone', logic: 'and' }],
    });
  });

  it('defaults logic to and when not set', () => {
    const filters = [makeFilter({ logic: undefined })];
    const result = buildFilterParams(filters);
    expect(result.conditions[0].logic).toBe('and');
  });

  it('handles multiple filters with OR logic', () => {
    const filters = [
      makeFilter({ id: 'f1', logic: 'and' }),
      makeFilter({ id: 'f2', property: 'country', value: 'CN', logic: 'or' }),
    ];
    const result = buildFilterParams(filters);
    expect(result.conditions[1].logic).toBe('or');
  });
});

describe('createDefaultFilter', () => {
  it('returns a filter with propertyType string by default', () => {
    const f = createDefaultFilter();
    expect(f.propertyType).toBe('string');
    expect(f.property).toBe('');
    expect(f.operator).toBe('eq');
    expect(f.logic).toBe('and');
  });
});
```

- [ ] **Step 2: 运行测试，确认全部失败**

```bash
npm test -- src/domain/__tests__/analysis-filter.test.ts --reporter=verbose
```

Expected: `validateFilters is not a function` 之类的错误，全部 FAIL。

- [ ] **Step 3: 实现 validateFilters、buildFilterParams，更新 createDefaultFilter**

在 `src/domain/analysis.ts` 中：

a) 更新 `createDefaultFilter`（第 27-33 行）：

```typescript
export const createDefaultFilter = (): FilterCondition => ({
  id: `filter_${Date.now()}`,
  property: '',
  propertyType: 'string',
  operator: 'eq',
  value: '',
  logic: 'and',
});
```

b) 在文件末尾追加：

```typescript
// ── 校验筛选条件是否完整 ──────────────────────────────────────────────
// 返回第一个不完整条件的 id；全部完整返回 null
export const validateFilters = (filters: FilterCondition[]): string | null => {
  const NO_VALUE_OPS = ['is_null', 'not_null'];
  for (const f of filters) {
    if (!f.property) return f.id;
    if (NO_VALUE_OPS.includes(f.operator)) continue;
    if (Array.isArray(f.value)) {
      if (f.value.length === 0) return f.id;
    } else if (f.value === '' || f.value === undefined || f.value === null) {
      return f.id;
    }
  }
  return null;
};

// ── 序列化为查询参数 ──────────────────────────────────────────────────
export const buildFilterParams = (filters: FilterCondition[]) => ({
  conditions: filters.map((f) => ({
    field: f.property,
    op: f.operator,
    value: f.value,
    logic: f.logic ?? 'and',
  })),
});
```

- [ ] **Step 4: 运行测试，确认全部通过**

```bash
npm test -- src/domain/__tests__/analysis-filter.test.ts --reporter=verbose
```

Expected: 全部绿色 PASS。

- [ ] **Step 5: Commit**

```bash
git add src/domain/analysis.ts src/domain/__tests__/analysis-filter.test.ts
git commit -m "feat(domain): add validateFilters and buildFilterParams with TDD"
```

---

## Task 5: 新增 getFilterProperties Service

**Files:**
- Modify: `src/services/index.ts`

- [ ] **Step 1: 在 src/services/index.ts 末尾追加 getFilterProperties**

```typescript
import { MOCK_FILTER_PROPERTIES } from '@/constant/mock';
import type { FilterProperty } from '@/interface';

// 获取可用筛选属性列表（Mock 实现，后续替换为真实 URL）
export const getFilterProperties = (): Promise<FilterProperty[]> =>
  Promise.resolve(MOCK_FILTER_PROPERTIES);
```

- [ ] **Step 2: 确认编译无报错**

```bash
npx tsc --noEmit 2>&1 | grep 'services'
```

Expected: 无 services 相关报错。

- [ ] **Step 3: Commit**

```bash
git add src/services/index.ts
git commit -m "feat(services): add getFilterProperties mock implementation"
```

---

## Task 6: 创建 operators.ts

**Files:**
- Create: `src/components/filter-builder/operators.ts`
- Create: `src/components/filter-builder/__tests__/operators.test.ts`

- [ ] **Step 1: 先写失败的测试**

创建 `src/components/filter-builder/__tests__/operators.test.ts`：

```typescript
import { describe, it, expect } from 'vitest';
import {
  getOperatorsForType,
  getOperatorLabel,
  isNoValueOperator,
  isMultiValueOperator,
} from '@/components/filter-builder/operators';

describe('getOperatorsForType', () => {
  it('returns string operators including in/not_in', () => {
    const ops = getOperatorsForType('string');
    expect(ops).toContain('in');
    expect(ops).toContain('not_in');
    expect(ops).toContain('eq');
  });

  it('returns number operators with gt/lt but no contains', () => {
    const ops = getOperatorsForType('number');
    expect(ops).toContain('gt');
    expect(ops).not.toContain('contains');
  });

  it('returns date operators with before/after/between', () => {
    const ops = getOperatorsForType('date');
    expect(ops).toContain('before');
    expect(ops).toContain('after');
    expect(ops).toContain('between');
  });

  it('returns only eq for boolean', () => {
    const ops = getOperatorsForType('boolean');
    expect(ops).toEqual(['eq']);
  });
});

describe('getOperatorLabel', () => {
  it('returns Chinese label for known operator', () => {
    expect(getOperatorLabel('eq')).toBe('等于');
    expect(getOperatorLabel('in')).toBe('属于');
    expect(getOperatorLabel('between')).toBe('介于');
  });

  it('returns the key itself for unknown operator', () => {
    expect(getOperatorLabel('unknown_op')).toBe('unknown_op');
  });
});

describe('isNoValueOperator', () => {
  it('returns true for is_null and not_null', () => {
    expect(isNoValueOperator('is_null')).toBe(true);
    expect(isNoValueOperator('not_null')).toBe(true);
  });

  it('returns false for eq', () => {
    expect(isNoValueOperator('eq')).toBe(false);
  });
});

describe('isMultiValueOperator', () => {
  it('returns true for in and not_in', () => {
    expect(isMultiValueOperator('in')).toBe(true);
    expect(isMultiValueOperator('not_in')).toBe(true);
  });

  it('returns false for contains', () => {
    expect(isMultiValueOperator('contains')).toBe(false);
  });
});
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npm test -- src/components/filter-builder/__tests__/operators.test.ts --reporter=verbose
```

Expected: `Cannot find module '@/components/filter-builder/operators'`，全部 FAIL。

- [ ] **Step 3: 创建 src/components/filter-builder/operators.ts**

```typescript
import { OPERATORS_BY_TYPE, OPERATOR_LABELS } from '@/constant';

type PropertyType = 'string' | 'number' | 'date' | 'boolean';

// 获取指定属性类型对应的操作符列表
export const getOperatorsForType = (type: PropertyType): string[] =>
  [...OPERATORS_BY_TYPE[type]];

// 获取操作符的中文标签
export const getOperatorLabel = (op: string): string =>
  OPERATOR_LABELS[op] ?? op;

// 是否为无需值输入的操作符
export const isNoValueOperator = (op: string): boolean =>
  op === 'is_null' || op === 'not_null';

// 是否为多值操作符（Tag 输入）
export const isMultiValueOperator = (op: string): boolean =>
  op === 'in' || op === 'not_in';

// 获取指定类型的默认操作符
export const getDefaultOperatorForType = (type: PropertyType): string =>
  OPERATORS_BY_TYPE[type][0];
```

- [ ] **Step 4: 运行测试，确认全部通过**

```bash
npm test -- src/components/filter-builder/__tests__/operators.test.ts --reporter=verbose
```

Expected: 全部绿色 PASS。

- [ ] **Step 5: Commit**

```bash
git add src/components/filter-builder/operators.ts src/components/filter-builder/__tests__/operators.test.ts
git commit -m "feat(filter-builder): add operators.ts with type-aware operator config"
```

---

## Task 7: 创建 ValueInput 组件

**Files:**
- Create: `src/components/filter-builder/ValueInput.tsx`
- Create: `src/components/filter-builder/__tests__/ValueInput.test.tsx`

- [ ] **Step 1: 先写失败的测试**

创建 `src/components/filter-builder/__tests__/ValueInput.test.tsx`：

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ValueInput from '@/components/filter-builder/ValueInput';

describe('ValueInput', () => {
  it('renders text input for string type with eq operator', () => {
    render(
      <ValueInput
        propertyType="string"
        operator="eq"
        value=""
        onChange={vi.fn()}
      />
    );
    expect(screen.getByPlaceholderText('输入值')).toBeInTheDocument();
  });

  it('renders nothing for is_null operator', () => {
    const { container } = render(
      <ValueInput
        propertyType="string"
        operator="is_null"
        value={undefined}
        onChange={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders nothing for not_null operator', () => {
    const { container } = render(
      <ValueInput
        propertyType="string"
        operator="not_null"
        value={undefined}
        onChange={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('calls onChange with new string value', () => {
    const onChange = vi.fn();
    render(
      <ValueInput
        propertyType="string"
        operator="eq"
        value=""
        onChange={onChange}
      />
    );
    fireEvent.change(screen.getByPlaceholderText('输入值'), {
      target: { value: 'iPhone' },
    });
    expect(onChange).toHaveBeenCalledWith('iPhone');
  });

  it('renders number input for number type', () => {
    render(
      <ValueInput
        propertyType="number"
        operator="gt"
        value={100}
        onChange={vi.fn()}
      />
    );
    const input = screen.getByRole('spinbutton');
    expect(input).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 运行测试，确认失败**

```bash
npm test -- src/components/filter-builder/__tests__/ValueInput.test.tsx --reporter=verbose
```

Expected: `Cannot find module '@/components/filter-builder/ValueInput'`。

- [ ] **Step 3: 创建 src/components/filter-builder/ValueInput.tsx**

```typescript
import React from 'react';
import { Input, Switch, DatePicker } from 'antd';
import dayjs from 'dayjs';
import { isNoValueOperator, isMultiValueOperator } from './operators';

interface ValueInputProps {
  propertyType: 'string' | 'number' | 'date' | 'boolean';
  operator: string;
  value: string | string[] | number | boolean | undefined;
  onChange: (value: string | string[] | number | boolean | undefined) => void;
  hasError?: boolean;
}

const ValueInput: React.FC<ValueInputProps> = ({
  propertyType,
  operator,
  value,
  onChange,
  hasError = false,
}) => {
  // 无需值输入的操作符
  if (isNoValueOperator(operator)) return null;

  // 多值 Tag 输入（string 类型 + in/not_in 操作符）
  if (propertyType === 'string' && isMultiValueOperator(operator)) {
    const tags = Array.isArray(value) ? (value as string[]) : [];
    const [inputVal, setInputVal] = React.useState('');

    const addTag = (tag: string) => {
      const trimmed = tag.trim();
      if (trimmed && !tags.includes(trimmed)) {
        onChange([...tags, trimmed]);
      }
      setInputVal('');
    };

    const removeTag = (tag: string) => {
      onChange(tags.filter((t) => t !== tag));
    };

    return (
      <div
        className={`flex flex-wrap items-center gap-1 min-w-0 flex-1 border rounded px-1.5 py-0.5 bg-white ${
          hasError ? 'border-red-400' : 'border-[#d9d9d9]'
        }`}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-0.5 bg-[#f0f0f0] rounded px-1.5 py-0.5 text-xs"
          >
            {tag}
            {/* biome-ignore lint/a11y/useButtonType: inline remove */}
            <button
              onClick={() => removeTag(tag)}
              className="text-[#999] hover:text-[#333] ml-0.5 leading-none"
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag(inputVal);
            }
          }}
          onBlur={() => { if (inputVal) addTag(inputVal); }}
          placeholder={tags.length === 0 ? '输入后回车添加' : '+'}
          className="outline-none text-xs min-w-[60px] flex-1 bg-transparent"
        />
      </div>
    );
  }

  // 布尔类型：Switch
  if (propertyType === 'boolean') {
    return (
      <div className="flex items-center gap-1.5">
        <Switch
          size="small"
          checked={value === true}
          onChange={(checked) => onChange(checked)}
        />
        <span className="text-xs text-[#595959]">{value === true ? '是' : '否'}</span>
      </div>
    );
  }

  // 日期类型：DatePicker（between 用 RangePicker）
  if (propertyType === 'date') {
    if (operator === 'between') {
      const rangeVal = Array.isArray(value) ? (value as string[]) : [];
      return (
        <DatePicker.RangePicker
          size="small"
          value={
            rangeVal.length === 2
              ? [dayjs(rangeVal[0]), dayjs(rangeVal[1])]
              : undefined
          }
          onChange={(dates) => {
            if (dates && dates[0] && dates[1]) {
              onChange([dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]);
            } else {
              onChange(undefined);
            }
          }}
          status={hasError ? 'error' : undefined}
          className="flex-1"
        />
      );
    }
    return (
      <DatePicker
        size="small"
        value={value ? dayjs(value as string) : undefined}
        onChange={(date) => onChange(date ? date.format('YYYY-MM-DD') : undefined)}
        status={hasError ? 'error' : undefined}
        className="flex-1"
      />
    );
  }

  // 数字类型：number input
  if (propertyType === 'number') {
    return (
      <input
        type="number"
        role="spinbutton"
        value={value !== undefined ? String(value) : ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        placeholder="输入数字"
        className={`w-24 text-xs border rounded px-2 py-0.5 outline-none focus:border-[#1677ff] ${
          hasError ? 'border-red-400 bg-red-50' : 'border-[#d9d9d9]'
        }`}
      />
    );
  }

  // 默认：string 普通文本输入
  return (
    <Input
      size="small"
      value={typeof value === 'string' ? value : ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder="输入值"
      status={hasError ? 'error' : undefined}
      className="flex-1 min-w-0"
    />
  );
};

export default ValueInput;
```

- [ ] **Step 4: 运行测试，确认通过**

```bash
npm test -- src/components/filter-builder/__tests__/ValueInput.test.tsx --reporter=verbose
```

Expected: 全部绿色 PASS。

- [ ] **Step 5: Commit**

```bash
git add src/components/filter-builder/ValueInput.tsx src/components/filter-builder/__tests__/ValueInput.test.tsx
git commit -m "feat(filter-builder): add ValueInput with type-aware rendering"
```

---

## Task 8: 创建 PropertySelector 组件

**Files:**
- Create: `src/components/filter-builder/PropertySelector.tsx`

- [ ] **Step 1: 创建 src/components/filter-builder/PropertySelector.tsx**

```typescript
import React, { useState } from 'react';
import { Select } from 'antd';
import { PROPERTY_CATEGORIES } from '@/constant';
import type { FilterProperty } from '@/interface';

interface PropertySelectorProps {
  value: string | undefined;
  properties: FilterProperty[];
  loading?: boolean;
  onChange: (key: string, property: FilterProperty) => void;
}

// 分类 Tab（含"全部"）
const CATEGORY_TABS = PROPERTY_CATEGORIES.map((c) => ({ label: c.label, value: c.value }));

const PropertySelector: React.FC<PropertySelectorProps> = ({
  value,
  properties,
  loading = false,
  onChange,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered = properties.filter(
    (p) => activeCategory === 'all' || p.category === activeCategory,
  );

  const options = filtered.map((p) => ({ label: p.label, value: p.key }));

  const handleChange = (key: string) => {
    const prop = properties.find((p) => p.key === key);
    if (prop) onChange(key, prop);
  };

  return (
    <Select
      size="small"
      value={value || undefined}
      placeholder="选择属性"
      options={options}
      loading={loading}
      onChange={handleChange}
      className="min-w-[100px]"
      dropdownRender={(menu) => (
        <div>
          {/* 分类 Tab */}
          <div className="flex border-b border-[#f0f0f0] px-2 pt-1 pb-0 gap-0">
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setActiveCategory(cat.value);
                }}
                className={`text-xs px-2 py-0.5 rounded-none border-b-2 cursor-pointer whitespace-nowrap transition-colors h-auto bg-transparent outline-none ${
                  activeCategory === cat.value
                    ? 'border-[#1677ff] text-[#1677ff]'
                    : 'border-transparent text-[#595959] hover:text-[#1677ff]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          {menu}
        </div>
      )}
    />
  );
};

export default PropertySelector;
```

- [ ] **Step 2: 确认编译无新报错**

```bash
npx tsc --noEmit 2>&1 | grep 'PropertySelector'
```

Expected: 无报错。

- [ ] **Step 3: Commit**

```bash
git add src/components/filter-builder/PropertySelector.tsx
git commit -m "feat(filter-builder): add PropertySelector with category tabs"
```

---

## Task 9: 创建 FilterRow 组件

**Files:**
- Create: `src/components/filter-builder/FilterRow.tsx`

- [ ] **Step 1: 创建 src/components/filter-builder/FilterRow.tsx**

```typescript
import React from 'react';
import { Select } from 'antd';
import { X } from 'lucide-react';
import PropertySelector from './PropertySelector';
import ValueInput from './ValueInput';
import {
  getOperatorsForType,
  getOperatorLabel,
  getDefaultOperatorForType,
} from './operators';
import type { FilterCondition, FilterProperty } from '@/interface';

interface FilterRowProps {
  filter: FilterCondition;
  index: number;
  properties: FilterProperty[];
  propertiesLoading?: boolean;
  hasError?: boolean;
  onUpdate: (id: string, patch: Partial<FilterCondition>) => void;
  onRemove: (id: string) => void;
}

const FilterRow: React.FC<FilterRowProps> = ({
  filter,
  index,
  properties,
  propertiesLoading = false,
  hasError = false,
  onUpdate,
  onRemove,
}) => {
  const operatorOptions = getOperatorsForType(filter.propertyType).map((op) => ({
    label: getOperatorLabel(op),
    value: op,
  }));

  const handlePropertyChange = (key: string, property: FilterProperty) => {
    const defaultOp = getDefaultOperatorForType(property.type);
    onUpdate(filter.id, {
      property: key,
      propertyType: property.type,
      operator: defaultOp,
      value: undefined,
    });
  };

  return (
    <div>
      {/* AND / OR 切换（第 2 条起显示） */}
      {index > 0 && (
        <div className="flex items-center gap-1 mb-1.5">
          <button
            type="button"
            onClick={() =>
              onUpdate(filter.id, { logic: filter.logic === 'and' ? 'or' : 'and' })
            }
            className="text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer
              bg-[#fff7e6] border-[#ffd591] text-[#fa8c16] hover:bg-[#ffe7ba] transition-colors"
          >
            {(filter.logic ?? 'and').toUpperCase()}
          </button>
        </div>
      )}

      {/* 筛选行 */}
      <div
        className={`flex items-center gap-1.5 bg-white rounded-md border px-2 py-1 transition-colors ${
          hasError ? 'border-red-400' : 'border-[#e8e8e8]'
        }`}
      >
        {/* 属性选择 */}
        <PropertySelector
          value={filter.property || undefined}
          properties={properties}
          loading={propertiesLoading}
          onChange={handlePropertyChange}
        />

        {/* 操作符 */}
        <Select
          size="small"
          value={filter.operator}
          options={operatorOptions}
          onChange={(v) => onUpdate(filter.id, { operator: v, value: undefined })}
          className="w-24"
        />

        {/* 值输入 */}
        <div className="flex-1 min-w-0">
          <ValueInput
            propertyType={filter.propertyType}
            operator={filter.operator}
            value={filter.value}
            onChange={(v) => onUpdate(filter.id, { value: v })}
            hasError={hasError}
          />
        </div>

        {/* 错误提示 */}
        {hasError && (
          <span className="text-red-400 text-[11px] whitespace-nowrap">⚠ 必填</span>
        )}

        {/* 删除按钮 */}
        <button
          type="button"
          onClick={() => onRemove(filter.id)}
          className="text-[#bfbfbf] hover:text-[#ff4d4f] transition-colors flex-shrink-0"
          aria-label="删除条件"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
};

export default FilterRow;
```

- [ ] **Step 2: 确认编译无报错**

```bash
npx tsc --noEmit 2>&1 | grep 'FilterRow'
```

Expected: 无报错。

- [ ] **Step 3: Commit**

```bash
git add src/components/filter-builder/FilterRow.tsx
git commit -m "feat(filter-builder): add FilterRow with type-aware operator reset"
```

---

## Task 10: 重构 FilterBuilder index.tsx

**Files:**
- Modify: `src/components/filter-builder/index.tsx`

- [ ] **Step 1: 完整替换 src/components/filter-builder/index.tsx**

```typescript
import React from 'react';
import { Button } from 'antd';
import { Plus } from 'lucide-react';
import FilterRow from './FilterRow';
import { createDefaultFilter } from '@/domain/analysis';
import type { FilterCondition, FilterProperty } from '@/interface';

interface FilterBuilderProps {
  filters: FilterCondition[];
  onChange: (filters: FilterCondition[]) => void;
  properties?: FilterProperty[];
  loading?: boolean;
  invalidFilterId?: string | null;
}

const FilterBuilder: React.FC<FilterBuilderProps> = ({
  filters,
  onChange,
  properties = [],
  loading = false,
  invalidFilterId = null,
}) => {
  const update = (id: string, patch: Partial<FilterCondition>) => {
    onChange(filters.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const remove = (id: string) => {
    onChange(filters.filter((f) => f.id !== id));
  };

  const add = () => {
    onChange([...filters, createDefaultFilter()]);
  };

  return (
    <div className="space-y-1.5">
      {filters.map((filter, idx) => (
        <FilterRow
          key={filter.id}
          filter={filter}
          index={idx}
          properties={properties}
          propertiesLoading={loading}
          hasError={filter.id === invalidFilterId}
          onUpdate={update}
          onRemove={remove}
        />
      ))}

      <Button
        type="dashed"
        size="small"
        icon={<Plus size={11} />}
        onClick={add}
        className="w-full mt-1"
      >
        添加条件
      </Button>
    </div>
  );
};

export default FilterBuilder;
```

- [ ] **Step 2: 确认编译无新增报错**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Expected: 此时仍可能有 analysis/index.tsx 中 `filterLogic` / `onLogicChange` 类型不匹配的警告，下一 Task 会修复。

- [ ] **Step 3: Commit**

```bash
git add src/components/filter-builder/index.tsx
git commit -m "refactor(filter-builder): decompose into FilterRow/PropertySelector/ValueInput subcomponents"
```

---

## Task 11: 更新 Analysis 页面集成

**Files:**
- Modify: `src/pages/analysis/index.tsx`

- [ ] **Step 1: 添加属性列表 state 和加载逻辑**

在 `src/pages/analysis/index.tsx` 中：

a) 将第 1 行现有 React import 中补充 `useEffect`（原来没有 useEffect）：

```typescript
// 原来是：
import React, { useReducer, useRef, useCallback, useState } from 'react';
// 改为：
import React, { useReducer, useRef, useCallback, useState, useEffect } from 'react';
```

b) 追加新增 import（放在现有 import 块末尾）：

```typescript
import { getFilterProperties } from '@/services';
import { validateFilters, buildFilterParams } from '@/domain/analysis';
import type { FilterProperty } from '@/interface';
```

b) 在 `AnalysisState` 接口中**移除** `filterLogic: 'and' | 'or'`（现在每条 FilterCondition 自带 logic）。

c) 在 `type Action` 联合类型中**移除** `| { type: 'SET_FILTER_LOGIC'; logic: 'and' | 'or' }`。

d) 在 reducer 的 `case 'SET_FILTER_LOGIC'` 分支**删除**。

e) 在 `initialState` 中**移除** `filterLogic: 'and'`。

- [ ] **Step 2: 添加属性列表本地 state 和加载 effect**

在组件函数体内（`const [state, dispatch] = useReducer(...)` 之后）添加：

```typescript
const [filterProperties, setFilterProperties] = useState<FilterProperty[]>([]);
const [filterPropertiesLoading, setFilterPropertiesLoading] = useState(false);
const [invalidFilterId, setInvalidFilterId] = useState<string | null>(null);

useEffect(() => {
  setFilterPropertiesLoading(true);
  getFilterProperties()
    .then(setFilterProperties)
    .finally(() => setFilterPropertiesLoading(false));
}, []);
```

- [ ] **Step 3: 更新 handleQuery 加入校验**

将现有 `handleQuery`（~第 157 行）替换为：

```typescript
const handleQuery = () => {
  const badId = validateFilters(state.globalFilters);
  if (badId) {
    setInvalidFilterId(badId);
    return;
  }
  setInvalidFilterId(null);

  dispatch({ type: 'SET_LOADING', loading: true });
  setTimeout(() => {
    const _filterParams = buildFilterParams(state.globalFilters); // 备用：后续传给真实 API
    const data = generateMockAnalysisData(
      state.metrics,
      { start: state.dateStart, end: state.dateEnd, granularity: state.granularity },
      state.compareConfig,
    );
    dispatch({ type: 'SET_DATA', data });
    dispatch({ type: 'SET_LOADING', loading: false });
  }, 800);
};
```

- [ ] **Step 4: 更新全局筛选区域的 JSX**

找到现有全局筛选 JSX（~第 253-274 行），将其替换为：

```tsx
{/* 全局筛选 */}
<div className="mb-4">
  <div className="text-[#8c8c8c] text-xs font-medium mb-2">全局筛选</div>
  {state.globalFilters.length === 0 ? (
    <button
      type="button"
      onClick={() => dispatch({ type: 'SET_FILTERS', filters: [createDefaultFilter()] })}
      className="text-[#1677ff] text-xs border border-dashed border-[#d9d9d9] rounded-md px-3 py-1.5 w-full bg-[#fafafa] hover:bg-[#e6f4ff] hover:border-[#1677ff] transition-colors cursor-pointer"
    >
      + 添加筛选
    </button>
  ) : (
    <FilterBuilder
      filters={state.globalFilters}
      onChange={(f) => {
        dispatch({ type: 'SET_FILTERS', filters: f });
        setInvalidFilterId(null);
      }}
      properties={filterProperties}
      loading={filterPropertiesLoading}
      invalidFilterId={invalidFilterId}
    />
  )}
</div>
```

- [ ] **Step 5: 确认全量编译无报错**

```bash
npx tsc --noEmit 2>&1
```

Expected: 0 错误。若有 `onLogicChange` 相关残余报错，全局搜索并删除。

- [ ] **Step 6: 启动 dev server 手动验证**

```bash
npm run dev
```

打开 `http://localhost:8000/analysis`，验证：
1. 全局筛选区域初始显示"+ 添加筛选"按钮
2. 点击后出现一行筛选条件，属性下拉能正常展示带分类 Tab 的列表
3. 选择不同类型属性后，操作符列表正确切换
4. 选择日期属性 + "介于" 操作符，显示 DatePicker.RangePicker
5. 选择布尔属性，显示 Switch
6. 点击"查询"时若有未填值的条件，该行变红并显示"⚠ 必填"
7. 填写完整后点击"查询"，正常触发查询流程

- [ ] **Step 7: 运行全部测试**

```bash
npm test -- --reporter=verbose
```

Expected: 所有测试通过（operators / validateFilters / buildFilterParams / ValueInput）。

- [ ] **Step 8: Commit**

```bash
git add src/pages/analysis/index.tsx
git commit -m "feat(analysis): integrate filter properties loading and query-time validation"
```

---

## Task 12: 最终整合验证

- [ ] **Step 1: 运行全部测试**

```bash
npm test -- --reporter=verbose
```

Expected: All tests pass，无 skip。

- [ ] **Step 2: 全量编译检查**

```bash
npx tsc --noEmit
```

Expected: 0 errors。

- [ ] **Step 3: Lint 检查**

```bash
npm run lint
```

Expected: 0 errors/warnings（Biome）。若有 lint 问题，修复后重新 commit。

- [ ] **Step 4: 最终 commit**

```bash
git add -A
git commit -m "chore: global filter refactor complete — all tests pass, lint clean"
```
