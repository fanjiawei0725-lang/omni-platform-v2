import { CHART_COLORS } from '@/constant';
import { FUNNEL_DATA } from '@/constant/mock';
import { Funnel } from '@ant-design/plots';
import type React from 'react';

// ── 转化漏斗图 ─────────────────────────────────────────────────────────
const FunnelChart: React.FC = () => {
  const config = {
    data: FUNNEL_DATA,
    xField: 'name',
    yField: 'value',
    color: CHART_COLORS,
    shape: 'funnel' as const,
    label: {
      formatter: (d: { name?: string; value?: number } | undefined) =>
        d ? `${d.name ?? ''}\n${(d.value ?? 0).toLocaleString()}` : '',
    },
    height: 220,
  };

  return <Funnel {...config} />;
};

export default FunnelChart;
