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

// ── 操作日志类型展示配置（标签 + 颜色） ────────────────────────────────
export const OP_LOG_TYPE_CONFIG: Record<string, { label: string; cls: string }> = {
  query:  { label: '查询', cls: 'bg-[#E6F4FF] text-[#1677FF]' },
  export: { label: '导出', cls: 'bg-[#F9F0FF] text-[#722ED1]' },
  create: { label: '创建', cls: 'bg-[#F6FFED] text-[#52C41A]' },
  delete: { label: '删除', cls: 'bg-[#FFF1F0] text-[#FF4D4F]' },
  edit:   { label: '编辑', cls: 'bg-[#FFFBE6] text-[#FAAD14]' },
  login:  { label: '登录', cls: 'bg-[#E6FFFB] text-[#13C2C2]' },
  share:  { label: '分享', cls: 'bg-[#FFF0F6] text-[#EB2F96]' },
};

// ── 操作日志统计卡片 ──────────────────────────────────────────────────
export const STAT_CARDS = [
  { label: '今日操作', value: '128', color: 'text-[#1677FF]' },
  { label: '活跃用户', value: '10',  color: 'text-[#52C41A]' },
  { label: '异常操作', value: '2',   color: 'text-[#FF4D4F]' },
  { label: '导出次数', value: '8',   color: 'text-[#FAAD14]' },
];

// ── 用户筛选下拉选项 ───────────────────────────────────────────────────
export const USER_FILTER_OPTIONS = [
  { label: '全部用户', value: 'all' },
  ...['张三', '李四', '王五', '赵六', '陈七', '周八', '吴九', '郑十'].map((u) => ({
    label: u,
    value: u,
  })),
];

// ── 顶栏导航 Tab 配置 ─────────────────────────────────────────────────
import { ChevronDown } from 'lucide-react';

export type NavTabChild = { key: string; label: string };
export interface NavTab {
  key: string;
  label: string;
  icon: typeof ChevronDown | null;
  children?: NavTabChild[];
}

export const NAV_TABS: NavTab[] = [
  { key: '/dashboard', label: '数据看板', icon: null },
  { key: '/analysis',  label: '分析工具', icon: null },
  {
    key: '/user',
    label: '用户管理',
    icon: ChevronDown,
    children: [
      { key: '/user/segment', label: '用户分群' },
      { key: '/user/tags',    label: '用户标签' },
    ],
  },
  { key: '/data',     label: '数据管理', icon: ChevronDown },
  {
    key: '/settings',
    label: '基础设置',
    icon: ChevronDown,
    children: [{ key: '/settings/permission', label: '权限管理' }],
  },
  {
    key: '/account',
    label: '账户管理',
    icon: ChevronDown,
    children: [
      { key: '/account/settings', label: '账号设置' },
      { key: '/account/logs',     label: '操作日志' },
    ],
  },
];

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

// 不需要值输入的操作符
export const NO_VALUE_OPERATORS = ['is_null', 'not_null'] as const;

// 按属性类型分类的操作符
export const OPERATORS_BY_TYPE = {
  string:  ['eq', 'neq', 'contains', 'not_contains', 'in', 'not_in', 'is_null', 'not_null'],
  number:  ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'is_null', 'not_null'],
  date:    ['before', 'after', 'between', 'is_null', 'not_null'],
  boolean: ['eq'],
} as const;

// 操作符中文标签
export const OPERATOR_LABELS: Record<string, string> = {
  eq: '等于',
  neq: '不等于',
  contains: '包含',
  not_contains: '不包含',
  in: '属于',
  not_in: '不属于',
  gt: '大于',
  gte: '大于等于',
  lt: '小于',
  lte: '小于等于',
  before: '早于',
  after: '晚于',
  between: '介于',
  is_null: '为空',
  not_null: '不为空',
};

// 多值操作符（使用 Tag 输入）
export const MULTI_VALUE_OPERATORS = ['in', 'not_in'] as const;

// ── 属性分类 ──────────────────────────────────────────────────────────
export const PROPERTY_CATEGORIES = [
  { label: '全部', value: 'all' },
  { label: '用户属性', value: 'user' },
  { label: '事件属性', value: 'event' },
] as const;
