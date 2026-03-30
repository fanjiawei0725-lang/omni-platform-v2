import { NAV_TABS, TASK_STATUS } from '@/constant';
import { MOCK_NOTIFICATIONS, MOCK_TASKS } from '@/constant/mock';
import type { NotificationItem, TaskItem } from '@/interface';
import { useLocation, useNavigate } from '@umijs/max';
import { Avatar, Badge, Button, Input } from 'antd';
import {
  Bell,
  ChevronDown,
  HelpCircle,
  ListTodo,
  LogOut,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

// ── OMNI Logo ─────────────────────────────────────────────────────────
const OmniLogo: React.FC = () => (
  <div className="flex items-center gap-2 cursor-pointer select-none">
    <div className="w-8 h-8 rounded-lg bg-[#1677FF] flex items-center justify-center flex-shrink-0">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="7" stroke="white" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="2.5" fill="white" />
        <line
          x1="10"
          y1="3"
          x2="10"
          y2="6"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="10"
          y1="14"
          x2="10"
          y2="17"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="3"
          y1="10"
          x2="6"
          y2="10"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="14"
          y1="10"
          x2="17"
          y2="10"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
    <div className="flex flex-col leading-none">
      <span className="text-[13px] font-bold text-[#262626] tracking-wide">OMNI DATA</span>
      <span className="text-[9px] text-[#8C8C8C] tracking-widest uppercase mt-0.5">
        Analytics Platform
      </span>
    </div>
  </div>
);

// ── 任务状态标签 ──────────────────────────────────────────────────────
const TaskStatusBadge: React.FC<{ status: TaskItem['status'] }> = ({ status }) => {
  const map: Record<string, { label: string; cls: string }> = {
    [TASK_STATUS.QUEUED]: { label: '排队中', cls: 'bg-[#FFF7E6] text-[#D46B08]' },
    [TASK_STATUS.PROCESSING]: { label: '处理中', cls: 'bg-[#E6FFFB] text-[#08979C]' },
    [TASK_STATUS.COMPLETED]: { label: '已完成', cls: 'bg-[#F6FFED] text-[#389E0D]' },
  };
  const { label, cls } = map[status] ?? map[TASK_STATUS.QUEUED];
  return <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${cls}`}>{label}</span>;
};

// ── 任务队列下拉面板 ──────────────────────────────────────────────────
const TaskQueueDropdown: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-[#E8E8E8] z-50 animate-slide-down">
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F0]">
      <span className="font-semibold text-sm text-[#262626]">任务队列</span>
      <Button type="text" size="small" onClick={onClose} className="text-[#8C8C8C] text-xs">
        关闭
      </Button>
    </div>
    <div className="max-h-80 overflow-y-auto divide-y divide-[#F5F5F5]">
      {MOCK_TASKS.map((task) => (
        <div key={task.id} className="px-4 py-3 hover:bg-[#FAFAFA] transition-colors">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="text-[11px] text-[#BFBFBF] mb-0.5">{task.date}</div>
              <div className="text-sm font-medium text-[#262626] truncate">{task.title}</div>
              <div className="text-xs text-[#8C8C8C] mt-1">
                {task.meta.metrics} 个指标 · {task.meta.dateRange} · 按{task.meta.groupBy}
              </div>
            </div>
            <TaskStatusBadge status={task.status} />
          </div>
          <div className="text-[11px] text-[#BFBFBF] mt-1">{task.createdAt}</div>
        </div>
      ))}
    </div>
  </div>
);

// ── 通知下拉面板 ─────────────────────────────────────────────────────
const NotificationDropdown: React.FC<{
  notifications: NotificationItem[];
  onClose: () => void;
}> = ({ notifications, onClose }) => (
  <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-[#E8E8E8] z-50 animate-slide-down">
    <div className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F0]">
      <span className="font-semibold text-sm text-[#262626]">
        通知
        <span className="ml-1 text-xs font-normal text-[#1677FF]">
          ({notifications.filter((n) => !n.read).length} 未读)
        </span>
      </span>
      <Button type="text" size="small" onClick={onClose} className="text-xs text-[#8C8C8C]">
        全部已读
      </Button>
    </div>
    <div className="max-h-80 overflow-y-auto divide-y divide-[#F5F5F5]">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`px-4 py-3 hover:bg-[#FAFAFA] transition-colors flex gap-3 ${!n.read ? 'bg-[#FAFEFF]' : ''}`}
        >
          <div
            className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${!n.read ? 'bg-[#1677FF]' : 'bg-transparent'}`}
          />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-[#262626]">{n.title}</div>
            <div className="text-xs text-[#8C8C8C] mt-0.5 leading-relaxed">{n.body}</div>
            <div className="text-[11px] text-[#BFBFBF] mt-1">{n.time}</div>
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
  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-[#E8E8E8] z-50 animate-slide-down overflow-hidden">
    <div className="px-4 py-3 bg-[#FAFAFA] border-b border-[#F0F0F0]">
      <div className="font-semibold text-sm text-[#262626]">{name}</div>
      <div className="text-xs text-[#8C8C8C] mt-0.5 truncate">{email}</div>
    </div>
    <div className="py-1">
      {[
        { icon: Settings, label: '个人设置' },
        { icon: Users, label: '切换工作区' },
        { icon: HelpCircle, label: '帮助中心' },
      ].map(({ icon: Icon, label }) => (
        <Button
          key={label}
          type="text"
          block
          onClick={onClose}
          icon={<Icon size={13} />}
          className="flex items-center gap-2 px-4 py-2 h-auto text-sm text-[#595959] text-left justify-start rounded-none"
        >
          {label}
        </Button>
      ))}
    </div>
    <div className="border-t border-[#F0F0F0]">
      <Button
        type="text"
        block
        danger
        icon={<LogOut size={13} />}
        className="flex items-center gap-2 px-4 py-2 h-auto text-sm text-left justify-start rounded-none"
      >
        退出登录
      </Button>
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
  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleMenu = (key: string) => setOpenMenu((prev) => (prev === key ? null : key));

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
    <header className="h-12 bg-white border-b border-[#F0F0F0] flex items-center px-4 gap-3 sticky top-0 z-40 shadow-[0_1px_0_#F0F0F0]">
      <OmniLogo />
      <div className="w-px h-5 bg-[#F0F0F0] flex-shrink-0" />

      {/* 主导航 */}
      <nav className="flex items-center flex-1">
        {NAV_TABS.map((tab) => {
          const active = isTabActive(tab);
          const Icon = tab.icon;
          return (
            <div key={tab.key} className="relative h-12 flex items-center">
              <Button
                type="text"
                onClick={() => handleTabClick(tab)}
                className={`flex items-center gap-1 text-sm h-12 px-3 rounded-none transition-colors relative
                  ${active ? 'text-[#1677FF] font-medium' : 'text-[#595959] hover:text-[#262626]'}`}
              >
                {tab.label}
                {Icon && (
                  <Icon size={11} className={active ? 'text-[#1677FF]' : 'text-[#BFBFBF]'} />
                )}
                {/* 底部蓝线激活指示 */}
                {active && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#1677FF] rounded-t" />
                )}
              </Button>
              {/* 子菜单 */}
              {tab.children && openMenu === tab.key && (
                <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-[0_6px_24px_rgba(0,0,0,0.1)] border border-[#E8E8E8] py-1 z-50 min-w-[140px] animate-slide-down">
                  {tab.children.map((child) => (
                    <Button
                      key={child.key}
                      type="text"
                      block
                      onClick={() => {
                        navigate(child.key);
                        setOpenMenu(null);
                      }}
                      className={`text-left text-sm px-3 justify-start h-8 rounded-none ${
                        currentPath.startsWith(child.key)
                          ? 'text-[#1677FF] bg-[#E6F4FF]'
                          : 'text-[#595959]'
                      }`}
                    >
                      {child.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* 右侧工具栏 */}
      <div className="flex items-center gap-1.5">
        {/* 搜索 */}
        <Input
          prefix={<Search size={12} className="text-[#BFBFBF]" />}
          placeholder="搜索..."
          size="small"
          className="w-32 text-xs rounded-md"
        />

        {/* 任务队列 */}
        <div className="relative">
          <Badge
            count={MOCK_TASKS.filter((t) => t.status !== TASK_STATUS.COMPLETED).length}
            size="small"
            offset={[-2, 2]}
          >
            <Button
              type="text"
              icon={<ListTodo size={15} />}
              onClick={() => toggleMenu('task')}
              className="w-8 h-8 flex items-center justify-center text-[#595959]"
            />
          </Badge>
          {openMenu === 'task' && <TaskQueueDropdown onClose={() => setOpenMenu(null)} />}
        </div>

        {/* 通知 */}
        <div className="relative">
          <Badge count={unreadCount} size="small" offset={[-2, 2]}>
            <Button
              type="text"
              icon={<Bell size={15} />}
              onClick={() => toggleMenu('notif')}
              className="w-8 h-8 flex items-center justify-center text-[#595959]"
            />
          </Badge>
          {openMenu === 'notif' && (
            <NotificationDropdown notifications={notifications} onClose={() => setOpenMenu(null)} />
          )}
        </div>

        {/* 用户 */}
        <div className="relative">
          <Button
            type="text"
            onClick={() => toggleMenu('user')}
            className="flex items-center gap-1.5 px-2 h-8 rounded-lg hover:bg-[#F5F5F5]"
          >
            <Avatar size={24} className="bg-[#1677FF] text-[11px] font-semibold flex-shrink-0">
              张
            </Avatar>
            <span className="text-sm text-[#262626]">张三</span>
            <ChevronDown size={11} className="text-[#BFBFBF]" />
          </Button>
          {openMenu === 'user' && (
            <UserMenu name="张三" email="zhangsan@omnidata.io" onClose={() => setOpenMenu(null)} />
          )}
        </div>
      </div>

      {openMenu && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setOpenMenu(null)}
          onKeyDown={(e) => e.key === 'Escape' && setOpenMenu(null)}
        />
      )}
    </header>
  );
};

export default TopNav;
