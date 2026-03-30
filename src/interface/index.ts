// ────────────────────────────────────────────────────────────────────
// 全局类型定义
// ────────────────────────────────────────────────────────────────────

// ── 公共 ──────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// ── 看板 ──────────────────────────────────────────────────────────────
export interface Dashboard {
  id: string;
  name: string;
  icon: string;
}

export interface MetricCardData {
  title: string;
  value: string | number;
  unit?: string;
  trend: number; // 百分比，正为增长，负为下降
  tooltip?: string;
}

export interface TableRow {
  id: number;
  user: string;
  region: string;
  action: string;
  amount: number;
  status: 'success' | 'pending' | 'failed';
  date: string;
}

// ── 分析 ──────────────────────────────────────────────────────────────
export interface AnalysisEvent {
  id: string;
  name: string;
}

export interface AnalysisProperty {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  category: 'user' | 'event' | 'tag' | 'segment';
}

export interface FilterProperty {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  category: 'user' | 'event';
}

export interface FilterCondition {
  id: string;
  property: string;
  propertyType: 'string' | 'number' | 'date' | 'boolean';
  operator: string;
  value?: string | string[] | number | boolean;
  logic?: 'and' | 'or'; // 与上一条件的关系
}

export interface AnalysisMetric {
  id: string;
  label: string; // A, B, C...
  color: string;
  name: string;
  eventId: string;
  agg: string;
  filters: FilterCondition[];
  showFilter: boolean;
}

export type ChartType = 'line' | 'bar' | 'area' | 'table';
export type Granularity = 'hour' | 'day' | 'week' | 'month';
export type CompareType = 'prev' | 'lastYear' | 'custom' | null;

export interface TimeRange {
  start: string;
  end: string;
  granularity: Granularity;
}

export interface CompareConfig {
  type: CompareType;
  customStart?: string;
  customEnd?: string;
}

export interface AnalysisChartDataPoint {
  date: string;
  [metricId: string]: number | string;
}

export interface FormulaToken {
  type: 'event' | 'operator';
  value: string;
  display: string;
}

// ── 操作日志 ──────────────────────────────────────────────────────────
export interface OperationLog {
  id: number;
  type: string;
  user: string;
  detail: string;
  time: string;
  fullTime: string;
  ip: string;
  status: 'success' | 'failed';
}

// ── 任务队列 ──────────────────────────────────────────────────────────
export interface TaskItem {
  id: string;
  date: string;
  title: string;
  status: 'queued' | 'processing' | 'completed';
  meta: { metrics: number; dateRange: string; groupBy: string };
  createdAt: string;
}

// ── 通知 ──────────────────────────────────────────────────────────────
export interface NotificationItem {
  id: string;
  read: boolean;
  title: string;
  body: string;
  time: string;
}

// ── 全局用户信息 ──────────────────────────────────────────────────────
export interface UserInfo {
  name: string;
  email: string;
  avatar?: string;
  role: string;
  workspace: string;
}
