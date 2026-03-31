import { MOCK_EVENTS } from '@/constant/mock';
import type { AnalysisMetric } from '@/interface';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MetricRow from '../MetricRow';

const mockMetric: AnalysisMetric = {
  id: 'm1',
  label: 'A',
  color: '#1677FF',
  name: '购买商品 · 总次数',
  eventId: MOCK_EVENTS[0].id,
  agg: 'count',
  filters: [],
  showFilter: false,
};

describe('MetricRow 可编辑名称', () => {
  it('默认以 span 展示名称，有虚线下划线样式', () => {
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    const nameSpan = screen.getByText('购买商品 · 总次数');
    expect(nameSpan.tagName).toBe('SPAN');
    expect(nameSpan.className).toContain('border-b');
    expect(nameSpan.className).toContain('border-dashed');
  });

  it('点击名称进入编辑态，渲染 Input', () => {
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    const nameSpan = screen.getByText('购买商品 · 总次数');
    fireEvent.click(nameSpan);
    // 编辑态：span 消失，Input 出现
    expect(screen.queryByText('购买商品 · 总次数')).toBeNull();
    const input = screen.getByRole('textbox');
    expect(input).toBeTruthy();
    expect((input as HTMLInputElement).value).toBe('购买商品 · 总次数');
  });

  it('在 Input 中输入后失焦触发 onUpdate({ name })', () => {
    const onUpdate = vi.fn();
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('购买商品 · 总次数'));
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '我的指标' } });
    fireEvent.blur(input);
    expect(onUpdate).toHaveBeenCalledWith({ name: '我的指标' });
  });

  it('在 Input 中回车触发 onUpdate({ name })', () => {
    const onUpdate = vi.fn();
    render(
      <MetricRow
        metric={mockMetric}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
        onCopy={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('购买商品 · 总次数'));
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '回车保存' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onUpdate).toHaveBeenCalledWith({ name: '回车保存' });
  });
});
