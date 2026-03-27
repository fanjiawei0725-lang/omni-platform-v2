import React, { useState, useMemo } from 'react';
import { Input, Select } from 'antd';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { OP_LOG_DATA } from '@/constant/mock';
import { filterOperationLogs } from '@/domain/analysis';

// ── 日志类型配置 ──────────────────────────────────────────────────────
const TYPE_CONFIG: Record<string, { label: string; cls: string }> = {
  query:  { label: '查询', cls: 'bg-[#E6F4FF] text-[#1677FF]' },
  export: { label: '导出', cls: 'bg-[#F9F0FF] text-[#722ED1]' },
  create: { label: '创建', cls: 'bg-[#F6FFED] text-[#52C41A]' },
  delete: { label: '删除', cls: 'bg-[#FFF1F0] text-[#FF4D4F]' },
  edit:   { label: '编辑', cls: 'bg-[#FFFBE6] text-[#FAAD14]' },
  login:  { label: '登录', cls: 'bg-[#E6FFFB] text-[#13C2C2]' },
  share:  { label: '分享', cls: 'bg-[#FFF0F6] text-[#EB2F96]' },
};

// ── 头部统计卡片数据 ──────────────────────────────────────────────────
const STAT_CARDS = [
  { label: '今日操作', value: '128', color: 'text-[#1677FF]' },
  { label: '活跃用户', value: '10', color: 'text-[#52C41A]' },
  { label: '异常操作', value: '2', color: 'text-[#FF4D4F]' },
  { label: '导出次数', value: '8', color: 'text-[#FAAD14]' },
];

const TYPE_FILTER_OPTIONS = [
  { label: '全部类型', value: 'all' },
  ...Object.entries(TYPE_CONFIG).map(([k, v]) => ({ label: v.label, value: k })),
];

const USER_FILTER_OPTIONS = [
  { label: '全部用户', value: 'all' },
  ...['张三', '李四', '王五', '赵六', '陈七', '周八', '吴九', '郑十'].map((u) => ({
    label: u,
    value: u,
  })),
];

const PAGE_SIZE = 10;

// ── 操作日志页面 ──────────────────────────────────────────────────────
const OperationLogPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => filterOperationLogs(OP_LOG_DATA, search, typeFilter, userFilter),
    [search, typeFilter, userFilter]
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-64"
            size="small"
          />
          <Select
            size="small"
            value={typeFilter}
            options={TYPE_FILTER_OPTIONS}
            onChange={(v) => { setTypeFilter(v); setPage(1); }}
            className="w-28"
          />
          <Select
            size="small"
            value={userFilter}
            options={USER_FILTER_OPTIONS}
            onChange={(v) => { setUserFilter(v); setPage(1); }}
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
              const typeConf = TYPE_CONFIG[log.type] ?? { label: log.type, cls: 'bg-[#F5F5F5] text-[#8C8C8C]' };
              return (
                <tr
                  key={log.id}
                  className={`border-b border-[#F5F5F5] hover:bg-[#FAFAFA] ${idx % 2 === 1 ? 'bg-[#FDFDFD]' : ''}`}
                >
                  <td className="py-3 px-4 text-[#8C8C8C] text-xs">{(page - 1) * PAGE_SIZE + idx + 1}</td>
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
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeConf.cls}`}>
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
            第 {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} 条，共 {filtered.length} 条
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-7 h-7 flex items-center justify-center rounded border border-[#E8E8E8] disabled:opacity-40 hover:bg-[#F5F5F5] cursor-pointer"
            >
              <ChevronLeft size={13} />
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-7 h-7 flex items-center justify-center rounded border cursor-pointer text-xs
                  ${page === p ? 'border-[#1677FF] bg-[#1677FF] text-white' : 'border-[#E8E8E8] hover:bg-[#F5F5F5] text-[#595959]'}`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-7 h-7 flex items-center justify-center rounded border border-[#E8E8E8] disabled:opacity-40 hover:bg-[#F5F5F5] cursor-pointer"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OperationLogPage;
