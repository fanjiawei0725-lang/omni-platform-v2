import type { FilterProperty } from '@/interface';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import PropertySelector from '../PropertySelector';

const mockProperties: FilterProperty[] = [
  { key: 'device_id', label: '设备ID', type: 'string', category: 'user' },
  { key: 'ltv', label: 'LTV金额', type: 'number', category: 'user' },
  { key: 'install_time', label: '安装时间', type: 'date', category: 'user' },
  { key: 'platform', label: '平台', type: 'string', category: 'event' },
  { key: 'afid', label: 'afid', type: 'string', category: 'event' },
];

describe('PropertySelector', () => {
  it('renders a select trigger with placeholder when no property selected', () => {
    render(<PropertySelector properties={mockProperties} value={undefined} onSelect={vi.fn()} />);
    expect(screen.getByText('选择属性')).toBeInTheDocument();
  });

  it('shows selected property label when value is set', () => {
    render(<PropertySelector properties={mockProperties} value="device_id" onSelect={vi.fn()} />);
    expect(screen.getByText('设备ID')).toBeInTheDocument();
  });

  it('calls onSelect with key and type when an option is clicked', async () => {
    const onSelect = vi.fn();
    render(<PropertySelector properties={mockProperties} value={undefined} onSelect={onSelect} />);
    // open dropdown
    fireEvent.mouseDown(screen.getByRole('combobox'));
    // click an option
    await waitFor(() => screen.getByText('LTV金额'));
    fireEvent.click(screen.getByText('LTV金额'));
    expect(onSelect).toHaveBeenCalledWith('ltv', 'number');
  });
});
