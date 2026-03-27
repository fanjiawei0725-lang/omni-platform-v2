import React, { useState } from 'react';
import { Tooltip } from 'antd';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import type { MetricCardData } from '@/interface';

interface MetricCardProps extends MetricCardData {}

// ── 指标卡片组件 ──────────────────────────────────────────────────────
const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, trend, tooltip }) => {
  const [cmp, setCmp] = useState<'yoy' | 'mom'>('yoy');
  const isUp = trend >= 0;

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow border border-[#F0F0F0]">
      {/* 标题行 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1">
          <span className="text-sm text-[#595959]">{title}</span>
          {tooltip && (
            <Tooltip title={tooltip}>
              <Info size={13} className="text-[#BFBFBF] cursor-help" />
            </Tooltip>
          )}
        </div>
        {/* 同比/环比切换 */}
        <div className="flex text-xs rounded overflow-hidden border border-[#E8E8E8]">
          {(['yoy', 'mom'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setCmp(v)}
              className={`px-2 py-0.5 cursor-pointer transition-colors ${
                cmp === v ? 'bg-[#1677FF] text-white' : 'bg-white text-[#8C8C8C] hover:bg-[#F5F5F5]'
              }`}
            >
              {v === 'yoy' ? '同比' : '环比'}
            </button>
          ))}
        </div>
      </div>

      {/* 数值 */}
      <div className="flex items-end gap-1">
        <span className="text-2xl font-bold text-[#262626] tabular-nums">{value}</span>
        {unit && <span className="text-sm text-[#8C8C8C] mb-0.5">{unit}</span>}
      </div>

      {/* 趋势 */}
      <div className={`flex items-center gap-1 mt-2 text-sm ${isUp ? 'text-[#52C41A]' : 'text-[#FF4D4F]'}`}>
        {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
        <span className="font-medium">{isUp ? '+' : ''}{trend}%</span>
        <span className="text-[#8C8C8C] text-xs">较{cmp === 'yoy' ? '去年同期' : '上月'}</span>
      </div>
    </div>
  );
};

export default MetricCard;
