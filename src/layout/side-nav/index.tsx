import { useModel } from '@umijs/max';
import { Button, Input, Modal } from 'antd';
import { ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

// ── SideNav 主组件 ─────────────────────────────────────────────────────
const SideNav: React.FC = () => {
  const {
    boards,
    sharedBoards,
    activeDashboard,
    setActiveDashboard,
    addBoard,
    renameBoard,
    deleteBoard,
  } = useModel('useDashboardModel');

  const [collapsed, setCollapsed] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [addName, setAddName] = useState('');
  const [renameName, setRenameName] = useState('');
  const [renameId, setRenameId] = useState('');
  const [menuId, setMenuId] = useState<string | null>(null);

  const handleAdd = () => {
    if (addName.trim()) {
      addBoard(addName.trim());
      setAddName('');
      setAddOpen(false);
    }
  };

  const handleRename = () => {
    if (renameName.trim()) {
      renameBoard(renameId, renameName.trim());
      setRenameOpen(false);
    }
  };

  const openRename = (id: string, name: string) => {
    setRenameId(id);
    setRenameName(name);
    setRenameOpen(true);
    setMenuId(null);
  };

  return (
    <>
      <aside
        className={`bg-white border-r border-[#E8E8E8] flex flex-col transition-all duration-200 flex-shrink-0 ${collapsed ? 'w-14' : 'w-56'}`}
      >
        {/* ── 我的看板 ── */}
        <div className="flex-1 overflow-y-auto py-3">
          {!collapsed && (
            <div className="flex items-center justify-between px-3 mb-1">
              <span className="text-xs font-semibold text-[#8C8C8C] uppercase tracking-wide">
                我的看板
              </span>
              <Button
                type="text"
                size="small"
                icon={<Plus size={13} />}
                onClick={() => setAddOpen(true)}
                className="text-[#8C8C8C]"
              />
            </div>
          )}

          {boards.map((board) => (
            <div key={board.id} className="relative">
              {/* 看板行：用 div 避免 button 嵌套 button（非法 HTML） */}
              {/* biome-ignore lint/a11y/useSemanticElements: inner AntD Button prevents using <button> here */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveDashboard(board.id)}
                onKeyDown={(e) => e.key === 'Enter' && setActiveDashboard(board.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors group cursor-pointer
                  ${
                    activeDashboard === board.id
                      ? 'bg-[#E6F4FF] text-[#1677FF]'
                      : 'text-[#595959] hover:bg-[#F5F5F5]'
                  }`}
              >
                <span className="text-base flex-shrink-0">{board.icon}</span>
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left truncate">{board.name}</span>
                    <Button
                      type="text"
                      size="small"
                      icon={<MoreHorizontal size={13} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuId(menuId === board.id ? null : board.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-[#8C8C8C]"
                    />
                  </>
                )}
              </div>

              {/* 操作菜单 */}
              {menuId === board.id && !collapsed && (
                <div className="absolute right-2 top-full mt-0.5 bg-white rounded-lg shadow-xl border border-[#E8E8E8] py-1 z-50 w-28 animate-slide-down">
                  <Button
                    type="text"
                    block
                    icon={<Pencil size={13} />}
                    onClick={() => openRename(board.id, board.name)}
                    className="flex items-center gap-2 px-3 text-sm text-[#595959] text-left"
                  >
                    重命名
                  </Button>
                  <Button
                    type="text"
                    block
                    danger
                    icon={<Trash2 size={13} />}
                    onClick={() => {
                      deleteBoard(board.id);
                      setMenuId(null);
                    }}
                    className="flex items-center gap-2 px-3 text-sm text-left"
                  >
                    删除
                  </Button>
                </div>
              )}
            </div>
          ))}

          {/* ── 共享看板 ── */}
          {!collapsed && (
            <div className="mt-4">
              <div className="px-3 mb-1">
                <span className="text-xs font-semibold text-[#8C8C8C] uppercase tracking-wide">
                  共享看板
                </span>
              </div>
              {sharedBoards.map((board) => (
                <div
                  key={board.id}
                  // biome-ignore lint/a11y/useSemanticElements: consistent pattern with board rows above
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveDashboard(board.id)}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveDashboard(board.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm cursor-pointer
                    ${activeDashboard === board.id ? 'bg-[#E6F4FF] text-[#1677FF]' : 'text-[#8C8C8C] hover:bg-[#F5F5F5]'}`}
                >
                  <span className="text-base">{board.icon}</span>
                  <span className="truncate">{board.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── 折叠按钮 ── */}
        <Button
          type="text"
          block
          onClick={() => setCollapsed(!collapsed)}
          icon={collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          className="h-10 border-t border-[#F0F0F0] rounded-none text-[#8C8C8C]"
        />
      </aside>

      {/* 点击外部关闭菜单 */}
      {menuId && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMenuId(null)}
          onKeyDown={(e) => e.key === 'Escape' && setMenuId(null)}
        />
      )}

      {/* 新增看板 Modal */}
      <Modal
        title="新建看板"
        open={addOpen}
        onOk={handleAdd}
        onCancel={() => setAddOpen(false)}
        okText="创建"
        cancelText="取消"
      >
        <Input
          placeholder="请输入看板名称"
          value={addName}
          onChange={(e) => setAddName(e.target.value)}
          onPressEnter={handleAdd}
          className="mt-2"
        />
      </Modal>

      {/* 重命名 Modal */}
      <Modal
        title="重命名看板"
        open={renameOpen}
        onOk={handleRename}
        onCancel={() => setRenameOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Input
          value={renameName}
          onChange={(e) => setRenameName(e.target.value)}
          onPressEnter={handleRename}
          className="mt-2"
        />
      </Modal>
    </>
  );
};

export default SideNav;
