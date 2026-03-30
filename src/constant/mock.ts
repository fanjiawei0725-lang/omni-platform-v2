import type {
  AnalysisEvent,
  AnalysisProperty,
  Dashboard,
  FilterProperty,
  OperationLog,
  TableRow,
} from '@/interface';

// ── 事件列表 Mock ────────────────────────────────────────────────────
export const MOCK_EVENTS: AnalysisEvent[] = [
  { id: 'app_launch', name: 'App启动' },
  { id: 'home_view', name: '首页浏览' },
  { id: 'product_detail', name: '商品详情页浏览' },
  { id: 'add_to_cart', name: '加入购物车' },
  { id: 'checkout', name: '发起结算' },
  { id: 'order_pay', name: '订单支付' },
  { id: 'order_success', name: '支付成功' },
  { id: 'search', name: '搜索' },
  { id: 'share', name: '分享' },
  { id: 'click_ad', name: '广告点击' },
  { id: 'user_register', name: '用户注册' },
  { id: 'user_login', name: '用户登录' },
  { id: 'profile_view', name: '个人中心浏览' },
  { id: 'setting_click', name: '设置点击' },
];

// ── 属性列表 Mock ────────────────────────────────────────────────────
export const MOCK_PROPERTIES: AnalysisProperty[] = [
  { id: 'region', name: '地区', type: 'string', category: 'user' },
  { id: 'platform', name: '平台', type: 'string', category: 'event' },
  { id: 'age_group', name: '年龄段', type: 'string', category: 'user' },
  { id: 'gender', name: '性别', type: 'string', category: 'user' },
  { id: 'channel', name: '来源渠道', type: 'string', category: 'event' },
  { id: 'device_type', name: '设备类型', type: 'string', category: 'event' },
  { id: 'is_vip', name: '是否VIP', type: 'boolean', category: 'tag' },
  { id: 'ltv', name: 'LTV金额', type: 'number', category: 'tag' },
  { id: 'page_url', name: '页面URL', type: 'string', category: 'event' },
  { id: 'os_version', name: '系统版本', type: 'string', category: 'event' },
  { id: 'high_value', name: '高价值用户', type: 'object', category: 'segment' },
  { id: 'new_user', name: '新用户', type: 'object', category: 'segment' },
  { id: 'churn_risk', name: '流失风险用户', type: 'object', category: 'segment' },
];

// ── 看板列表 Mock ─────────────────────────────────────────────────────
export const MOCK_DASHBOARDS: Dashboard[] = [
  { id: 'overview', name: '概览看板', icon: '📊' },
  { id: 'product', name: '产品使用分析', icon: '📱' },
  { id: 'growth', name: '用户增长指标', icon: '📈' },
  { id: 'funnel', name: '业务转化漏斗', icon: '🔽' },
  { id: 'performance', name: '系统性能监控', icon: '⚡' },
];

export const MOCK_SHARED_DASHBOARDS: Dashboard[] = [
  { id: 'shared_1', name: '月度经营报告', icon: '📋' },
  { id: 'shared_2', name: '用户行为分析', icon: '👥' },
];

// ── 趋势图数据 ────────────────────────────────────────────────────────
export const TREND_DATA = [
  { name: '1月', pv: 42000, uv: 12000, amt: 38000 },
  { name: '2月', pv: 38000, uv: 10500, amt: 31000 },
  { name: '3月', pv: 55000, uv: 15200, amt: 52000 },
  { name: '4月', pv: 61000, uv: 17800, amt: 58000 },
  { name: '5月', pv: 48000, uv: 13400, amt: 44000 },
  { name: '6月', pv: 72000, uv: 21000, amt: 68000 },
  { name: '7月', pv: 68000, uv: 19500, amt: 63000 },
];

// ── 柱状对比数据 ──────────────────────────────────────────────────────
export const COMPARISON_DATA = [
  { name: '业务线A', 销售额: 42000, 利润: 12000, 成本: 30000 },
  { name: '业务线B', 销售额: 35000, 利润: 9000, 成本: 26000 },
  { name: '业务线C', 销售额: 58000, 利润: 18000, 成本: 40000 },
  { name: '业务线D', 销售额: 29000, 利润: 7000, 成本: 22000 },
  { name: '业务线E', 销售额: 63000, 利润: 22000, 成本: 41000 },
];

// ── 饼图地区数据 ──────────────────────────────────────────────────────
export const PROPORTION_DATA = [
  { name: '华东', value: 38520 },
  { name: '华南', value: 25310 },
  { name: '华北', value: 21890 },
  { name: '西南', value: 14320 },
  { name: '华中', value: 11050 },
  { name: '其他', value: 6800 },
];

// ── 漏斗数据 ──────────────────────────────────────────────────────────
export const FUNNEL_DATA = [
  { name: '展现', value: 100000 },
  { name: '点击', value: 42000 },
  { name: '访问', value: 28000 },
  { name: '咨询', value: 12000 },
  { name: '订单', value: 5800 },
];

// ── 热力图数据 ────────────────────────────────────────────────────────
export const HEATMAP_DATA = (() => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const hours = ['0时', '4时', '8时', '12时', '16时', '20时'];
  const data: { x: string; y: string; z: number }[] = [];
  for (const day of days) {
    for (const hour of hours) {
      data.push({ x: day, y: hour, z: Math.floor(Math.random() * 100) });
    }
  }
  return data;
})();

// ── 实时指标数据 ──────────────────────────────────────────────────────
export const REALTIME_DATA = [
  { time: '00:00', v1: 1200, v2: 890 },
  { time: '02:00', v1: 980, v2: 720 },
  { time: '04:00', v1: 760, v2: 540 },
  { time: '06:00', v1: 1540, v2: 1100 },
  { time: '08:00', v1: 3200, v2: 2400 },
  { time: '10:00', v1: 4800, v2: 3600 },
  { time: '12:00', v1: 5100, v2: 3900 },
  { time: '14:00', v1: 4600, v2: 3400 },
  { time: '16:00', v1: 5200, v2: 4100 },
  { time: '18:00', v1: 4900, v2: 3700 },
];

// ── 数据表格数据 ──────────────────────────────────────────────────────
export const TABLE_DATA: TableRow[] = [
  {
    id: 1,
    user: '张三',
    region: '华东',
    action: '商品购买',
    amount: 1280,
    status: 'success',
    date: '2026-03-27 14:32',
  },
  {
    id: 2,
    user: '李四',
    region: '华南',
    action: '会员续费',
    amount: 299,
    status: 'pending',
    date: '2026-03-27 13:18',
  },
  {
    id: 3,
    user: '王五',
    region: '华北',
    action: '广告点击',
    amount: 0,
    status: 'success',
    date: '2026-03-27 12:45',
  },
  {
    id: 4,
    user: '赵六',
    region: '西南',
    action: '订单退款',
    amount: -580,
    status: 'failed',
    date: '2026-03-27 11:20',
  },
  {
    id: 5,
    user: '陈七',
    region: '华中',
    action: '商品购买',
    amount: 3680,
    status: 'success',
    date: '2026-03-27 10:05',
  },
];

// ── 操作日志数据 ──────────────────────────────────────────────────────
export const OP_LOG_DATA: OperationLog[] = [
  {
    id: 1,
    type: 'query',
    user: '张三',
    detail: '查询事件分析：App启动，近30天',
    time: '14:32',
    fullTime: '2026-03-27 14:32:18',
    ip: '192.168.1.101',
    status: 'success',
  },
  {
    id: 2,
    type: 'export',
    user: '李四',
    detail: '导出用户增长报告 (XLSX)',
    time: '14:15',
    fullTime: '2026-03-27 14:15:02',
    ip: '10.0.0.25',
    status: 'success',
  },
  {
    id: 3,
    type: 'create',
    user: '王五',
    detail: '新建看板：Q1业务分析',
    time: '13:58',
    fullTime: '2026-03-27 13:58:44',
    ip: '192.168.1.88',
    status: 'success',
  },
  {
    id: 4,
    type: 'delete',
    user: '赵六',
    detail: '删除分群：测试分群001',
    time: '13:40',
    fullTime: '2026-03-27 13:40:31',
    ip: '172.16.0.5',
    status: 'success',
  },
  {
    id: 5,
    type: 'edit',
    user: '陈七',
    detail: '修改权限：数据分析师角色',
    time: '13:22',
    fullTime: '2026-03-27 13:22:09',
    ip: '192.168.1.200',
    status: 'failed',
  },
  {
    id: 6,
    type: 'login',
    user: '张三',
    detail: '用户登录系统',
    time: '09:01',
    fullTime: '2026-03-27 09:01:55',
    ip: '192.168.1.101',
    status: 'success',
  },
  {
    id: 7,
    type: 'share',
    user: '李四',
    detail: '分享看板：月度经营报告',
    time: '08:45',
    fullTime: '2026-03-27 08:45:23',
    ip: '10.0.0.25',
    status: 'success',
  },
  {
    id: 8,
    type: 'query',
    user: '周八',
    detail: '查询漏斗分析：用户购买转化',
    time: '08:30',
    fullTime: '2026-03-27 08:30:11',
    ip: '192.168.1.55',
    status: 'success',
  },
  {
    id: 9,
    type: 'export',
    user: '吴九',
    detail: '导出操作日志 (CSV)',
    time: '前天',
    fullTime: '2026-03-26 16:22:45',
    ip: '10.0.0.88',
    status: 'failed',
  },
  {
    id: 10,
    type: 'create',
    user: '郑十',
    detail: '新建用户标签：高价值用户',
    time: '前天',
    fullTime: '2026-03-26 14:10:30',
    ip: '192.168.2.1',
    status: 'success',
  },
  {
    id: 11,
    type: 'edit',
    user: '张三',
    detail: '修改看板布局：概览看板',
    time: '前天',
    fullTime: '2026-03-26 11:08:22',
    ip: '192.168.1.101',
    status: 'success',
  },
  {
    id: 12,
    type: 'login',
    user: '李四',
    detail: '用户登录系统',
    time: '前天',
    fullTime: '2026-03-26 09:00:15',
    ip: '10.0.0.25',
    status: 'success',
  },
  {
    id: 13,
    type: 'delete',
    user: '王五',
    detail: '删除指标：测试指标A',
    time: '3天前',
    fullTime: '2026-03-25 17:45:09',
    ip: '192.168.1.88',
    status: 'success',
  },
  {
    id: 14,
    type: 'query',
    user: '赵六',
    detail: '查询实时数据：商品详情页浏览',
    time: '3天前',
    fullTime: '2026-03-25 15:30:00',
    ip: '172.16.0.5',
    status: 'success',
  },
  {
    id: 15,
    type: 'share',
    user: '陈七',
    detail: '分享分析图表：用户增长趋势',
    time: '3天前',
    fullTime: '2026-03-25 14:12:37',
    ip: '192.168.1.200',
    status: 'success',
  },
  {
    id: 16,
    type: 'export',
    user: '周八',
    detail: '导出用户分群名单 (CSV)',
    time: '3天前',
    fullTime: '2026-03-25 10:58:44',
    ip: '192.168.1.55',
    status: 'success',
  },
  {
    id: 17,
    type: 'create',
    user: '吴九',
    detail: '新建事件分析：注册转化',
    time: '4天前',
    fullTime: '2026-03-24 16:22:11',
    ip: '10.0.0.88',
    status: 'success',
  },
  {
    id: 18,
    type: 'edit',
    user: '郑十',
    detail: '修改用户标签：流失风险用户',
    time: '4天前',
    fullTime: '2026-03-24 14:05:33',
    ip: '192.168.2.1',
    status: 'failed',
  },
  {
    id: 19,
    type: 'login',
    user: '张三',
    detail: '用户登录系统',
    time: '4天前',
    fullTime: '2026-03-24 09:00:02',
    ip: '192.168.1.101',
    status: 'success',
  },
  {
    id: 20,
    type: 'query',
    user: '李四',
    detail: '查询留存分析：7日留存率',
    time: '4天前',
    fullTime: '2026-03-24 08:45:50',
    ip: '10.0.0.25',
    status: 'success',
  },
];

// ── 任务队列 Mock ──────────────────────────────────────────────────────
export const MOCK_TASKS = [
  {
    id: 't1',
    date: '2026-03-27',
    title: '事件分析：App启动 × 商品详情页浏览',
    status: 'processing' as const,
    meta: { metrics: 2, dateRange: '近30天', groupBy: '地区' },
    createdAt: '14:30:22',
  },
  {
    id: 't2',
    date: '2026-03-27',
    title: '用户增长指标导出报告',
    status: 'queued' as const,
    meta: { metrics: 5, dateRange: '本月', groupBy: '渠道' },
    createdAt: '14:28:15',
  },
  {
    id: 't3',
    date: '2026-03-26',
    title: '漏斗分析：购买转化',
    status: 'completed' as const,
    meta: { metrics: 4, dateRange: '近7天', groupBy: '平台' },
    createdAt: '昨天 16:10',
  },
];

// ── 通知 Mock ─────────────────────────────────────────────────────────
export const MOCK_NOTIFICATIONS = [
  {
    id: 'n1',
    read: false,
    title: '数据更新完成',
    body: '概览看板数据已更新至 2026-03-27 14:00',
    time: '刚刚',
  },
  {
    id: 'n2',
    read: false,
    title: '任务完成通知',
    body: '「漏斗分析：购买转化」已执行完成，可查看结果',
    time: '10分钟前',
  },
  {
    id: 'n3',
    read: true,
    title: '系统维护公告',
    body: '系统将于今晚 02:00–04:00 进行例行维护，期间服务不可用',
    time: '1小时前',
  },
];

export const MOCK_FILTER_PROPERTIES: FilterProperty[] = [
  { key: 'device_id', label: '设备ID', type: 'string', category: 'user' },
  { key: 'country', label: '国家', type: 'string', category: 'user' },
  { key: 'install_time', label: 'install_time', type: 'date', category: 'user' },
  { key: 'install_ver', label: 'install_ver', type: 'string', category: 'user' },
  { key: 'is_test_user', label: '是否测试用户', type: 'boolean', category: 'user' },
  { key: 'afid', label: 'afid', type: 'string', category: 'event' },
  { key: 'platform', label: '平台', type: 'string', category: 'event' },
  { key: 'ltv', label: 'LTV金额', type: 'number', category: 'user' },
];
