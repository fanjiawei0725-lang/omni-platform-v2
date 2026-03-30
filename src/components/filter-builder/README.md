# FilterBuilder 筛选条件构建器

全局筛选组件，支持多属性类型、逐行 AND/OR 逻辑、查询前校验。

## 依赖

```
antd         ^5.x
lucide-react ^0.x
tailwindcss  ^3.x
dayjs        ^1.x
```

## 使用示例

```tsx
import FilterBuilder from '@/components/filter-builder';
import type { FilterCondition, FilterProperty } from '@/interface';

// 属性列表（从 API 或 Mock 获取）
const properties: FilterProperty[] = [
  { key: 'country',  label: '国家',   type: 'string',  category: 'user' },
  { key: 'ltv',      label: 'LTV金额', type: 'number',  category: 'user' },
  { key: 'platform', label: '平台',   type: 'string',  category: 'event' },
];

// 页面中使用
const [filters, setFilters] = useState<FilterCondition[]>([]);
const [invalidFilterId, setInvalidFilterId] = useState<string | null>(null);

<FilterBuilder
  filters={filters}
  onChange={(updated) => {
    setFilters(updated);
    setInvalidFilterId(null);   // 用户修改后清除校验错误
  }}
  properties={properties}
  invalidFilterId={invalidFilterId}   // 传入不合法行的 id，该行高亮红色
/>
```

## Props

| Prop | 类型 | 必填 | 说明 |
|------|------|------|------|
| `filters` | `FilterCondition[]` | ✅ | 当前筛选条件列表 |
| `onChange` | `(filters: FilterCondition[]) => void` | ✅ | 条件变更回调 |
| `properties` | `FilterProperty[]` | — | 可选属性列表，为空时属性选择器无选项 |
| `loading` | `boolean` | — | 属性列表加载中，显示 loading 状态 |
| `invalidFilterId` | `string \| null` | — | 校验不通过的条件 id，该行红色高亮 |

## 类型定义

```typescript
interface FilterCondition {
  id: string;
  property: string;
  propertyType: 'string' | 'number' | 'date' | 'boolean';
  operator: string;
  value?: string | string[] | number | boolean;
  logic?: 'and' | 'or';   // 与上一条件的逻辑关系
}

interface FilterProperty {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  category: 'user' | 'event';
}
```

## 对接真实 API

修改 `src/services/index.ts` 中的 `getFilterProperties()`，将 Mock 替换为实际接口：

```typescript
export const getFilterProperties = (): Promise<FilterProperty[]> =>
  apiRequest<FilterProperty[]>('/api/v1/filter/properties').then((res) => res.data);
```

## 子组件说明

| 文件 | 职责 |
|------|------|
| `index.tsx` | 容器：管理行的增删，传 properties 和 invalidFilterId |
| `FilterRow.tsx` | 单行：属性选择 + 操作符 + 值输入 + AND/OR 徽章 + 删除 |
| `PropertySelector.tsx` | 属性下拉：搜索 + 用户属性/事件属性分类 Tab |
| `ValueInput.tsx` | 类型感知值输入：string/number/date/boolean 四种形态 |
