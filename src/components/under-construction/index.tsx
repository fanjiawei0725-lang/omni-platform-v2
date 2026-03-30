import { Construction } from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';

const TIPS = [
  '功能正在紧张开发中，敬请期待 🚀',
  '好的产品需要时间打磨，我们在努力中...',
  '这里将带来更强大的数据洞察能力',
  '开发进行时，预计下个版本与您见面',
  '功能建设中，感谢您的耐心等待',
];

interface UnderConstructionProps {
  title?: string;
}

// ── 建设中占位页 ──────────────────────────────────────────────────────
const UnderConstruction: React.FC<UnderConstructionProps> = ({ title = '功能建设中' }) => {
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTipIdx((i) => (i + 1) % TIPS.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-4">
      {/* 标签 */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFBE6] text-[#D46B08] text-xs font-medium mb-6">
        <Construction size={13} />
        {title}
      </div>

      {/* 动画图标 */}
      <div className="w-20 h-20 rounded-2xl bg-[#F0F0F0] flex items-center justify-center mb-6 animate-bounce-slow">
        <Construction size={40} className="text-[#BFBFBF]" />
      </div>

      <h2 className="text-xl font-semibold text-[#262626] mb-2">功能建设中</h2>
      <p className="text-sm text-[#8C8C8C] mb-6 max-w-sm">{TIPS[tipIdx]}</p>

      {/* 骨架屏预览 */}
      <div className="w-full max-w-md space-y-2 opacity-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#D9D9D9] flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2.5 bg-[#D9D9D9] rounded w-3/4" />
            <div className="h-2 bg-[#D9D9D9] rounded w-1/2" />
          </div>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-3 bg-[#D9D9D9] rounded" style={{ width: `${70 + i * 8}%` }} />
        ))}
      </div>
    </div>
  );
};

export default UnderConstruction;
