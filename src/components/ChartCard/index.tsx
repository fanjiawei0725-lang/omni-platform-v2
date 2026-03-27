import React from 'react';
import { MoreHorizontal, Download, Maximize2 } from 'lucide-react';
import { Dropdown } from 'antd';
import type { MenuProps } from 'antd';

interface ChartCardProps {
  title: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const chartMenuItems: MenuProps['items'] = [
  { key: 'download', label: '下载图表' },
  { key: 'fullscreen', label: '全屏查看' },
  { key: 'share', label: '分享' },
  { type: 'divider' },
  { key: 'save', label: '保存到看板' },
];

// ── 图表卡片容器 ──────────────────────────────────────────────────────
const ChartCard: React.FC<ChartCardProps> = ({ title, extra, children, className = '' }) => (
  <div className={`bg-white rounded-xl border border-[#F0F0F0] shadow-sm overflow-hidden ${className}`}>
    {/* 卡片头部 */}
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F5F5F5]">
      <span className="text-sm font-semibold text-[#262626]">{title}</span>
      <div className="flex items-center gap-1">
        {extra}
        <button className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] text-[#8C8C8C] cursor-pointer">
          <Maximize2 size={13} />
        </button>
        <Dropdown menu={{ items: chartMenuItems }} trigger={['click']} placement="bottomRight">
          <button className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] text-[#8C8C8C] cursor-pointer">
            <MoreHorizontal size={15} />
          </button>
        </Dropdown>
      </div>
    </div>
    {/* 图表内容区 */}
    <div className="p-4">{children}</div>
  </div>
);

export default ChartCard;
