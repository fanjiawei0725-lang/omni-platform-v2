import React from 'react';
import { Column } from '@ant-design/plots';
import { CHART_COLORS } from '@/constant';
import { COMPARISON_DATA } from '@/constant/mock';

// ── 业务对比柱状图 ────────────────────────────────────────────────────
const ComparisonChart: React.FC = () => {
  const data = COMPARISON_DATA.flatMap((d) => [
    { name: d.name, type: '销售额', value: d['销售额'] },
    { name: d.name, type: '利润', value: d['利润'] },
    { name: d.name, type: '成本', value: d['成本'] },
  ]);

  const config = {
    data,
    xField: 'name',
    yField: 'value',
    colorField: 'type',
    color: CHART_COLORS,
    isGroup: true,
    columnStyle: { radius: [4, 4, 0, 0] },
    legend: { position: 'top-right' as const },
    height: 220,
    padding: [20, 20, 30, 40],
  };

  return <Column {...config} />;
};

export default ComparisonChart;
