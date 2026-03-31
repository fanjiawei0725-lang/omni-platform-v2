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
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                setEditingValue(metric.name);
                setIsEditingName(true);
              }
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
