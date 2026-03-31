import { OP_LOG_TYPE_CONFIG, STAT_CARDS, USER_FILTER_OPTIONS } from '@/constant';
import { OP_LOG_DATA } from '@/constant/mock';
import { filterOperationLogs } from '@/domain/analysis';
import { Input, Pagination, Select } from 'antd';
import { Search } from 'lucide-react';
import type React from 'react';
import { useMemo, useState } from 'react';

// ── 操作日志页面 ──────────────────────────────────────────────────────
const OperationLogPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 10;

  const filtered = useMemo(
    () => filterOperationLogs(OP_LOG_DATA, search, typeFilter, userFilter),
    [search, typeFilter, userFilter]
  );

  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // 类型筛选下拉选项（由常量生成）
  const typeFilterOptions = [
    { label: '全部类型', value: 'all' },
    ...Object.entries(OP_LOG_TYPE_CONFIG).map(([k, v]) => ({ label: v.label, value: k })),
  ];

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      {/* 页头 */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[#262626]">操作日志</h1>
        <p className="text-xs text-[#8C8C8C] mt-0.5">记录系统中所有用户的操作行为</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {STAT_CARDS.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl p-4 border border-[#F0F0F0] shadow-sm"
          >
            <div className="text-xs text-[#8C8C8C]">{card.label}</div>
            <div className={`text-2xl font-bold mt-1 tabular-nums ${card.color}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* 筛选栏 */}
      <div className="bg-white rounded-xl border border-[#F0F0F0] shadow-sm p-4 mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <Input
            prefix={<Search size={13} className="text-[#BFBFBF]" />}
            placeholder="搜索操作内容或用户"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-64"
            size="small"
          />
          <Select
            size="small"
            value={typeFilter}
            options={typeFilterOptions}
            onChange={(v) => {
              setTypeFilter(v);
              setPage(1);
            }}
            className="w-28"
          />
          <Select
            size="small"
            value={userFilter}
            options={USER_FILTER_OPTIONS}
            onChange={(v) => {
              setUserFilter(v);
              setPage(1);
            }}
            className="w-24"
          />
          <span className="ml-auto text-xs text-[#8C8C8C]">共 {filtered.length} 条记录</span>
        </div>
      </div>

      {/* 日志表格 */}
      <div className="bg-white rounded-xl border border-[#F0F0F0] shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#F0F0F0] bg-[#FAFAFA]">
              {['#', '时间', '操作人', '操作类型', '操作内容', 'IP 地址', '状态'].map((h) => (
                <th key={h} className="text-left py-2.5 px-4 text-xs font-medium text-[#8C8C8C]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((log, idx) => {
              const typeConf = OP_LOG_TYPE_CONFIG[log.type] ?? {
                label: log.type,
                cls: 'bg-[#F5F5F5] text-[#8C8C8C]',
              };
              return (
                <tr
                  key={log.id}
                  className={`border-b border-[#F5F5F5] hover:bg-[#FAFAFA] ${idx % 2 === 1 ? 'bg-[#FDFDFD]' : ''}`}
                >
                  <td className="py-3 px-4 text-[#8C8C8C] text-xs">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-xs text-[#262626] tabular-nums">{log.fullTime}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#1677FF] flex items-center justify-center text-white text-xs flex-shrink-0">
                        {log.user[0]}
                      </div>
                      <span className="text-[#262626]">{log.user}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeConf.cls}`}
                    >
                      {typeConf.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#595959] max-w-xs truncate">{log.detail}</td>
                  <td className="py-3 px-4 text-[#8C8C8C] text-xs tabular-nums">{log.ip}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        log.status === 'success'
                          ? 'bg-[#F6FFED] text-[#52C41A]'
                          : 'bg-[#FFF1F0] text-[#FF4D4F]'
                      }`}
                    >
                      {log.status === 'success' ? '成功' : '失败'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* 分页 */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#F0F0F0]">
          <span className="text-xs text-[#8C8C8C]">
            第 {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} 条，共{' '}
            {filtered.length} 条
          </span>
          <Pagination
            size="small"
            current={page}
            pageSize={PAGE_SIZE}
            total={filtered.length}
            onChange={(p) => setPage(p)}
            showSizeChanger={false}
          />
        </div>
      </div>
    </div>
  );
};

export default OperationLogPage;
