import { buildFilterParams, createDefaultFilter, validateFilters } from '@/domain/analysis';
import type { FilterCondition } from '@/interface';
import { describe, expect, it } from 'vitest';

const makeFilter = (overrides: Partial<FilterCondition> = {}): FilterCondition => ({
  id: 'f1',
  property: 'device_id',
  propertyType: 'string',
  operator: 'eq',
  value: 'iPhone',
  logic: 'and',
  ...overrides,
});

describe('validateFilters', () => {
  it('returns null when all filters are complete', () => {
    const filters = [makeFilter()];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns filter id when value is empty string', () => {
    const filters = [makeFilter({ value: '' })];
    expect(validateFilters(filters)).toBe('f1');
  });

  it('returns filter id when value is undefined', () => {
    const filters = [makeFilter({ value: undefined })];
    expect(validateFilters(filters)).toBe('f1');
  });

  it('returns filter id when value is null', () => {
    const filters = [makeFilter({ value: null as unknown as string })];
    expect(validateFilters(filters)).toBe('f1');
  });

  it('returns null for is_null operator even with no value', () => {
    const filters = [makeFilter({ operator: 'is_null', value: undefined })];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns null for not_null operator even with no value', () => {
    const filters = [makeFilter({ operator: 'not_null', value: '' })];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns filter id when property is empty', () => {
    const filters = [makeFilter({ property: '' })];
    expect(validateFilters(filters)).toBe('f1');
  });

  it('returns null for in operator with non-empty array', () => {
    const filters = [makeFilter({ operator: 'in', value: ['CN', 'US'] })];
    expect(validateFilters(filters)).toBeNull();
  });

  it('returns filter id for in operator with empty array', () => {
    const filters = [makeFilter({ operator: 'in', value: [] })];
    expect(validateFilters(filters)).toBe('f1');
  });
});

describe('buildFilterParams', () => {
  it('serializes single filter correctly', () => {
    const filters = [makeFilter()];
    const result = buildFilterParams(filters);
    expect(result).toEqual({
      conditions: [{ field: 'device_id', op: 'eq', value: 'iPhone', logic: 'and' }],
    });
  });

  it('defaults logic to and when not set', () => {
    const filters = [makeFilter({ logic: undefined })];
    const result = buildFilterParams(filters);
    expect(result.conditions[0].logic).toBe('and');
  });

  it('handles multiple filters with OR logic', () => {
    const filters = [
      makeFilter({ id: 'f1', logic: 'and' }),
      makeFilter({ id: 'f2', property: 'country', value: 'CN', logic: 'or' }),
    ];
    const result = buildFilterParams(filters);
    expect(result.conditions[1].logic).toBe('or');
  });

  it('omits value key for is_null operator', () => {
    const filters = [makeFilter({ operator: 'is_null', value: undefined })];
    const result = buildFilterParams(filters);
    expect(result.conditions[0]).not.toHaveProperty('value');
  });
});

describe('createDefaultFilter', () => {
  it('returns a filter with propertyType string by default', () => {
    const f = createDefaultFilter();
    expect(f.propertyType).toBe('string');
    expect(f.property).toBe('');
    expect(f.operator).toBe('eq');
    expect(f.logic).toBe('and');
  });
});
