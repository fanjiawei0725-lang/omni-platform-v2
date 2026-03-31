import { calcSummary } from '@/domain/analysis';
import { formatNumber } from '@/domain/analysis';
import type { AnalysisChartDataPoint, AnalysisMetric } from '@/interface';
import React, { useMemo } from 'react';

interface AnalysisTableProps {
  data: AnalysisChartDataPoint[];
  metrics: AnalysisMetric[];
  compareEnabled: boolean;
}

// ── 分析数据表格 ───────────────────────────────────────────────────────
const AnalysisTable: React.FC<AnalysisTableProps> = ({ data, metrics, compareEnabled }) => {
  const metricIds = metrics.map((m) => m.id);
  const summary = useMemo(() => calcSummary(data, metricIds), [data, metricIds]);

  if (!data.length) return null;

  const summaryRows = [
    { label: '合计', data: summary.sum },
    { label: '均值', data: summary.avg },
    { label: '最大', data: summary.max },
  ];

  return (
    <div className="overflow-x-auto mt-4 border-t border-[#F0F0F0] pt-3">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-[#F0F0F0]">
            <th className="text-left py-2 px-3 text-[#8C8C8C] font-medium">日期</th>
            {metrics.map((m) => (
              <React.Fragment key={m.id}>
                <th
                  className="text-right py-2 px-3 font-medium"
                  style={{
                    color: m.color,
                  }} /* 指标颜色由 JS 动态分配，Tailwind 无法处理运行时变量 */
                >
                  {m.name}
                </th>
                {compareEnabled && (
                  <th className="text-right py-2 px-3 text-[#BFBFBF] font-medium">
                    {m.name}（对比）
                  </th>
                )}
              </React.Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={row.date}
              className={`border-b border-[#F5F5F5] ${idx % 2 === 1 ? 'bg-[#FDFDFD]' : ''}`}
            >
              <td className="py-1.5 px-3 text-[#595959]">{row.date}</td>
              {metrics.map((m) => (
                <React.Fragment key={m.id}>
                  <td className="py-1.5 px-3 text-right tabular-nums text-[#262626]">
                    {formatNumber(Number(row[m.id] ?? 0))}
                  </td>
                  {compareEnabled && (
                    <td className="py-1.5 px-3 text-right tabular-nums text-[#BFBFBF]">
                      {formatNumber(Number(row[`${m.id}_compare`] ?? 0))}
                    </td>
                  )}
                </React.Fragment>
              ))}
            </tr>
          ))}
        </tbody>
        {/* 汇总行 */}
        <tfoot>
          {summaryRows.map(({ label, data: sData }) => (
            <tr key={label} className="bg-[#F8F9FB] border-t border-[#E8E8E8]">
              <td className="py-1.5 px-3 font-semibold text-[#595959]">{label}</td>
              {metrics.map((m) => (
                <React.Fragment key={m.id}>
                  <td className="py-1.5 px-3 text-right tabular-nums font-medium text-[#262626]">
                    {formatNumber(sData[m.id] ?? 0)}
                  </td>
                  {compareEnabled && <td className="py-1.5 px-3" />}
                </React.Fragment>
              ))}
            </tr>
          ))}
        </tfoot>
      </table>
    </div>
  );
};

export default AnalysisTable;
