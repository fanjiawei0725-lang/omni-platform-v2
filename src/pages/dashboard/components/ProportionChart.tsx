import { CHART_COLORS } from '@/constant';
import { PROPORTION_DATA } from '@/constant/mock';
import { Pie } from '@ant-design/plots';
import type React from 'react';

// ── 地区分布饼图 ──────────────────────────────────────────────────────
const ProportionChart: React.FC = () => {
  const config = {
    data: PROPORTION_DATA,
    angleField: 'value',
    colorField: 'name',
    color: CHART_COLORS,
    innerRadius: 0.55,
    legend: { position: 'right' as const },
    label: { type: 'inner', offset: '-30%', content: '{percentage}', style: { fontSize: 12 } },
    height: 220,
    interactions: [{ type: 'element-selected' }, { type: 'element-active' }],
  };

  return <Pie {...config} />;
};

export default ProportionChart;
