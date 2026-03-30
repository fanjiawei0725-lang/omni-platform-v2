import ChartCard from '@/components/chart-card';
import MetricCard from '@/components/metric-card';
import UnderConstruction from '@/components/under-construction';
import { useModel } from '@umijs/max';
import { Button, DatePicker } from 'antd';
import { CalendarDays, Download, RefreshCw } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import ComparisonChart from './components/ComparisonChart';
import DataTable from './components/DataTable';
import FunnelChart from './components/FunnelChart';
import HeatmapChart from './components/HeatmapChart';
import ProportionChart from './components/ProportionChart';
import RealtimeChart from './components/RealtimeChart';
import TrendChart from './components/TrendChart';

// ── KPI 卡片数据 ───────────────────────────────────────────────────────
const METRIC_CARDS = [
  {
    title: '总访问量',
    value: '128,420',
    unit: 'PV',
    trend: 12.5,
    tooltip: '统计周期内页面总访问次数',
  },
  { title: '独立用户数', value: '38,920', unit: 'UV', trend: 8.3, tooltip: '统计周期内独立访客数' },
  { title: '交易总额', value: '¥2,841,660', trend: -3.2, tooltip: '统计周期内完成支付的订单总额' },
  { title: '转化率', value: '5.8', unit: '%', trend: 1.4, tooltip: '下单用户 / 访问用户' },
];

// ── Dashboard 主页面 ───────────────────────────────────────────────────
const DashboardPage: React.FC = () => {
  const { activeDashboard } = useModel('useDashboardModel');
  const [refreshing, setRefreshing] = useState(false);

  // 非 overview 显示建设中
  if (activeDashboard !== 'overview') {
    return <UnderConstruction title={activeDashboard} />;
  }

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <div className="p-6">
      {/* ── 页头 ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[#262626]">概览看板</h1>
          <p className="text-xs text-[#8C8C8C] mt-0.5">数据更新于 2026-03-27 14:00</p>
        </div>
        <div className="flex items-center gap-2">
          <DatePicker.RangePicker
            size="small"
            className="text-sm"
            placeholder={['开始日期', '结束日期']}
          />
          <Button
            size="small"
            icon={<RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />}
            onClick={handleRefresh}
          >
            刷新
          </Button>
          <Button size="small" icon={<Download size={12} />}>
            下载
          </Button>
        </div>
      </div>

      {/* ── KPI 卡片区 ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {METRIC_CARDS.map((card) => (
          <MetricCard key={card.title} {...card} />
        ))}
      </div>

      {/* ── 图表区 ── */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {/* 趋势图：跨 2 列 */}
        <ChartCard title="访问趋势分析" className="col-span-2">
          <TrendChart />
        </ChartCard>

        {/* 地区分布 */}
        <ChartCard title="地区分布">
          <ProportionChart />
        </ChartCard>

        {/* 业务对比 */}
        <ChartCard title="业务线对比">
          <ComparisonChart />
        </ChartCard>

        {/* 转化漏斗 */}
        <ChartCard title="业务转化漏斗">
          <FunnelChart />
        </ChartCard>

        {/* 用户行为热力图 */}
        <ChartCard title="用户行为热力图">
          <HeatmapChart />
        </ChartCard>

        {/* 实时指标：跨 3 列 */}
        <ChartCard title="实时指标监控" className="col-span-3">
          <RealtimeChart />
        </ChartCard>
      </div>

      {/* ── 明细数据表 ── */}
      <div className="bg-white rounded-xl border border-[#F0F0F0] shadow-sm p-4">
        <DataTable />
      </div>
    </div>
  );
};

export default DashboardPage;
