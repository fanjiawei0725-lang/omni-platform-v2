import React from 'react';
import { Funnel } from '@ant-design/plots';
import { CHART_COLORS } from '@/constant';
import { FUNNEL_DATA } from '@/constant/mock';

// ── 转化漏斗图 ─────────────────────────────────────────────────────────
const FunnelChart: React.FC = () => {
  const config = {
    data: FUNNEL_DATA,
    xField: 'name',
    yField: 'value',
    color: CHART_COLORS,
    shape: 'funnel' as const,
    label: {
      formatter: (d: { name: string; value: number }) =>
        `${d.name}\n${d.value.toLocaleString()}`,
    },
    height: 220,
  };

  return <Funnel {...config} />;
};

export default FunnelChart;
