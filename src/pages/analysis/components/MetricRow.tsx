import FilterBuilder from '@/components/filter-builder';
import { AGG_OPTIONS } from '@/constant';
import { MOCK_EVENTS } from '@/constant/mock';
import type { AnalysisMetric, FilterCondition } from '@/interface';
import { Button, Select } from 'antd';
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

  const toggleFilter = () => {
    const next = !showFilter;
    setShowFilter(next);
    onUpdate({ showFilter: next });
  };

  const updateFilters = (filters: FilterCondition[]) => onUpdate({ filters });

  return (
    <div className="mb-2 group">
      <div className="flex items-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-[#FAFAFA] transition-colors">
        {/* 拖拽把手 */}
        <GripVertical
          size={13}
          className="text-[#D9D9D9] cursor-grab flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
        />

        {/* 指标标签圆圈 */}
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
          style={{
            backgroundColor: metric.color,
          }} /* 指标颜色由 JS 动态分配，Tailwind 无法处理运行时变量 */
        >
          {metric.label}
        </div>

        {/* 事件选择 */}
        <Select
          size="small"
          value={metric.eventId || undefined}
          placeholder="选择事件"
          options={eventOptions}
          onChange={(v) => {
            const event = MOCK_EVENTS.find((e) => e.id === v);
            onUpdate({ eventId: v, name: event?.name ?? metric.name });
          }}
          className="flex-1 min-w-0 text-xs"
        />

        {/* 聚合方式 */}
        <Select
          size="small"
          value={metric.agg}
          options={aggOptions}
          onChange={(v) => onUpdate({ agg: v })}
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
