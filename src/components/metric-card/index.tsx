import type { MetricCardData } from '@/interface';
import { Button, Tooltip } from 'antd';
import { Info, TrendingDown, TrendingUp } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

interface MetricCardProps extends MetricCardData {}

// ── 指标卡片组件 ──────────────────────────────────────────────────────
const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, trend, tooltip }) => {
  const [cmp, setCmp] = useState<'yoy' | 'mom'>('yoy');
  const isUp = trend >= 0;

  return (
    <div className="bg-white rounded-xl p-4 border border-[#F0F0F0] hover:shadow-md transition-shadow duration-200">
      {/* 标题行 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-[#8C8C8C]">{title}</span>
          {tooltip && (
            <Tooltip title={tooltip}>
              <Info size={12} className="text-[#BFBFBF] cursor-help" />
            </Tooltip>
          )}
        </div>
        {/* 同比/环比切换 */}
        <div className="flex rounded overflow-hidden border border-[#F0F0F0]">
          {(['yoy', 'mom'] as const).map((v) => (
            <Button
              key={v}
              type="text"
              size="small"
              onClick={() => setCmp(v)}
              className={`px-2 h-6 text-[11px] rounded-none transition-colors ${
                cmp === v
                  ? 'bg-[#1677FF] text-white hover:bg-[#1677FF] hover:text-white'
                  : 'text-[#8C8C8C] hover:bg-[#F5F5F5]'
              }`}
            >
              {v === 'yoy' ? '同比' : '环比'}
            </Button>
          ))}
        </div>
      </div>

      {/* 数值 */}
      <div className="flex items-baseline gap-1.5 mb-2">
        <span className="text-2xl font-bold text-[#262626] tabular-nums leading-none">{value}</span>
        {unit && <span className="text-sm text-[#8C8C8C]">{unit}</span>}
      </div>

      {/* 趋势 */}
      <div
        className={`flex items-center gap-1 text-xs ${isUp ? 'text-[#52C41A]' : 'text-[#FF4D4F]'}`}
      >
        {isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
        <span className="font-semibold">
          {isUp ? '+' : ''}
          {trend}%
        </span>
        <span className="text-[#BFBFBF] ml-0.5">较{cmp === 'yoy' ? '去年同期' : '上月'}</span>
      </div>
    </div>
  );
};

export default MetricCard;
