import { Button, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { Maximize2, MoreHorizontal } from 'lucide-react';
import type React from 'react';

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
  <div
    className={`bg-white rounded-xl border border-[#F0F0F0] shadow-sm overflow-hidden ${className}`}
  >
    {/* 卡片头部 */}
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F5F5F5]">
      <span className="text-sm font-semibold text-[#262626]">{title}</span>
      <div className="flex items-center gap-1">
        {extra}
        <Button type="text" size="small" icon={<Maximize2 size={13} />} />
        <Dropdown menu={{ items: chartMenuItems }} trigger={['click']} placement="bottomRight">
          <Button type="text" size="small" icon={<MoreHorizontal size={15} />} />
        </Dropdown>
      </div>
    </div>
    {/* 图表内容区 */}
    <div className="p-4">{children}</div>
  </div>
);

export default ChartCard;
