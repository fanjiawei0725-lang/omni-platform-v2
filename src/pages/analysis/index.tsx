import React, { useReducer, useRef, useCallback, useState } from 'react';
import { Button, Select, Tooltip } from 'antd';
import {
  Plus, RotateCcw, Save, Share2, RefreshCw, Download,
  LineChart, BarChart2, AreaChart, Table2,
  ChevronDown, Zap,
} from 'lucide-react';
import { useModel } from '@umijs/max';
import MetricRow from './components/MetricRow';
import AnalysisChart from './components/AnalysisChart';
import AnalysisTable from './components/AnalysisTable';
import FilterBuilder from '@/components/FilterBuilder';
import {
  createDefaultMetric,
  createDefaultFilter,
  generateMockAnalysisData,
  quickRangeToDate,
} from '@/domain/analysis';
import { GRANULARITY_OPTIONS, QUICK_RANGES, COMPARE_OPTIONS, CHART_TYPES } from '@/constant';
import { MOCK_PROPERTIES } from '@/constant/mock';
import type {
  AnalysisMetric, FilterCondition, ChartType, Granularity,
  AnalysisChartDataPoint, CompareConfig,
} from '@/interface';

// ── State 类型 ──────────────────────────────────────────────────────────
interface AnalysisState {
  metrics: AnalysisMetric[];
  globalFilters: FilterCondition[];
  groupBy: string[];
  granularity: Granularity;
  dateStart: string;
  dateEnd: string;
  compareConfig: CompareConfig;
  chartType: ChartType;
  isLoading: boolean;
  data: AnalysisChartDataPoint[];
}

type Action =
  | { type: 'ADD_METRIC' }
  | { type: 'UPDATE_METRIC'; id: string; patch: Partial<AnalysisMetric> }
  | { type: 'DELETE_METRIC'; id: string }
  | { type: 'COPY_METRIC'; id: string }
  | { type: 'SET_FILTERS'; filters: FilterCondition[] }
  | { type: 'SET_GROUP'; groupBy: string[] }
  | { type: 'SET_GRANULARITY'; granularity: Granularity }
  | { type: 'SET_DATE'; start: string; end: string }
  | { type: 'SET_COMPARE'; config: CompareConfig }
  | { type: 'SET_CHART_TYPE'; chartType: ChartType }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_DATA'; data: AnalysisChartDataPoint[] }
  | { type: 'RESET' };

const initialState: AnalysisState = {
  metrics: [createDefaultMetric(0)],
  globalFilters: [],
  groupBy: [],
  granularity: 'day',
  dateStart: quickRangeToDate('last7').start,
  dateEnd: quickRangeToDate('last7').end,
  compareConfig: { type: null },
  chartType: 'line',
  isLoading: false,
  data: [],
};

function reducer(state: AnalysisState, action: Action): AnalysisState {
  switch (action.type) {
    case 'ADD_METRIC':
      return { ...state, metrics: [...state.metrics, createDefaultMetric(state.metrics.length)] };
    case 'UPDATE_METRIC':
      return {
        ...state,
        metrics: state.metrics.map((m) => (m.id === action.id ? { ...m, ...action.patch } : m)),
      };
    case 'DELETE_METRIC':
      return { ...state, metrics: state.metrics.filter((m) => m.id !== action.id) };
    case 'COPY_METRIC': {
      const src = state.metrics.find((m) => m.id === action.id);
      if (!src) return state;
      const copy = { ...src, id: `metric_${Date.now()}`, label: String.fromCharCode(65 + state.metrics.length) };
      return { ...state, metrics: [...state.metrics, copy] };
    }
    case 'SET_FILTERS': return { ...state, globalFilters: action.filters };
    case 'SET_GROUP': return { ...state, groupBy: action.groupBy };
    case 'SET_GRANULARITY': return { ...state, granularity: action.granularity };
    case 'SET_DATE': return { ...state, dateStart: action.start, dateEnd: action.end };
    case 'SET_COMPARE': return { ...state, compareConfig: action.config };
    case 'SET_CHART_TYPE': return { ...state, chartType: action.chartType };
    case 'SET_LOADING': return { ...state, isLoading: action.loading };
    case 'SET_DATA': return { ...state, data: action.data };
    case 'RESET': return { ...initialState, metrics: [createDefaultMetric(0)] };
    default: return state;
  }
}

const propertyOptions = MOCK_PROPERTIES.map((p) => ({ label: p.name, value: p.id }));
const granularityOptions = GRANULARITY_OPTIONS.map((g) => ({ label: g.label, value: g.value }));
const compareOptions = COMPARE_OPTIONS.map((c) => ({ label: c.label, value: c.value }));

// ── 图表类型切换按钮 ────────────────────────────────────────────────────
const CHART_TYPE_BTNS = [
  { type: CHART_TYPES.LINE, icon: LineChart, label: '折线图' },
  { type: CHART_TYPES.BAR, icon: BarChart2, label: '柱状图' },
  { type: CHART_TYPES.AREA, icon: AreaChart, label: '面积图' },
  { type: CHART_TYPES.TABLE, icon: Table2, label: '数据表' },
] as const;

// ── 分析工具主页面 ────────────────────────────────────────────────────
const AnalysisPage: React.FC = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [panelW, setPanelW] = useState(420);
  const dragging = useRef(false);

  // ── 面板拖拽分割线 ───────────────────────────────────────────────
  const onMouseDown = useCallback(() => {
    dragging.current = true;
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      setPanelW((w) => Math.max(320, Math.min(700, w + e.movementX)));
    };
    const onUp = () => { dragging.current = false; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, []);

  // ── 查询 ──────────────────────────────────────────────────────────
  const handleQuery = () => {
    dispatch({ type: 'SET_LOADING', loading: true });
    setTimeout(() => {
      const data = generateMockAnalysisData(
        state.metrics,
        { start: state.dateStart, end: state.dateEnd, granularity: state.granularity },
        state.compareConfig
      );
      dispatch({ type: 'SET_DATA', data });
      dispatch({ type: 'SET_LOADING', loading: false });
    }, 800);
  };

  const compareEnabled = state.compareConfig.type !== null;

  return (
    <div className="flex flex-col h-full">
      {/* ── 页头 ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-[#E8E8E8] flex-shrink-0">
        <div>
          <h1 className="text-base font-semibold text-[#262626]">事件分析</h1>
          <p className="text-xs text-[#8C8C8C]">数据更新于 2026-03-27 14:00</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="small" icon={<Save size={12} />} disabled={!state.data.length}>保存</Button>
          <Button size="small" icon={<Share2 size={12} />}>分享</Button>
          <Button size="small" icon={<RefreshCw size={12} />} onClick={handleQuery}>刷新</Button>
          <Button size="small" icon={<Download size={12} />}>下载</Button>
        </div>
      </div>

      {/* ── 主体（左配置 + 分割线 + 右结果） ─────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧配置面板 */}
        <div
          className="bg-white border-r border-[#E8E8E8] flex flex-col overflow-hidden flex-shrink-0"
          style={{ width: panelW }}
        >
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* ── 事件选择 ── */}
            <section>
              <div className="text-xs font-semibold text-[#8C8C8C] uppercase tracking-wide mb-2">
                事件选择
              </div>
              {state.metrics.map((m) => (
                <MetricRow
                  key={m.id}
                  metric={m}
                  onUpdate={(patch) => dispatch({ type: 'UPDATE_METRIC', id: m.id, patch })}
                  onDelete={() => dispatch({ type: 'DELETE_METRIC', id: m.id })}
                  onCopy={() => dispatch({ type: 'COPY_METRIC', id: m.id })}
                />
              ))}
              <div className="flex gap-2 mt-2">
                <Button
                  size="small"
                  icon={<Plus size={12} />}
                  onClick={() => dispatch({ type: 'ADD_METRIC' })}
                >
                  添加指标
                </Button>
                <Button
                  size="small"
                  icon={<Zap size={12} />}
                  className="text-[#722ED1] border-[#D3ADF7]"
                >
                  自定义指标
                </Button>
              </div>
            </section>

            {/* ── 全局筛选 ── */}
            <section>
              <div className="text-xs font-semibold text-[#8C8C8C] uppercase tracking-wide mb-2">
                全局筛选
              </div>
              <FilterBuilder filters={state.globalFilters} onChange={(f) => dispatch({ type: 'SET_FILTERS', filters: f })} />
            </section>

            {/* ── 分组选择 ── */}
            <section>
              <div className="text-xs font-semibold text-[#8C8C8C] uppercase tracking-wide mb-2">
                分组选择
              </div>
              <Select
                mode="multiple"
                size="small"
                placeholder="总体（未分组）"
                options={propertyOptions}
                value={state.groupBy}
                onChange={(v) => dispatch({ type: 'SET_GROUP', groupBy: v })}
                className="w-full"
              />
            </section>
          </div>

          {/* 底部操作栏 */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA] flex-shrink-0">
            <Button
              size="small"
              icon={<RotateCcw size={12} />}
              onClick={() => dispatch({ type: 'RESET' })}
            >
              重置
            </Button>
            <Button
              type="primary"
              size="small"
              loading={state.isLoading}
              onClick={handleQuery}
              className="px-6"
            >
              查询
            </Button>
          </div>
        </div>

        {/* 分割线（可拖拽） */}
        <div
          onMouseDown={onMouseDown}
          className="w-1 bg-[#F0F0F0] hover:bg-[#1677FF] cursor-col-resize flex-shrink-0 transition-colors"
        />

        {/* 右侧结果面板 */}
        <div className="flex-1 overflow-y-auto bg-[#F5F5F5] p-4">
          {/* 图表控制栏 */}
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {/* 时间粒度 */}
            <Select
              size="small"
              value={state.granularity}
              options={granularityOptions}
              onChange={(v) => dispatch({ type: 'SET_GRANULARITY', granularity: v as Granularity })}
              className="w-24"
            />

            {/* 快捷时间范围 */}
            <div className="flex rounded border border-[#E8E8E8] overflow-hidden">
              {QUICK_RANGES.map((r) => {
                const { start, end } = quickRangeToDate(r.value);
                const active = state.dateStart === start && state.dateEnd === end;
                return (
                  <button
                    key={r.value}
                    onClick={() => dispatch({ type: 'SET_DATE', start, end })}
                    className={`px-2.5 py-1 text-xs cursor-pointer transition-colors
                      ${active ? 'bg-[#1677FF] text-white' : 'bg-white text-[#595959] hover:bg-[#F5F5F5]'}`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>

            {/* 对比周期 */}
            <Select
              size="small"
              value={state.compareConfig.type ?? undefined}
              placeholder="对比周期"
              allowClear
              options={compareOptions}
              onChange={(v) => dispatch({ type: 'SET_COMPARE', config: { type: v ?? null } })}
              className="w-28"
            />

            {/* 图表类型 */}
            <div className="flex ml-auto rounded border border-[#E8E8E8] overflow-hidden">
              {CHART_TYPE_BTNS.map(({ type, icon: Icon, label }) => (
                <Tooltip key={type} title={label}>
                  <button
                    onClick={() => dispatch({ type: 'SET_CHART_TYPE', chartType: type })}
                    className={`w-8 h-7 flex items-center justify-center cursor-pointer transition-colors
                      ${state.chartType === type ? 'bg-[#1677FF] text-white' : 'bg-white text-[#595959] hover:bg-[#F5F5F5]'}`}
                  >
                    <Icon size={14} />
                  </button>
                </Tooltip>
              ))}
            </div>
          </div>

          {/* 图表 / 数据表 */}
          <div className="bg-white rounded-xl border border-[#F0F0F0] shadow-sm p-4">
            {state.chartType === 'table' ? (
              <AnalysisTable
                data={state.data}
                metrics={state.metrics}
                compareEnabled={compareEnabled}
              />
            ) : (
              <AnalysisChart
                data={state.data}
                metrics={state.metrics}
                chartType={state.chartType}
                compareEnabled={compareEnabled}
              />
            )}

            {/* 数据表（图表模式下也显示） */}
            {state.chartType !== 'table' && state.data.length > 0 && (
              <AnalysisTable
                data={state.data}
                metrics={state.metrics}
                compareEnabled={compareEnabled}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPage;
