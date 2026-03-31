import { CHART_TYPES, COMPARE_OPTIONS, GRANULARITY_OPTIONS } from '@/constant';
import type {
  AnalysisChartDataPoint,
  AnalysisMetric,
  ChartType,
  CompareConfig,
  Granularity,
} from '@/interface';
import { Button, DatePicker, Select, Tooltip } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { AreaChart, BarChart2, Calendar, LineChart, Plus, Table2, X } from 'lucide-react';
import type React from 'react';
import AnalysisChart from './AnalysisChart';
import AnalysisTable from './AnalysisTable';

const today = dayjs();

const DATE_PRESETS: { label: string; value: [Dayjs, Dayjs] }[] = [
  { label: '今日', value: [today, today] },
  { label: '昨日', value: [today.subtract(1, 'day'), today.subtract(1, 'day')] },
  { label: '近 7 天', value: [today.subtract(6, 'day'), today] },
  { label: '近 30 天', value: [today.subtract(29, 'day'), today] },
  { label: '本月', value: [today.startOf('month'), today] },
  {
    label: '上月',
    value: [today.subtract(1, 'month').startOf('month'), today.subtract(1, 'month').endOf('month')],
  },
];

const COMPARE_OPTS = COMPARE_OPTIONS.filter((o) => o.value !== 'custom');

const CHART_TYPE_BTNS = [
  { type: CHART_TYPES.LINE, icon: LineChart, label: '折线图' },
  { type: CHART_TYPES.BAR, icon: BarChart2, label: '柱状图' },
  { type: CHART_TYPES.AREA, icon: AreaChart, label: '面积图' },
  { type: CHART_TYPES.TABLE, icon: Table2, label: '数据表' },
] as const;

const granularityOptions = GRANULARITY_OPTIONS.map((g) => ({ label: g.label, value: g.value }));

interface ResultPanelProps {
  data: AnalysisChartDataPoint[];
  metrics: AnalysisMetric[];
  chartType: ChartType;
  granularity: Granularity;
  dateStart: string;
  dateEnd: string;
  compareConfig: CompareConfig;
  onGranularityChange: (v: Granularity) => void;
  onDateChange: (start: string, end: string) => void;
  onCompareChange: (config: CompareConfig) => void;
  onChartTypeChange: (type: ChartType) => void;
}

// ── 右侧结果面板：图表控制栏 + 图表/数据表卡片 ───────────────────────
const ResultPanel: React.FC<ResultPanelProps> = ({
  data,
  metrics,
  chartType,
  granularity,
  dateStart,
  dateEnd,
  compareConfig,
  onGranularityChange,
  onDateChange,
  onCompareChange,
  onChartTypeChange,
}) => {
  const compareEnabled = compareConfig.type !== null;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F7FA] p-4">
      {/* 图表控制栏 */}
      <div className="flex items-center gap-2 mb-3 bg-white rounded-lg border border-[#E8E8E8] px-3 py-2">
        {/* 时间粒度 */}
        <Select
          size="small"
          value={granularity}
          options={granularityOptions}
          onChange={(v) => onGranularityChange(v as Granularity)}
          className="w-20"
        />

        <div className="w-px h-4 bg-[#E8E8E8] flex-shrink-0" />

        {/* 日期范围 */}
        <DatePicker.RangePicker
          size="small"
          value={[dayjs(dateStart), dayjs(dateEnd)]}
          presets={DATE_PRESETS}
          onChange={(dates) => {
            if (dates?.[0] && dates?.[1]) {
              onDateChange(dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD'));
            }
          }}
          allowClear={false}
          separator="→"
          suffixIcon={<Calendar size={12} className="text-[#8C8C8C]" />}
          className="text-xs"
        />

        <div className="w-px h-4 bg-[#E8E8E8] flex-shrink-0" />

        {/* 对比周期 */}
        {compareEnabled ? (
          <div className="flex items-center gap-1 h-6 px-2 rounded border border-[#D9D9D9] text-xs">
            <span className="text-[10px] font-bold text-[#BFBFBF]">VS</span>
            <Select
              size="small"
              variant="borderless"
              value={compareConfig.type ?? undefined}
              options={COMPARE_OPTS}
              onChange={(v) => onCompareChange({ type: v })}
              className="w-20 !p-0"
            />
            <Button
              type="text"
              size="small"
              danger
              icon={<X size={11} />}
              onClick={() => onCompareChange({ type: null })}
              className="w-5 h-5 min-w-0 p-0"
            />
          </div>
        ) : (
          <Button
            size="small"
            icon={<Plus size={11} />}
            onClick={() => onCompareChange({ type: 'prev' })}
            className="h-6 text-xs text-[#8C8C8C] px-2"
          >
            对比
          </Button>
        )}

        {/* 图表类型切换（靠右） */}
        <div className="flex ml-auto border border-[#E8E8E8] rounded overflow-hidden">
          {CHART_TYPE_BTNS.map(({ type, icon: Icon, label }) => (
            <Tooltip key={type} title={label}>
              <Button
                type="text"
                size="small"
                onClick={() => onChartTypeChange(type)}
                className={`w-8 h-7 flex items-center justify-center rounded-none p-0 transition-colors
                  ${
                    chartType === type
                      ? 'bg-[#1677FF] text-white hover:bg-[#1677FF] hover:text-white'
                      : 'text-[#8C8C8C] hover:text-[#595959] hover:bg-[#F5F5F5]'
                  }`}
                icon={<Icon size={14} />}
              />
            </Tooltip>
          ))}
        </div>
      </div>

      {/* 图表 / 数据表卡片 */}
      <div className="bg-white rounded-xl border border-[#E8E8E8] shadow-sm p-4">
        {chartType === 'table' ? (
          <AnalysisTable data={data} metrics={metrics} compareEnabled={compareEnabled} />
        ) : (
          <>
            {data.length === 0 ? (
              <div className="h-60 rounded-lg border-2 border-dashed border-[#E8E8E8] flex items-center justify-center">
                <span className="text-sm text-[#BFBFBF]">配置事件并点击「查询」查看数据</span>
              </div>
            ) : (
              <AnalysisChart
                data={data}
                metrics={metrics}
                chartType={chartType}
                compareEnabled={compareEnabled}
              />
            )}
          </>
        )}
        {chartType !== 'table' && data.length > 0 && (
          <AnalysisTable data={data} metrics={metrics} compareEnabled={compareEnabled} />
        )}
      </div>
    </div>
  );
};

export default ResultPanel;
