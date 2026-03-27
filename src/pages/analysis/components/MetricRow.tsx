import React, { useState } from 'react';
import { Select, Button } from 'antd';
import { ChevronDown, X, GripVertical, Copy, Filter, Trash2 } from 'lucide-react';
import { MOCK_EVENTS } from '@/constant/mock';
import { AGG_OPTIONS } from '@/constant';
import FilterBuilder from '@/components/FilterBuilder';
import type { AnalysisMetric, FilterCondition } from '@/interface';

interface MetricRowProps {
  metric: AnalysisMetric;
  onUpdate: (patch: Partial<AnalysisMetric>) => void;
  onDelete: () => void;
  onCopy: () => void;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
}

const eventOptions = MOCK_EVENTS.map((e) => ({ label: e.name, value: e.id }));
const aggOptions = AGG_OPTIONS.map((a) => ({ label: a.label, value: a.value }));

// ── 单个指标行 ─────────────────────────────────────────────────────────
const MetricRow: React.FC<MetricRowProps> = ({
  metric,
  onUpdate,
  onDelete,
  onCopy,
  dragHandleProps,
}) => {
  const [showFilter, setShowFilter] = useState(metric.showFilter);

  const toggleFilter = () => {
    const next = !showFilter;
    setShowFilter(next);
    onUpdate({ showFilter: next });
  };

  const updateFilters = (filters: FilterCondition[]) => onUpdate({ filters });

  return (
    <div className="bg-[#FAFAFA] rounded-lg border border-[#F0F0F0] mb-2">
      {/* 主行 */}
      <div className="flex items-center gap-2 px-2 py-2 group">
        {/* 拖拽把手 */}
        <div
          {...dragHandleProps}
          className="text-[#BFBFBF] cursor-grab active:cursor-grabbing flex-shrink-0"
        >
          <GripVertical size={14} />
        </div>

        {/* 标签圆圈 */}
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
          style={{ backgroundColor: metric.color }}
        >
          {metric.label}
        </div>

        {/* 指标名称（可编辑） */}
        <input
          value={metric.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          className="text-xs font-medium text-[#262626] bg-transparent border-0 outline-none w-16 min-w-0"
        />

        {/* 事件选择 */}
        <Select
          size="small"
          value={metric.eventId || undefined}
          placeholder="选择事件"
          options={eventOptions}
          onChange={(v) => onUpdate({ eventId: v })}
          className="flex-1 min-w-0 text-xs"
        />

        {/* 聚合方式 */}
        <Select
          size="small"
          value={metric.agg}
          options={aggOptions}
          onChange={(v) => onUpdate({ agg: v })}
          className="w-24"
        />

        {/* 操作按钮（hover 显示） */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={toggleFilter}
            className={`w-6 h-6 flex items-center justify-center rounded cursor-pointer
              ${showFilter ? 'text-[#1677FF] bg-[#E6F4FF]' : 'text-[#8C8C8C] hover:bg-[#F0F0F0]'}`}
            title="筛选"
          >
            <Filter size={12} />
          </button>
          <button
            onClick={onCopy}
            className="w-6 h-6 flex items-center justify-center rounded text-[#8C8C8C] hover:bg-[#F0F0F0] cursor-pointer"
            title="复制"
          >
            <Copy size={12} />
          </button>
          <button
            onClick={onDelete}
            className="w-6 h-6 flex items-center justify-center rounded text-[#8C8C8C] hover:text-[#FF4D4F] hover:bg-[#FFF1F0] cursor-pointer"
            title="删除"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* 筛选区（展开） */}
      {showFilter && (
        <div className="px-4 pb-3 border-t border-[#F0F0F0] pt-2">
          <FilterBuilder filters={metric.filters} onChange={updateFilters} />
        </div>
      )}
    </div>
  );
};

export default MetricRow;
