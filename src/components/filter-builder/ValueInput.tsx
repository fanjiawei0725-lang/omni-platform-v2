import { MULTI_VALUE_OPERATORS, NO_VALUE_OPERATORS } from '@/constant';
import type { FilterCondition } from '@/interface';
import { DatePicker, Input, InputNumber, Select, Switch } from 'antd';
import dayjs from 'dayjs';
import type React from 'react';

type PropertyType = FilterCondition['propertyType'];
type FilterValue = FilterCondition['value'];

interface ValueInputProps {
  propertyType: PropertyType;
  operator: string;
  value: FilterValue;
  onChange: (value: FilterValue) => void;
  hasError?: boolean;
}

// ── 类型感知值输入组件 ────────────────────────────────────────────────
const ValueInput: React.FC<ValueInputProps> = ({
  propertyType,
  operator,
  value,
  onChange,
  hasError = false,
}) => {
  const noValOps = NO_VALUE_OPERATORS as readonly string[];
  const multiValOps = MULTI_VALUE_OPERATORS as readonly string[];

  // is_null / not_null：无需值输入
  if (noValOps.includes(operator)) return null;

  const errorCls = hasError ? 'border-[#ff4d4f]' : '';

  // boolean：Switch
  if (propertyType === 'boolean') {
    return (
      <Switch
        size="small"
        checked={value === true}
        onChange={(checked) => onChange(checked)}
        checkedChildren="是"
        unCheckedChildren="否"
      />
    );
  }

  // number：InputNumber
  if (propertyType === 'number') {
    return (
      <InputNumber
        size="small"
        value={typeof value === 'number' ? value : undefined}
        onChange={(v) => onChange(v ?? undefined)}
        className={`w-24 ${errorCls}`}
        placeholder="输入数值"
      />
    );
  }

  // date：DatePicker（单日或范围）
  if (propertyType === 'date') {
    if (operator === 'between') {
      const rangeVal = Array.isArray(value) ? value : [];
      return (
        <DatePicker.RangePicker
          size="small"
          className={errorCls}
          onChange={(_, strs) => onChange(strs as [string, string])}
          value={
            rangeVal.length === 2
              ? [dayjs(rangeVal[0] as string), dayjs(rangeVal[1] as string)]
              : undefined
          }
        />
      );
    }
    return (
      <DatePicker
        size="small"
        className={`w-28 ${errorCls}`}
        onChange={(_, str) => onChange(str as string)}
        value={value ? dayjs(value as string) : undefined}
      />
    );
  }

  // string + in / not_in：Tag 式多值输入
  if (multiValOps.includes(operator)) {
    const tagValues = Array.isArray(value) ? (value as string[]) : [];
    return (
      <Select
        mode="tags"
        size="small"
        value={tagValues}
        onChange={(vals: string[]) => onChange(vals)}
        className={`min-w-28 ${errorCls}`}
        placeholder="输入后回车添加"
        open={false}
      />
    );
  }

  // string（默认）：普通文本输入
  return (
    <Input
      size="small"
      value={typeof value === 'string' ? value : ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder="输入值"
      className={`w-24 ${errorCls}`}
    />
  );
};

export default ValueInput;
