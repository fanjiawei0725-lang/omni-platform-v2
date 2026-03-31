import { CHART_COLORS } from '@/constant';
import { REALTIME_DATA } from '@/constant/mock';
import { Area } from '@ant-design/plots';
import type React from 'react';

// ── 实时指标面积图 ─────────────────────────────────────────────────────
const RealtimeChart: React.FC = () => {
  const data = REALTIME_DATA.flatMap((d) => [
    { time: d.time, metric: '请求量', value: d.v1 },
    { time: d.time, metric: '活跃用户', value: d.v2 },
  ]);

  const config = {
    data,
    xField: 'time',
    yField: 'value',
    colorField: 'metric',
    color: [CHART_COLORS[0], CHART_COLORS[1]],
    isStack: false,
    smooth: true,
    areaStyle: () => ({ fillOpacity: 0.15 }),
    legend: { position: 'top-right' as const },
    height: 180,
    padding: [20, 20, 30, 40],
  };

  return <Area {...config} />;
};

export default RealtimeChart;
