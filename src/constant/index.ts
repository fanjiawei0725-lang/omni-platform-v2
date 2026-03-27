// ── 图表配色 ──────────────────────────────────────────────────────────
export const CHART_COLORS = ['#1677FF', '#52C41A', '#FAAD14', '#FF4D4F', '#7B61FF', '#00B96B'];

// ── 指标标签颜色（A/B/C…） ────────────────────────────────────────────
export const METRIC_LABEL_COLORS = [
  '#1677FF', '#52C41A', '#FAAD14', '#FF4D4F', '#7B61FF', '#00B96B', '#13C2C2', '#FA8C16',
];

// ── 时间粒度 ──────────────────────────────────────────────────────────
export const GRANULARITY_OPTIONS = [
  { label: '按小时', value: 'hour' },
  { label: '按天', value: 'day' },
  { label: '按周', value: 'week' },
  { label: '按月', value: 'month' },
] as const;

// ── 快速时间范围 ───────────────────────────────────────────────────────
export const QUICK_RANGES = [
  { label: '今日', value: 'today' },
  { label: '昨日', value: 'yesterday' },
  { label: '近7天', value: 'last7' },
  { label: '近30天', value: 'last30' },
  { label: '本月', value: 'thisMonth' },
  { label: '上月', value: 'lastMonth' },
] as const;

// ── 对比周期 ──────────────────────────────────────────────────────────
export const COMPARE_OPTIONS = [
  { label: '上一周期', value: 'prev' },
  { label: '去年同期', value: 'lastYear' },
  { label: '自定义', value: 'custom' },
] as const;

// ── 图表类型 ──────────────────────────────────────────────────────────
export const CHART_TYPES = {
  LINE: 'line',
  BAR: 'bar',
  AREA: 'area',
  TABLE: 'table',
} as const;

// ── 操作日志类型 ──────────────────────────────────────────────────────
export const OP_LOG_TYPES = {
  QUERY: 'query',
  EXPORT: 'export',
  CREATE: 'create',
  DELETE: 'delete',
  EDIT: 'edit',
  LOGIN: 'login',
  SHARE: 'share',
} as const;

// ── 状态常量 ──────────────────────────────────────────────────────────
export const STATUS = {
  SUCCESS: 'success',
  PENDING: 'pending',
  FAILED: 'failed',
} as const;

// ── 任务状态 ──────────────────────────────────────────────────────────
export const TASK_STATUS = {
  QUEUED: 'queued',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
} as const;

// ── 聚合方式 ──────────────────────────────────────────────────────────
export const AGG_OPTIONS = [
  { label: '总次数', value: 'count' },
  { label: '用户数', value: 'user_count' },
  { label: '人均次数', value: 'avg_per_user' },
  { label: '总和', value: 'sum' },
  { label: '均值', value: 'avg' },
  { label: '最大值', value: 'max' },
  { label: '最小值', value: 'min' },
] as const;

// ── 筛选器操作符 ──────────────────────────────────────────────────────
export const FILTER_OPERATORS = [
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'neq' },
  { label: '包含', value: 'contains' },
  { label: '不包含', value: 'not_contains' },
  { label: '为空', value: 'is_null' },
  { label: '不为空', value: 'not_null' },
] as const;

// ── 属性分类 ──────────────────────────────────────────────────────────
export const PROPERTY_CATEGORIES = [
  { label: '全部', value: 'all' },
  { label: '用户属性', value: 'user' },
  { label: '事件属性', value: 'event' },
  { label: '用户标签', value: 'tag' },
  { label: '用户分群', value: 'segment' },
] as const;
