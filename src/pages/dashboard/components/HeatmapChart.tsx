import { HEATMAP_DATA } from '@/constant/mock';
import type React from 'react';

// ── 热力图（自绘，@ant-design/plots Heatmap 需要特殊配置） ────────────
const HeatmapChart: React.FC = () => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const hours = ['0时', '4时', '8时', '12时', '16时', '20时'];

  const getColor = (z: number): string => {
    if (z >= 80) return '#FF4D4F';
    if (z >= 60) return '#FAAD14';
    if (z >= 40) return '#52C41A';
    if (z >= 20) return '#1677FF';
    return '#E6F4FF';
  };

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 items-start">
        {/* Y 轴标签 */}
        <div className="flex flex-col gap-1 pt-5">
          {hours.map((h) => (
            <div
              key={h}
              className="h-7 flex items-center text-[10px] text-[#8C8C8C] w-8 justify-end pr-1"
            >
              {h}
            </div>
          ))}
        </div>
        <div>
          {/* X 轴标签 */}
          <div className="flex gap-1 mb-1">
            {days.map((d) => (
              <div key={d} className="w-9 text-center text-[10px] text-[#8C8C8C]">
                {d}
              </div>
            ))}
          </div>
          {/* 格子 */}
          {hours.map((hour) => (
            <div key={hour} className="flex gap-1 mb-1">
              {days.map((day) => {
                const cell = HEATMAP_DATA.find((d) => d.x === day && d.y === hour);
                const z = cell?.z ?? 0;
                return (
                  <div
                    key={`${day}-${hour}`}
                    title={`${day} ${hour}: ${z}`}
                    className="w-9 h-7 rounded cursor-pointer hover:opacity-80 transition-opacity"
                    style={{
                      backgroundColor: getColor(z),
                    }} /* getColor 返回运行时计算色值，Tailwind 无法处理 */
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {/* 图例 */}
      <div className="flex items-center gap-2 mt-2 text-xs text-[#8C8C8C]">
        <span>低</span>
        {['#E6F4FF', '#1677FF', '#52C41A', '#FAAD14', '#FF4D4F'].map((c) => (
          <div
            key={c}
            className="w-6 h-3 rounded"
            style={{ backgroundColor: c }} /* 图例色块颜色为运行时数组值 */
          />
        ))}
        <span>高</span>
      </div>
    </div>
  );
};

export default HeatmapChart;
