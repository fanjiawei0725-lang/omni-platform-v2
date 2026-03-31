import { OPERATORS_BY_TYPE, OPERATOR_LABELS } from '@/constant';
import type { FilterCondition, FilterProperty } from '@/interface';
import { Button, Select, Tooltip } from 'antd';
import { X } from 'lucide-react';
import type React from 'react';
import PropertySelector from './PropertySelector';
import ValueInput from './ValueInput';

interface FilterRowProps {
  filter: FilterCondition;
  properties: FilterProperty[];
  onChange: (filter: FilterCondition) => void;
  onRemove: () => void;
  showLogic?: boolean;
  hasError?: boolean;
}

// ── 单行筛选条件 ──────────────────────────────────────────────────────
const FilterRow: React.FC<FilterRowProps> = ({
  filter,
  properties,
  onChange,
  onRemove,
  showLogic = false,
  hasError = false,
}) => {
  // 当前属性类型对应的操作符列表
  const operatorKeys = OPERATORS_BY_TYPE[filter.propertyType] ?? OPERATORS_BY_TYPE.string;
  const operatorOptions = operatorKeys.map((k) => ({ label: OPERATOR_LABELS[k] ?? k, value: k }));

  const handlePropertySelect = (key: string, type: FilterProperty['type']) => {
    // 切换属性后：重置 propertyType、重置 operator 为该类型第一个、清空 value
    const defaultOp = OPERATORS_BY_TYPE[type][0];
    onChange({
      ...filter,
      property: key,
      propertyType: type,
      operator: defaultOp,
      value: undefined,
    });
  };

  const handleOperatorChange = (op: string) => {
    onChange({ ...filter, operator: op, value: undefined });
  };

  const handleValueChange = (value: FilterCondition['value']) => {
    onChange({ ...filter, value });
  };

  const toggleLogic = () => {
    onChange({ ...filter, logic: filter.logic === 'and' ? 'or' : 'and' });
  };

  const rowBorderCls = hasError ? 'border border-[#ff4d4f] rounded p-1' : '';

  return (
    <div>
      {/* AND / OR 徽章（第 2 行起显示） */}
      {showLogic && (
        <div className="flex items-center gap-1 mb-1.5">
          <Button
            size="small"
            onClick={toggleLogic}
            className="text-[10px] font-bold border-orange-200 bg-orange-50 text-orange-500 hover:bg-orange-100 px-2 h-auto py-0.5"
          >
            {(filter.logic ?? 'and').toUpperCase()}
          </Button>
        </div>
      )}

      {/* 筛选行主体 */}
      <div className={`flex items-center gap-1.5 flex-wrap ${rowBorderCls}`}>
        {/* 属性选择 */}
        <PropertySelector
          properties={properties}
          value={filter.property || undefined}
          onSelect={handlePropertySelect}
        />

        {/* 操作符 */}
        <Select
          size="small"
          value={filter.operator}
          options={operatorOptions}
          onChange={handleOperatorChange}
          className="w-24"
        />

        {/* 类型感知值输入 */}
        <ValueInput
          propertyType={filter.propertyType}
          operator={filter.operator}
          value={filter.value}
          onChange={handleValueChange}
          hasError={hasError}
        />

        {/* 错误提示 */}
        {hasError && <span className="text-[#ff4d4f] text-xs">⚠ 必填</span>}

        {/* 删除按钮 */}
        <Tooltip title="删除">
          <Button
            type="text"
            size="small"
            danger
            icon={<X size={13} />}
            onClick={onRemove}
            aria-label="删除"
            className="flex items-center"
          />
        </Tooltip>
      </div>
    </div>
  );
};

export default FilterRow;
