import { MOCK_EVENTS } from '@/constant/mock';
import type { FormulaToken } from '@/interface';
import { Button, Checkbox, Input, Select } from 'antd';
import { X, Zap } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

interface CustomMetricPanelProps {
  onConfirm: (name: string, formula: FormulaToken[]) => void;
  onCancel: () => void;
}

const DECIMAL_OPTIONS = [
  { label: '整数', value: '0' },
  { label: '小数1位', value: '1' },
  { label: '小数2位', value: '2' },
  { label: '小数3位', value: '3' },
];

const OPERATORS: { label: string; value: string }[] = [
  { label: '+', value: '+' },
  { label: '-', value: '-' },
  { label: '×', value: '*' },
  { label: '÷', value: '/' },
  { label: '(', value: '(' },
  { label: ')', value: ')' },
];

const eventOptions = MOCK_EVENTS.map((e) => ({ label: e.name, value: e.id }));

type LocalToken = FormulaToken & { id: string };

// ── 自定义指标配置面板 ──────────────────────────────────────────────────
const CustomMetricPanel: React.FC<CustomMetricPanelProps> = ({ onConfirm, onCancel }) => {
  const [tokens, setTokens] = useState<LocalToken[]>([]);
  const [metricName, setMetricName] = useState('自定义指标');
  const [saveToLibrary, setSaveToLibrary] = useState(true);
  const [decimalPlaces, setDecimalPlaces] = useState('2');
  const [numberInput, setNumberInput] = useState('');

  const addToken = (token: FormulaToken) =>
    setTokens((prev) => [...prev, { ...token, id: `t_${Date.now()}_${Math.random()}` }]);

  const removeLastToken = () => setTokens((prev) => prev.slice(0, -1));

  const handleAddNumber = () => {
    const num = numberInput.trim();
    if (!num || Number.isNaN(Number(num))) return;
    addToken({ type: 'operator', display: num, value: num });
    setNumberInput('');
  };

  const formulaDisplay = tokens.map((t) => t.display).join(' ');

  return (
    <div className="mt-2 rounded-lg border border-[#D3ADF7] bg-white overflow-hidden">
      {/* 头部：标题 + 小数位 + 关闭 */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#FAF5FF] border-b border-[#EFD6FF]">
        <div className="flex items-center gap-1.5">
          <Zap size={13} className="text-[#722ED1]" fill="#722ED1" />
          <span className="text-xs font-semibold text-[#722ED1]">自定义指标配置</span>
        </div>
        <div className="flex items-center gap-2">
          <Select
            size="small"
            value={decimalPlaces}
            options={DECIMAL_OPTIONS}
            onChange={setDecimalPlaces}
            className="w-24"
          />
          <Button
            type="text"
            size="small"
            icon={<X size={13} />}
            onClick={onCancel}
            className="w-6 h-6 p-0 text-[#8C8C8C]"
          />
        </div>
      </div>

      {/* 公式显示区 */}
      <div className="mx-3 mt-3 mb-2 min-h-[52px] bg-[#F5F5F5] rounded-md px-3 py-2.5">
        {formulaDisplay ? (
          <span className="text-sm text-[#262626] font-mono">{formulaDisplay}</span>
        ) : (
          <span className="text-xs text-[#BFBFBF]">点击事件或运算符构建公式...</span>
        )}
      </div>

      {/* 工具栏：添加事件 + 运算符 + 数值 + 清除 */}
      <div className="px-3 pb-2 flex flex-wrap gap-1.5 items-center">
        <Select
          size="small"
          placeholder="+ 添加事件"
          options={eventOptions}
          value={undefined}
          onSelect={(v: string) => {
            const event = MOCK_EVENTS.find((e) => e.id === v);
            addToken({ type: 'event', display: event?.name ?? v, value: v });
          }}
          className="w-28"
          style={{
            border: '1px solid #D9D9D9',
            borderRadius: 4,
          }} /* 需覆盖 Select 默认无边框样式 */
        />
        {OPERATORS.map((op) => (
          <Button
            key={op.value}
            size="small"
            onClick={() => addToken({ type: 'operator', display: op.label, value: op.value })}
            className="w-8 px-0 font-medium text-[#595959]"
          >
            {op.label}
          </Button>
        ))}
        <Input
          size="small"
          placeholder="数值"
          value={numberInput}
          onChange={(e) => setNumberInput(e.target.value)}
          onPressEnter={handleAddNumber}
          className="w-16"
        />
        <Button
          size="small"
          icon={<X size={11} />}
          onClick={removeLastToken}
          className="w-8 px-0 text-[#8C8C8C]"
        />
      </div>

      {/* 底部：名称 + 保存选项 + 操作按钮 */}
      <div className="flex items-center gap-2 px-3 pb-3 flex-wrap">
        <Input
          size="small"
          value={metricName}
          onChange={(e) => setMetricName(e.target.value)}
          className="w-32 flex-shrink-0"
        />
        <Checkbox
          checked={saveToLibrary}
          onChange={(e) => setSaveToLibrary(e.target.checked)}
          className="text-xs whitespace-nowrap flex-shrink-0"
        >
          保存到指标管理
        </Checkbox>
        <div className="flex gap-1.5 ml-auto flex-shrink-0">
          <Button size="small" onClick={onCancel}>
            取 消
          </Button>
          <Button type="primary" size="small" onClick={() => onConfirm(metricName, tokens)}>
            确 定
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CustomMetricPanel;
