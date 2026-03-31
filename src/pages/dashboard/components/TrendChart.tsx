import { CHART_COLORS } from '@/constant';
import { TREND_DATA } from '@/constant/mock';
import { Line } from '@ant-design/plots';
import type React from 'react';

// ── 趋势折线图 ─────────────────────────────────────────────────────────
const TrendChart: React.FC = () => {
  // 将数据转为 @ant-design/plots 需要的长格式
  const data = TREND_DATA.flatMap((d) => [
    { name: d.name, metric: 'PV', value: d.pv },
    { name: d.name, metric: 'UV', value: d.uv },
    { name: d.name, metric: '交易额', value: d.amt },
  ]);

  const config = {
    data,
    xField: 'name',
    yField: 'value',
    colorField: 'metric',
    color: CHART_COLORS,
    smooth: true,
    point: { size: 4, shape: 'circle' },
    legend: { position: 'top-right' as const },
    tooltip: { shared: true },
    height: 220,
    padding: [20, 20, 30, 40],
  };

  return <Line {...config} />;
};

export default TrendChart;
