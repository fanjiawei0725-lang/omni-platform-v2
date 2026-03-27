import React, { useState } from 'react';
import { Select, Button } from 'antd';
import { Plus, X } from 'lucide-react';
import { MOCK_PROPERTIES } from '@/constant/mock';
import { FILTER_OPERATORS } from '@/constant';
import { createDefaultFilter } from '@/domain/analysis';
import type { FilterCondition } from '@/interface';

interface FilterBuilderProps {
  filters: FilterCondition[];
  onChange: (filters: FilterCondition[]) => void;
}

// ── 筛选条件构建器 ────────────────────────────────────────────────────
const FilterBuilder: React.FC<FilterBuilderProps> = ({ filters, onChange }) => {
  const propertyOptions = MOCK_PROPERTIES.map((p) => ({ label: p.name, value: p.id }));
  const operatorOptions = FILTER_OPERATORS.map((o) => ({ label: o.label, value: o.value }));

  const update = (id: string, patch: Partial<FilterCondition>) => {
    onChange(filters.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const noValueOps = ['is_null', 'not_null'];

  return (
    <div className="space-y-2">
      {filters.map((filter, idx) => (
        <div key={filter.id} className="flex items-center gap-1.5 flex-wrap">
          {/* AND/OR 切换 */}
          {idx > 0 && (
            <button
              onClick={() => update(filter.id, { logic: filter.logic === 'and' ? 'or' : 'and' })}
              className="text-xs px-2 py-0.5 rounded border border-[#D9D9D9] text-[#595959] hover:border-[#1677FF] hover:text-[#1677FF] cursor-pointer"
            >
              {filter.logic === 'and' ? 'AND' : 'OR'}
            </button>
          )}

          {/* 属性选择 */}
          <Select
            size="small"
            value={filter.property || undefined}
            placeholder="选择属性"
            options={propertyOptions}
            onChange={(v) => update(filter.id, { property: v })}
            className="w-28"
          />

          {/* 操作符 */}
          <Select
            size="small"
            value={filter.operator}
            options={operatorOptions}
            onChange={(v) => update(filter.id, { operator: v })}
            className="w-24"
          />

          {/* 值（某些操作符不需要输入值） */}
          {!noValueOps.includes(filter.operator) && (
            <input
              value={filter.value ?? ''}
              onChange={(e) => update(filter.id, { value: e.target.value })}
              placeholder="输入值"
              className="border border-[#D9D9D9] rounded px-2 py-0.5 text-xs w-24 focus:border-[#1677FF] outline-none"
            />
          )}

          {/* 删除 */}
          <button
            onClick={() => onChange(filters.filter((f) => f.id !== filter.id))}
            className="text-[#BFBFBF] hover:text-[#FF4D4F] cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
      ))}

      <Button
        size="small"
        type="dashed"
        icon={<Plus size={12} />}
        onClick={() => onChange([...filters, createDefaultFilter()])}
        className="mt-1"
      >
        添加条件
      </Button>
    </div>
  );
};

export default FilterBuilder;
