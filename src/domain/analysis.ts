import type {
  AnalysisChartDataPoint,
  AnalysisMetric,
  CompareConfig,
  FilterCondition,
  TimeRange,
} from '@/interface';
import { METRIC_LABEL_COLORS, NO_VALUE_OPERATORS } from '@/constant';

// ── 生成指标标签（A/B/C…） ────────────────────────────────────────────
export const getMetricLabel = (index: number): string =>
  String.fromCharCode(65 + index); // A=65

// ── 创建默认指标 ──────────────────────────────────────────────────────
export const createDefaultMetric = (index: number): AnalysisMetric => ({
  id: `metric_${Date.now()}_${index}`,
  label: getMetricLabel(index),
  color: METRIC_LABEL_COLORS[index % METRIC_LABEL_COLORS.length],
  name: `指标${getMetricLabel(index)}`,
  eventId: '',
  agg: 'count',
  filters: [],
  showFilter: false,
});

// ── 创建默认筛选条件 ──────────────────────────────────────────────────
export const createDefaultFilter = (): FilterCondition => ({
  id: `filter_${Date.now()}`,
  property: '',
  propertyType: 'string',
  operator: 'eq',
  value: '',
  logic: 'and',
});

// ── 基于时间范围生成 X 轴日期序列 ────────────────────────────────────
export const generateDateSeries = (range: TimeRange): string[] => {
  const result: string[] = [];
  const start = new Date(range.start);
  const end = new Date(range.end);

  const current = new Date(start);
  while (current <= end) {
    if (range.granularity === 'hour') {
      result.push(`${current.getMonth() + 1}/${current.getDate()} ${current.getHours()}:00`);
      current.setHours(current.getHours() + 1);
    } else if (range.granularity === 'day') {
      result.push(`${current.getMonth() + 1}/${current.getDate()}`);
      current.setDate(current.getDate() + 1);
    } else if (range.granularity === 'week') {
      result.push(`${current.getMonth() + 1}/${current.getDate()}周`);
      current.setDate(current.getDate() + 7);
    } else {
      result.push(`${current.getFullYear()}/${current.getMonth() + 1}月`);
      current.setMonth(current.getMonth() + 1);
    }
    if (result.length > 90) break; // 防止数据量过大
  }
  return result;
};

// ── 生成 Mock 分析数据 ────────────────────────────────────────────────
export const generateMockAnalysisData = (
  metrics: AnalysisMetric[],
  timeRange: TimeRange,
  compareConfig: CompareConfig
): AnalysisChartDataPoint[] => {
  const dates = generateDateSeries(timeRange);
  return dates.map((date) => {
    const point: AnalysisChartDataPoint = { date };
    for (const m of metrics) {
      const base = Math.floor(Math.random() * 8000) + 1000;
      point[m.id] = base;
      if (compareConfig.type) {
        point[`${m.id}_compare`] = Math.floor(base * (0.7 + Math.random() * 0.6));
      }
    }
    return point;
  });
};

// ── 计算合计行 ────────────────────────────────────────────────────────
export const calcSummary = (
  data: AnalysisChartDataPoint[],
  metricIds: string[]
): { sum: Record<string, number>; avg: Record<string, number>; max: Record<string, number> } => {
  const sum: Record<string, number> = {};
  const max: Record<string, number> = {};

  for (const id of metricIds) {
    const values = data.map((d) => Number(d[id] ?? 0));
    sum[id] = values.reduce((a, b) => a + b, 0);
    max[id] = Math.max(...values);
  }
  const avg: Record<string, number> = {};
  for (const id of metricIds) {
    avg[id] = data.length ? Math.round(sum[id] / data.length) : 0;
  }
  return { sum, avg, max };
};

// ── 过滤操作日志 ─────────────────────────────────────────────────────
export const filterOperationLogs = <T extends { type: string; user: string; detail: string }>(
  logs: T[],
  search: string,
  typeFilter: string,
  userFilter: string
): T[] => {
  return logs.filter((log) => {
    const matchSearch =
      !search ||
      log.detail.includes(search) ||
      log.user.includes(search);
    const matchType = !typeFilter || typeFilter === 'all' || log.type === typeFilter;
    const matchUser = !userFilter || userFilter === 'all' || log.user === userFilter;
    return matchSearch && matchType && matchUser;
  });
};

// ── 格式化数字（带单位） ──────────────────────────────────────────────
export const formatNumber = (num: number): string => {
  if (num >= 10000) return `${(num / 10000).toFixed(1)}万`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(num);
};

// ── 校验筛选条件是否完整 ──────────────────────────────────────────────
// 返回第一个不完整条件的 id；全部完整返回 null
export const validateFilters = (filters: FilterCondition[]): string | null => {
  for (const f of filters) {
    if (!f.property) return f.id;
    if ((NO_VALUE_OPERATORS as readonly string[]).includes(f.operator)) continue;
    if (Array.isArray(f.value)) {
      if (f.value.length === 0) return f.id;
    } else if (f.value === '' || f.value === undefined || f.value === null) {
      return f.id;
    }
  }
  return null;
};

// ── 序列化为查询参数 ──────────────────────────────────────────────────
export const buildFilterParams = (filters: FilterCondition[]) => ({
  conditions: filters.map((f) => {
    const NO_VALUE_OPS = NO_VALUE_OPERATORS as readonly string[];
    const base = {
      field: f.property,
      op: f.operator,
      logic: f.logic ?? 'and',
    };
    return NO_VALUE_OPS.includes(f.operator) ? base : { ...base, value: f.value };
  }),
});

// ── 快速时间范围转日期字符串 ──────────────────────────────────────────
export const quickRangeToDate = (
  value: string
): { start: string; end: string } => {
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().split('T')[0];
  const today = fmt(now);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  switch (value) {
    case 'today':
      return { start: today, end: today };
    case 'yesterday':
      return { start: fmt(yesterday), end: fmt(yesterday) };
    case 'last7': {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      return { start: fmt(d), end: today };
    }
    case 'last30': {
      const d = new Date(now);
      d.setDate(d.getDate() - 29);
      return { start: fmt(d), end: today };
    }
    case 'thisMonth': {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start: fmt(d), end: today };
    }
    case 'lastMonth': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      return { start: fmt(start), end: fmt(end) };
    }
    default:
      return { start: today, end: today };
  }
};
