import type { FilterCondition, FilterProperty } from '@/interface';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import FilterRow from '../FilterRow';

const mockProperties: FilterProperty[] = [
  { key: 'device_id', label: '设备ID', type: 'string', category: 'user' },
  { key: 'ltv', label: 'LTV金额', type: 'number', category: 'user' },
  { key: 'platform', label: '平台', type: 'string', category: 'event' },
];

const makeFilter = (overrides: Partial<FilterCondition> = {}): FilterCondition => ({
  id: 'f1',
  property: 'device_id',
  propertyType: 'string',
  operator: 'eq',
  value: 'iPhone',
  logic: 'and',
  ...overrides,
});

describe('FilterRow', () => {
  it('renders property label, operator select, and value input', () => {
    render(
      <FilterRow
        filter={makeFilter()}
        properties={mockProperties}
        onChange={vi.fn()}
        onRemove={vi.fn()}
      />
    );
    // property shown
    expect(screen.getByText('设备ID')).toBeInTheDocument();
    // value input present
    expect(screen.getByDisplayValue('iPhone')).toBeInTheDocument();
  });

  it('calls onRemove when delete button is clicked', () => {
    const onRemove = vi.fn();
    render(
      <FilterRow
        filter={makeFilter()}
        properties={mockProperties}
        onChange={vi.fn()}
        onRemove={onRemove}
      />
    );
    // delete button — find by test id or aria-label
    const deleteBtn = screen.getByRole('button', { name: /删除/i });
    fireEvent.click(deleteBtn);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('shows AND/OR badge for rows with showLogic=true', () => {
    render(
      <FilterRow
        filter={makeFilter({ logic: 'and' })}
        properties={mockProperties}
        onChange={vi.fn()}
        onRemove={vi.fn()}
        showLogic
      />
    );
    expect(screen.getByText('AND')).toBeInTheDocument();
  });

  it('does not show AND/OR badge when showLogic is false', () => {
    render(
      <FilterRow
        filter={makeFilter()}
        properties={mockProperties}
        onChange={vi.fn()}
        onRemove={vi.fn()}
        showLogic={false}
      />
    );
    expect(screen.queryByText('AND')).not.toBeInTheDocument();
    expect(screen.queryByText('OR')).not.toBeInTheDocument();
  });

  it('hides value input for is_null operator', () => {
    render(
      <FilterRow
        filter={makeFilter({ operator: 'is_null', value: undefined })}
        properties={mockProperties}
        onChange={vi.fn()}
        onRemove={vi.fn()}
      />
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('calls onChange with updated operator when operator changes', async () => {
    const onChange = vi.fn();
    render(
      <FilterRow
        filter={makeFilter()}
        properties={mockProperties}
        onChange={onChange}
        onRemove={vi.fn()}
      />
    );
    // open operator select
    const selects = screen.getAllByRole('combobox');
    // operator select is second combobox (first = property)
    fireEvent.mouseDown(selects[1]);
    await waitFor(() => screen.getByText('不等于'));
    fireEvent.click(screen.getByText('不等于'));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ operator: 'neq' }));
  });
});
