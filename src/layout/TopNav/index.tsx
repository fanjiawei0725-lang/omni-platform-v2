import React, { useState } from 'react';
import { useNavigate, useLocation } from '@umijs/max';
import { Badge, Avatar, Input } from 'antd';
import { Bell, Search, ListTodo, ChevronDown, Settings, HelpCircle, LogOut, Users, Database, BarChart2 } from 'lucide-react';
import { MOCK_TASKS, MOCK_NOTIFICATIONS } from '@/constant/mock';
import type { TaskItem, NotificationItem } from '@/interface';
import { TASK_STATUS } from '@/constant';
import styles from './TopNav.module.less';

// ── 导航 Tab 配置 ────────────────────────────────────────────────────
const NAV_TABS = [
  { key: '/dashboard', label: '数据看板', icon: null },
  { key: '/analysis', label: '分析工具', icon: null },
  {
    key: '/user',
    label: '用户管理',
    icon: ChevronDown,
    children: [
      { key: '/user/segment', label: '用户分群' },
      { key: '/user/tags', label: '用户标签' },
    ],
  },
  {
    key: '/data',
    label: '数据管理',
    icon: ChevronDown,
  },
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
      { key: '/account/logs', label: '操作日志' },
    ],
  },
];

// ── OMNI Logo SVG ─────────────────────────────────────────────────────
const OmniLogo: React.FC = () => (
  <div className="flex items-center gap-2 cursor-pointer select-none">
    <div className="w-8 h-8 rounded-lg bg-[#1F1F1F] flex items-center justify-center relative flex-shrink-0">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="11" cy="11" r="9" stroke="#4096FF" strokeWidth="1.5" />
        <circle cx="11" cy="11" r="3" fill="#1677FF" />
        <line x1="11" y1="2" x2="11" y2="5" stroke="#4096FF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="11" y1="17" x2="11" y2="20" stroke="#4096FF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="2" y1="11" x2="5" y2="11" stroke="#4096FF" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="17" y1="11" x2="20" y2="11" stroke="#4096FF" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
    <div>
      <span className="text-[15px] font-bold text-[#1F1F1F] leading-none">OMNI</span>
      <span className="text-[11px] font-semibold text-[#1677FF] ml-1 leading-none">DATA</span>
    </div>
  </div>
);

// ── 任务状态徽标 ──────────────────────────────────────────────────────
const TaskStatusBadge: React.FC<{ status: TaskItem['status'] }> = ({ status }) => {
  const map: Record<string, { label: string; cls: string }> = {
    [TASK_STATUS.QUEUED]: { label: '排队中', cls: 'bg-[#FFF7E6] text-[#D46B08]' },
    [TASK_STATUS.PROCESSING]: { label: '处理中', cls: 'bg-[#E6FFFB] text-[#08979C]' },
    [TASK_STATUS.COMPLETED]: { label: '已完成', cls: 'bg-[#F6FFED] text-[#389E0D]' },
  };
  const { label, cls } = map[status] ?? map[TASK_STATUS.QUEUED];
  return (
    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${cls}`}>{label}</span>
  );
};

// ── 任务队列下拉 ──────────────────────────────────────────────────────
const TaskQueueDropdown: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="absolute right-0 top-full mt-2 w-[380px] bg-white rounded-xl shadow-xl border border-[#E8E8E8] z-50 animate-slide-down">
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F0]">
      <span className="font-semibold text-sm text-[#262626]">任务队列</span>
      <button onClick={onClose} className="text-[#8C8C8C] hover:text-[#262626] text-xs cursor-pointer">关闭</button>
    </div>
    <div className="max-h-80 overflow-y-auto">
      {MOCK_TASKS.map((task) => (
        <div key={task.id} className="px-4 py-3 border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="text-xs text-[#8C8C8C] mb-1">{task.date}</div>
              <div className="text-sm font-medium text-[#262626] truncate">{task.title}</div>
              <div className="text-xs text-[#8C8C8C] mt-1">
                {task.meta.metrics}个指标 · {task.meta.dateRange} · 按{task.meta.groupBy}
              </div>
            </div>
            <TaskStatusBadge status={task.status} />
          </div>
          <div className="text-xs text-[#BFBFBF] mt-1">{task.createdAt}</div>
        </div>
      ))}
    </div>
  </div>
);

// ── 通知下拉 ─────────────────────────────────────────────────────────
const NotificationDropdown: React.FC<{ notifications: NotificationItem[]; onClose: () => void }> = ({
  notifications,
  onClose,
}) => (
  <div className="absolute right-0 top-full mt-2 w-[340px] bg-white rounded-xl shadow-xl border border-[#E8E8E8] z-50 animate-slide-down">
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F0]">
      <span className="font-semibold text-sm text-[#262626]">
        通知 <span className="text-[#1677FF]">({notifications.filter((n) => !n.read).length})</span>
      </span>
      <button onClick={onClose} className="text-[#8C8C8C] hover:text-[#262626] text-xs cursor-pointer">全部已读</button>
    </div>
    <div className="max-h-80 overflow-y-auto">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`px-4 py-3 border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA] flex gap-3 ${!n.read ? 'bg-[#FAFEFF]' : ''}`}
        >
          {!n.read && <div className="w-2 h-2 rounded-full bg-[#1677FF] flex-shrink-0 mt-1.5" />}
          {n.read && <div className="w-2 h-2 flex-shrink-0" />}
          <div>
            <div className="text-sm font-medium text-[#262626]">{n.title}</div>
            <div className="text-xs text-[#8C8C8C] mt-0.5">{n.body}</div>
            <div className="text-xs text-[#BFBFBF] mt-1">{n.time}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ── 用户菜单 ──────────────────────────────────────────────────────────
const UserMenu: React.FC<{ name: string; email: string; onClose: () => void }> = ({
  name,
  email,
  onClose,
}) => (
  <div className="absolute right-0 top-full mt-2 w-[220px] bg-white rounded-xl shadow-xl border border-[#E8E8E8] z-50 animate-slide-down">
    <div className="px-4 py-3 border-b border-[#F0F0F0]">
      <div className="font-semibold text-sm text-[#262626]">{name}</div>
      <div className="text-xs text-[#8C8C8C] mt-0.5">{email}</div>
    </div>
    {[
      { icon: Settings, label: '个人设置' },
      { icon: Users, label: '切换工作区' },
      { icon: HelpCircle, label: '帮助中心' },
    ].map(({ icon: Icon, label }) => (
      <button
        key={label}
        onClick={onClose}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#595959] hover:bg-[#F5F5F5] cursor-pointer"
      >
        <Icon size={14} />
        {label}
      </button>
    ))}
    <div className="border-t border-[#F0F0F0] mt-1">
      <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#FF4D4F] hover:bg-[#FFF1F0] cursor-pointer">
        <LogOut size={14} />
        退出登录
      </button>
    </div>
  </div>
);

// ── TopNav 主组件 ─────────────────────────────────────────────────────
const TopNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [notifications] = useState(MOCK_NOTIFICATIONS);

  const currentPath = location.pathname;

  const toggleMenu = (key: string) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const handleTabClick = (tab: (typeof NAV_TABS)[0]) => {
    if (tab.children) {
      toggleMenu(tab.key);
    } else {
      navigate(tab.key);
      setOpenMenu(null);
    }
  };

  const isTabActive = (tab: (typeof NAV_TABS)[0]) => {
    if (tab.children) return tab.children.some((c) => currentPath.startsWith(c.key));
    return currentPath.startsWith(tab.key);
  };

  return (
    <header className="h-12 bg-white border-b border-[#E8E8E8] flex items-center px-4 gap-4 sticky top-0 z-40">
      {/* Logo */}
      <OmniLogo />

      {/* 主导航 */}
      <nav className="flex items-center gap-1 flex-1 ml-2">
        {NAV_TABS.map((tab) => {
          const active = isTabActive(tab);
          const Icon = tab.icon;
          return (
            <div key={tab.key} className="relative">
              <button
                onClick={() => handleTabClick(tab)}
                className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-md transition-colors cursor-pointer
                  ${active ? 'text-[#1677FF] bg-[#E6F4FF]' : 'text-[#595959] hover:text-[#262626] hover:bg-[#F5F5F5]'}`}
              >
                {tab.label}
                {Icon && <Icon size={12} className={active ? 'text-[#1677FF]' : 'text-[#BFBFBF]'} />}
              </button>
              {/* 子菜单 */}
              {tab.children && openMenu === tab.key && (
                <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl border border-[#E8E8E8] py-1 z-50 min-w-[130px] animate-slide-down">
                  {tab.children.map((child) => (
                    <button
                      key={child.key}
                      onClick={() => { navigate(child.key); setOpenMenu(null); }}
                      className={`w-full text-left px-4 py-2 text-sm cursor-pointer
                        ${currentPath.startsWith(child.key) ? 'text-[#1677FF] bg-[#E6F4FF]' : 'text-[#595959] hover:bg-[#F5F5F5]'}`}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* 右侧工具栏 */}
      <div className="flex items-center gap-2">
        {/* 搜索 */}
        <Input
          prefix={<Search size={13} className="text-[#BFBFBF]" />}
          placeholder="搜索..."
          size="small"
          className="w-36 text-sm"
        />

        {/* 任务队列 */}
        <div className="relative">
          <Badge count={2} size="small">
            <button
              onClick={() => toggleMenu('task')}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F5F5F5] text-[#595959] cursor-pointer"
            >
              <ListTodo size={16} />
            </button>
          </Badge>
          {openMenu === 'task' && (
            <TaskQueueDropdown onClose={() => setOpenMenu(null)} />
          )}
        </div>

        {/* 通知 */}
        <div className="relative">
          <Badge count={notifications.filter((n) => !n.read).length} size="small">
            <button
              onClick={() => toggleMenu('notif')}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F5F5F5] text-[#595959] cursor-pointer"
            >
              <Bell size={16} />
            </button>
          </Badge>
          {openMenu === 'notif' && (
            <NotificationDropdown notifications={notifications} onClose={() => setOpenMenu(null)} />
          )}
        </div>

        {/* 用户头像 */}
        <div className="relative">
          <button
            onClick={() => toggleMenu('user')}
            className="flex items-center gap-1.5 cursor-pointer hover:bg-[#F5F5F5] rounded-lg px-2 py-1"
          >
            <Avatar size={26} className="bg-[#1677FF] text-xs font-medium">张</Avatar>
            <span className="text-sm text-[#595959]">张三</span>
            <ChevronDown size={12} className="text-[#BFBFBF]" />
          </button>
          {openMenu === 'user' && (
            <UserMenu
              name="张三"
              email="zhangsan@omnidata.io"
              onClose={() => setOpenMenu(null)}
            />
          )}
        </div>
      </div>

      {/* 点击遮罩关闭 */}
      {openMenu && (
        <div className="fixed inset-0 z-30" onClick={() => setOpenMenu(null)} />
      )}
    </header>
  );
};

export default TopNav;
