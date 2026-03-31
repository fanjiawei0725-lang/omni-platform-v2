import { createDefaultFilter } from '@/domain/analysis';
import type { FilterCondition, FilterProperty } from '@/interface';
import { Button } from 'antd';
import { Plus } from 'lucide-react';
import type React from 'react';
import FilterRow from './FilterRow';

interface FilterBuilderProps {
  filters: FilterCondition[];
  onChange: (filters: FilterCondition[]) => void;
  properties?: FilterProperty[];
  loading?: boolean;
  invalidFilterId?: string | null;
}

// ── 全局筛选容器：管理行的增删，将渲染交给 FilterRow ──────────────────
const FilterBuilder: React.FC<FilterBuilderProps> = ({
  filters,
  onChange,
  properties = [],
  loading = false,
  invalidFilterId = null,
}) => {
  const update = (id: string, patch: FilterCondition) => {
    onChange(filters.map((f) => (f.id === id ? patch : f)));
  };

  const remove = (id: string) => {
    onChange(filters.filter((f) => f.id !== id));
  };

  const add = () => {
    onChange([...filters, createDefaultFilter()]);
  };

  return (
    <div className="space-y-2">
      {filters.map((filter, idx) => (
        <FilterRow
          key={filter.id}
          filter={filter}
          properties={properties}
          onChange={(updated) => update(filter.id, updated)}
          onRemove={() => remove(filter.id)}
          showLogic={idx > 0}
          hasError={invalidFilterId === filter.id}
        />
      ))}

      <Button
        type="dashed"
        size="small"
        icon={<Plus size={11} />}
        onClick={add}
        loading={loading}
        className="w-full mt-1"
      >
        添加条件
      </Button>
    </div>
  );
};

export default FilterBuilder;
