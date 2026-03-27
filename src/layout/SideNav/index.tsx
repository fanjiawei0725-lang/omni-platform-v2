import React, { useState } from 'react';
import { Input, Modal } from 'antd';
import { Plus, MoreHorizontal, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useModel } from '@umijs/max';

// ── SideNav 主组件 ─────────────────────────────────────────────────────
const SideNav: React.FC = () => {
  const { boards, sharedBoards, activeDashboard, setActiveDashboard, addBoard, renameBoard, deleteBoard } =
    useModel('useDashboardModel');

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
              <button
                onClick={() => setAddOpen(true)}
                className="w-5 h-5 flex items-center justify-center rounded hover:bg-[#F0F0F0] text-[#8C8C8C] cursor-pointer"
              >
                <Plus size={13} />
              </button>
            </div>
          )}

          {boards.map((board) => (
            <div key={board.id} className="relative">
              <button
                onClick={() => setActiveDashboard(board.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors group cursor-pointer
                  ${activeDashboard === board.id
                    ? 'bg-[#E6F4FF] text-[#1677FF]'
                    : 'text-[#595959] hover:bg-[#F5F5F5]'
                  }`}
              >
                <span className="text-base flex-shrink-0">{board.icon}</span>
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left truncate">{board.name}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setMenuId(menuId === board.id ? null : board.id); }}
                      className="opacity-0 group-hover:opacity-100 w-5 h-5 flex items-center justify-center rounded hover:bg-[#E0E0E0] cursor-pointer"
                    >
                      <MoreHorizontal size={13} />
                    </button>
                  </>
                )}
              </button>

              {/* 操作菜单 */}
              {menuId === board.id && !collapsed && (
                <div className="absolute right-2 top-full mt-0.5 bg-white rounded-lg shadow-xl border border-[#E8E8E8] py-1 z-50 w-28 animate-slide-down">
                  <button
                    onClick={() => openRename(board.id, board.name)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#595959] hover:bg-[#F5F5F5] cursor-pointer"
                  >
                    <Pencil size={13} /> 重命名
                  </button>
                  <button
                    onClick={() => { deleteBoard(board.id); setMenuId(null); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#FF4D4F] hover:bg-[#FFF1F0] cursor-pointer"
                  >
                    <Trash2 size={13} /> 删除
                  </button>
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
                <button
                  key={board.id}
                  onClick={() => setActiveDashboard(board.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm cursor-pointer
                    ${activeDashboard === board.id ? 'bg-[#E6F4FF] text-[#1677FF]' : 'text-[#8C8C8C] hover:bg-[#F5F5F5]'}`}
                >
                  <span className="text-base">{board.icon}</span>
                  <span className="truncate">{board.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── 折叠按钮 ── */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center h-10 border-t border-[#F0F0F0] text-[#8C8C8C] hover:bg-[#F5F5F5] cursor-pointer"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      {/* 点击外部关闭菜单 */}
      {menuId && <div className="fixed inset-0 z-40" onClick={() => setMenuId(null)} />}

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
