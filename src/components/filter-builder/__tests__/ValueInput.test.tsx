import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import ValueInput from '../ValueInput';

// ValueInput 的 Props 接口
// propertyType: 'string' | 'number' | 'date' | 'boolean'
// operator: string
// value: string | string[] | number | boolean | undefined
// onChange: (value: ...) => void

describe('ValueInput — string 类型', () => {
  it('renders a text input for string type with eq operator', () => {
    render(<ValueInput propertyType="string" operator="eq" value="hello" onChange={vi.fn()} />);
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue('hello');
  });

  it('calls onChange with new string value on input change', () => {
    const onChange = vi.fn();
    render(<ValueInput propertyType="string" operator="eq" value="" onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'test' } });
    expect(onChange).toHaveBeenCalledWith('test');
  });
});

describe('ValueInput — boolean 类型', () => {
  it('renders a switch for boolean type', () => {
    render(<ValueInput propertyType="boolean" operator="eq" value={true} onChange={vi.fn()} />);
    const switchEl = screen.getByRole('switch');
    expect(switchEl).toBeInTheDocument();
    expect(switchEl).toBeChecked();
  });

  it('calls onChange with boolean on switch toggle', () => {
    const onChange = vi.fn();
    render(<ValueInput propertyType="boolean" operator="eq" value={false} onChange={onChange} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe('ValueInput — is_null / not_null 操作符', () => {
  it('renders nothing when operator is is_null', () => {
    const { container } = render(
      <ValueInput propertyType="string" operator="is_null" value={undefined} onChange={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders nothing when operator is not_null', () => {
    const { container } = render(
      <ValueInput propertyType="string" operator="not_null" value={undefined} onChange={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });
});

describe('ValueInput — number 类型', () => {
  it('renders a number input for number type', () => {
    render(<ValueInput propertyType="number" operator="eq" value={42} onChange={vi.fn()} />);
    // AntD InputNumber renders an input with role spinbutton or just input
    const input = screen.getByRole('spinbutton');
    expect(input).toBeInTheDocument();
  });
});
