import FilterBuilder from '@/components/filter-builder';
import { MOCK_PROPERTIES } from '@/constant/mock';
import { createDefaultFilter } from '@/domain/analysis';
import type { AnalysisMetric, FilterCondition, FilterProperty } from '@/interface';
import { Button, Select, Tag } from 'antd';
import { Plus, RotateCcw, Search } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import CustomMetricPanel from './CustomMetricPanel';
import MetricRow from './MetricRow';

const groupByOptions = MOCK_PROPERTIES.map((p) => ({ label: p.name, value: p.id }));

const CALC_OPTIONS = [
  { label: '近似合计', value: 'approx' },
  { label: '精确合计', value: 'exact' },
];

// ── Section 标题 ─────────────────────────────────────────────────────
const SectionLabel: React.FC<{ title: string }> = ({ title }) => (
  <p className="text-xs font-medium text-[#8C8C8C] mb-2">{title}</p>
);

interface ConfigPanelProps {
  metrics: AnalysisMetric[];
  globalFilters: FilterCondition[];
  groupBy: string[];
  filterProperties: FilterProperty[];
  invalidFilterId: string | null;
  isLoading: boolean;
  panelW: number;
  onMetricUpdate: (id: string, patch: Partial<AnalysisMetric>) => void;
  onMetricDelete: (id: string) => void;
  onMetricCopy: (id: string) => void;
  onMetricAdd: () => void;
  onCustomMetricAdd: (name: string) => void;
  onFiltersChange: (filters: FilterCondition[]) => void;
  onGroupChange: (groupBy: string[]) => void;
  onReset: () => void;
  onQuery: () => void;
}

// ── 左侧配置面板：事件选择 + 全局筛选 + 分组选择 + 查询操作栏 ─────────
const ConfigPanel: React.FC<ConfigPanelProps> = ({
  metrics,
  globalFilters,
  groupBy,
  filterProperties,
  invalidFilterId,
  isLoading,
  panelW,
  onMetricUpdate,
  onMetricDelete,
  onMetricCopy,
  onMetricAdd,
  onCustomMetricAdd,
  onFiltersChange,
  onGroupChange,
  onReset,
  onQuery,
}) => {
  const [showCustomMetric, setShowCustomMetric] = useState(false);
  const [calcMode, setCalcMode] = useState('approx');

  const handleCustomMetricConfirm = (name: string) => {
    onCustomMetricAdd(name);
    setShowCustomMetric(false);
  };

  const removeGroup = (id: string) => onGroupChange(groupBy.filter((g) => g !== id));

  return (
    <div
      className="bg-white flex flex-col overflow-hidden flex-shrink-0 z-10 shadow-[2px_0_8px_rgba(0,0,0,0.06)]"
      style={{ width: panelW }} /* 动态宽度由拖拽控制，Tailwind 无法处理运行时变量 */
    >
      <div className="flex-1 overflow-y-auto px-3 pt-4">
        {/* 事件选择区 */}
        <section className="mb-4">
          <SectionLabel title="事件选择" />
          {metrics.map((m) => (
            <MetricRow
              key={m.id}
              metric={m}
              onUpdate={(patch) => onMetricUpdate(m.id, patch)}
              onDelete={() => onMetricDelete(m.id)}
              onCopy={() => onMetricCopy(m.id)}
            />
          ))}
          <div className="flex gap-2 mt-2">
            <Button size="small" icon={<Plus size={11} />} onClick={onMetricAdd}>
              添加指标
            </Button>
            <Button
              size="small"
              icon={<Plus size={11} />}
              onClick={() => setShowCustomMetric((v) => !v)}
              className={`text-[#722ED1] border-[#D3ADF7] transition-colors ${showCustomMetric ? 'bg-[#F9F0FF]' : ''}`}
            >
              自定义指标
            </Button>
          </div>

          {/* 自定义指标配置面板（内联展开） */}
          {showCustomMetric && (
            <CustomMetricPanel
              onConfirm={handleCustomMetricConfirm}
              onCancel={() => setShowCustomMetric(false)}
            />
          )}
        </section>

        <div className="border-t border-[#EBEBEB] mb-4" />

        {/* 全局筛选区 */}
        <section className="mb-4">
          <SectionLabel title="全局筛选" />
          {globalFilters.length === 0 ? (
            <Button
              type="link"
              size="small"
              icon={<Plus size={11} />}
              onClick={() => onFiltersChange([createDefaultFilter()])}
              className="px-0 text-xs"
            >
              添加筛选
            </Button>
          ) : (
            <FilterBuilder
              filters={globalFilters}
              onChange={onFiltersChange}
              properties={filterProperties}
              invalidFilterId={invalidFilterId}
            />
          )}
        </section>

        <div className="border-t border-[#EBEBEB] mb-4" />

        {/* 分组选择区 */}
        <section className="mb-4">
          <SectionLabel title="分组选择" />
          <div className="flex flex-wrap gap-1.5 items-center">
            {groupBy.length === 0 && <span className="text-xs text-[#BFBFBF]">总体（未分组）</span>}
            {groupBy.map((gid) => {
              const prop = MOCK_PROPERTIES.find((p) => p.id === gid);
              return (
                <Tag
                  key={gid}
                  closable
                  onClose={() => removeGroup(gid)}
                  color="blue"
                  className="m-0 text-xs"
                >
                  {prop?.name ?? gid}
                </Tag>
              );
            })}
            <Select
              size="small"
              placeholder="+ 添加分组"
              options={groupByOptions.filter((o) => !groupBy.includes(o.value))}
              value={undefined}
              onSelect={(v: string | undefined) => {
                if (v) onGroupChange([...groupBy, v]);
              }}
              className="w-28"
              variant="borderless"
              style={{
                border: '1px dashed #D9D9D9',
                borderRadius: 4,
              }} /* 虚线边框，Tailwind 无法与 Select 的 borderless 组合 */
            />
          </div>
        </section>
      </div>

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
    </div>
  );
};

export default ConfigPanel;
