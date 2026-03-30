import { CHART_COLORS } from '@/constant';
import type { AnalysisChartDataPoint, AnalysisMetric, ChartType } from '@/interface';
import { Area, Column, Line } from '@ant-design/plots';
import type React from 'react';

interface AnalysisChartProps {
  data: AnalysisChartDataPoint[];
  metrics: AnalysisMetric[];
  chartType: ChartType;
  compareEnabled: boolean;
}

// ── 分析图表（支持多种类型） ────────────────────────────────────────────
const AnalysisChart: React.FC<AnalysisChartProps> = ({
  data,
  metrics,
  chartType,
  compareEnabled,
}) => {
  if (!data.length || !metrics.length) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-[#BFBFBF]">
        <div className="text-4xl mb-3">📊</div>
        <div className="text-sm">配置指标后点击「查询」查看数据</div>
      </div>
    );
  }

  // 将宽格式数据转为长格式
  const longData = data.flatMap((point) =>
    metrics.flatMap((m) => {
      const rows = [{ date: point.date, metric: m.name, value: Number(point[m.id] ?? 0) }];
      if (compareEnabled && point[`${m.id}_compare`] != null) {
        rows.push({
          date: point.date,
          metric: `${m.name}（对比）`,
          value: Number(point[`${m.id}_compare`]),
        });
      }
      return rows;
    })
  );

  const colors = metrics.flatMap((m) => {
    const c = [m.color];
    if (compareEnabled) c.push(`${m.color}80`);
    return c;
  });

  const commonConfig = {
    data: longData,
    xField: 'date',
    yField: 'value',
    colorField: 'metric',
    color: colors.length ? colors : CHART_COLORS,
    legend: { position: 'top-right' as const },
    height: 280,
    padding: [20, 20, 40, 60] as [number, number, number, number],
    tooltip: { shared: true },
  };

  if (chartType === 'bar') {
    return <Column {...commonConfig} isGroup columnStyle={{ radius: [4, 4, 0, 0] }} />;
  }
  if (chartType === 'area') {
    return <Area {...commonConfig} smooth areaStyle={() => ({ fillOpacity: 0.12 })} />;
  }
  // 默认折线
  return <Line {...commonConfig} smooth point={{ size: 3 }} />;
};

export default AnalysisChart;
