import { createDefaultMetric, generateMockAnalysisData, validateFilters } from '@/domain/analysis';
import type {
  AnalysisChartDataPoint,
  AnalysisMetric,
  ChartType,
  CompareConfig,
  FilterCondition,
  FilterProperty,
  Granularity,
} from '@/interface';
import { getFilterProperties } from '@/services';
import { Button } from 'antd';
import dayjs from 'dayjs';
import { Download, RefreshCw, Save } from 'lucide-react';
import type React from 'react';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import ConfigPanel from './components/ConfigPanel';
import ResultPanel from './components/ResultPanel';

// ── State 类型 ───────────────────────────────────────────────────────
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
  | { type: 'ADD_CUSTOM_METRIC'; name: string }
  | { type: 'SET_FILTERS'; filters: FilterCondition[] }
  | { type: 'SET_GROUP'; groupBy: string[] }
  | { type: 'SET_GRANULARITY'; granularity: Granularity }
  | { type: 'SET_DATE'; start: string; end: string }
  | { type: 'SET_COMPARE'; config: CompareConfig }
  | { type: 'SET_CHART_TYPE'; chartType: ChartType }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_DATA'; data: AnalysisChartDataPoint[] }
  | { type: 'RESET' };

const today = dayjs();
const initialState: AnalysisState = {
  metrics: [createDefaultMetric(0)],
  globalFilters: [],
  groupBy: [],
  granularity: 'day',
  dateStart: today.subtract(6, 'day').format('YYYY-MM-DD'),
  dateEnd: today.format('YYYY-MM-DD'),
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
      return {
        ...state,
        metrics: [
          ...state.metrics,
          {
            ...src,
            id: `metric_${Date.now()}`,
            label: String.fromCharCode(65 + state.metrics.length),
          },
        ],
      };
    }
    case 'ADD_CUSTOM_METRIC': {
      const m = createDefaultMetric(state.metrics.length);
      return {
        ...state,
        metrics: [...state.metrics, { ...m, name: action.name, eventId: '__custom__' }],
      };
    }
    case 'SET_FILTERS':
      return { ...state, globalFilters: action.filters };
    case 'SET_GROUP':
      return { ...state, groupBy: action.groupBy };
    case 'SET_GRANULARITY':
      return { ...state, granularity: action.granularity };
    case 'SET_DATE':
      return { ...state, dateStart: action.start, dateEnd: action.end };
    case 'SET_COMPARE':
      return { ...state, compareConfig: action.config };
    case 'SET_CHART_TYPE':
      return { ...state, chartType: action.chartType };
    case 'SET_LOADING':
      return { ...state, isLoading: action.loading };
    case 'SET_DATA':
      return { ...state, data: action.data };
    case 'RESET':
      return { ...initialState, metrics: [createDefaultMetric(0)] };
    default:
      return state;
  }
}

// ── 分析工具主页面 ────────────────────────────────────────────────────
const AnalysisPage: React.FC = () => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [panelW, setPanelW] = useState(400);
  const [filterProperties, setFilterProperties] = useState<FilterProperty[]>([]);
  const [invalidFilterId, setInvalidFilterId] = useState<string | null>(null);
  const dragging = useRef(false);

  // ── 加载属性列表 ──────────────────────────────────────────────────
  useEffect(() => {
    getFilterProperties().then(setFilterProperties);
  }, []);

  // ── 面板拖拽分割线 ────────────────────────────────────────────────
  const onMouseDown = useCallback(() => {
    dragging.current = true;
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      setPanelW((w) => Math.max(300, Math.min(640, w + e.movementX)));
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, []);

  // ── 查询：先校验筛选条件完整性 ───────────────────────────────────
  const handleQuery = () => {
    const invalidId = validateFilters(state.globalFilters);
    if (invalidId) {
      setInvalidFilterId(invalidId);
      return;
    }
    setInvalidFilterId(null);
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

  return (
    <div className="flex flex-col h-full">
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
          <Button
            size="middle"
            icon={<RefreshCw size={13} />}
            onClick={handleQuery}
            className="h-8"
          >
            刷新
          </Button>
          <Button
            size="middle"
            icon={<Download size={13} />}
            disabled={!state.data.length}
            className="h-8"
          >
            下载
          </Button>
        </div>
      </div>

      {/* 主体：左侧配置 + 分割线 + 右侧结果 */}
      <div className="flex flex-1 overflow-hidden">
        <ConfigPanel
          metrics={state.metrics}
          globalFilters={state.globalFilters}
          groupBy={state.groupBy}
          filterProperties={filterProperties}
          invalidFilterId={invalidFilterId}
          isLoading={state.isLoading}
          panelW={panelW}
          onMetricUpdate={(id, patch) => dispatch({ type: 'UPDATE_METRIC', id, patch })}
          onMetricDelete={(id) => dispatch({ type: 'DELETE_METRIC', id })}
          onMetricCopy={(id) => dispatch({ type: 'COPY_METRIC', id })}
          onMetricAdd={() => dispatch({ type: 'ADD_METRIC' })}
          onCustomMetricAdd={(name) => dispatch({ type: 'ADD_CUSTOM_METRIC', name })}
          onFiltersChange={(filters) => {
            dispatch({ type: 'SET_FILTERS', filters });
            setInvalidFilterId(null);
          }}
          onGroupChange={(groupBy) => dispatch({ type: 'SET_GROUP', groupBy })}
          onReset={() => dispatch({ type: 'RESET' })}
          onQuery={handleQuery}
        />

        {/* 拖拽分割线 */}
        <div
          onMouseDown={onMouseDown}
          className="w-1 bg-transparent hover:bg-[#1677FF]/20 cursor-col-resize flex-shrink-0 transition-colors"
        />

        <ResultPanel
          data={state.data}
          metrics={state.metrics}
          chartType={state.chartType}
          granularity={state.granularity}
          dateStart={state.dateStart}
          dateEnd={state.dateEnd}
          compareConfig={state.compareConfig}
          onGranularityChange={(v) => dispatch({ type: 'SET_GRANULARITY', granularity: v })}
          onDateChange={(start, end) => dispatch({ type: 'SET_DATE', start, end })}
          onCompareChange={(config) => dispatch({ type: 'SET_COMPARE', config })}
          onChartTypeChange={(chartType) => dispatch({ type: 'SET_CHART_TYPE', chartType })}
        />
      </div>
    </div>
  );
};

export default AnalysisPage;
