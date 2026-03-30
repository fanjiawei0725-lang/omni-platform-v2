import { TABLE_DATA } from '@/constant/mock';
import { Button, Pagination } from 'antd';
import { Download, Filter } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

// ── 状态徽标 ──────────────────────────────────────────────────────────
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { label: string; cls: string }> = {
    success: { label: '成功', cls: 'bg-[#F6FFED] text-[#52C41A]' },
    pending: { label: '处理中', cls: 'bg-[#FFFBE6] text-[#FAAD14]' },
    failed: { label: '失败', cls: 'bg-[#FFF1F0] text-[#FF4D4F]' },
  };
  const { label, cls } = map[status] ?? map.pending;
  return <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${cls}`}>{label}</span>;
};

const PAGE_SIZE = 5;
const TOTAL = 50;

// ── 数据表格 ───────────────────────────────────────────────────────────
const DataTable: React.FC = () => {
  const [page, setPage] = useState(1);

  return (
    <div>
      {/* 表头操作 */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-[#262626]">明细数据</span>
        <div className="flex gap-2">
          <Button size="small" icon={<Filter size={12} />}>
            筛选
          </Button>
          <Button size="small" icon={<Download size={12} />}>
            下载
          </Button>
        </div>
      </div>

      {/* 表格 */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#F0F0F0]">
              {['用户', '地区', '操作', '金额', '状态', '时间', ''].map((h) => (
                <th key={h} className="text-left py-2 px-3 text-xs font-medium text-[#8C8C8C]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TABLE_DATA.map((row) => (
              <tr key={row.id} className="border-b border-[#F5F5F5] hover:bg-[#FAFAFA]">
                <td className="py-2 px-3 font-medium text-[#262626]">{row.user}</td>
                <td className="py-2 px-3 text-[#595959]">{row.region}</td>
                <td className="py-2 px-3 text-[#595959]">{row.action}</td>
                <td className="py-2 px-3 tabular-nums text-[#262626]">
                  {row.amount >= 0
                    ? `¥${row.amount.toLocaleString()}`
                    : `-¥${Math.abs(row.amount).toLocaleString()}`}
                </td>
                <td className="py-2 px-3">
                  <StatusBadge status={row.status} />
                </td>
                <td className="py-2 px-3 text-[#8C8C8C] text-xs">{row.date}</td>
                <td className="py-2 px-3">
                  <Button type="link" size="small">
                    详情
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      <div className="flex items-center justify-between mt-3 text-xs text-[#8C8C8C]">
        <span>
          显示 {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, TOTAL)} 条，共 {TOTAL} 条
        </span>
        <Pagination
          size="small"
          current={page}
          pageSize={PAGE_SIZE}
          total={TOTAL}
          onChange={setPage}
          showSizeChanger={false}
        />
      </div>
    </div>
  );
};

export default DataTable;
