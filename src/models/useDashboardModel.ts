import { MOCK_DASHBOARDS, MOCK_SHARED_DASHBOARDS } from '@/constant/mock';
import type { Dashboard } from '@/interface';
import { useCallback, useState } from 'react';

// ── 看板全局状态 ───────────────────────────────────────────────────────
export default function useDashboardModel() {
  const [boards, setBoards] = useState<Dashboard[]>(MOCK_DASHBOARDS);
  const [activeDashboard, setActiveDashboard] = useState<string>('overview');

  const addBoard = useCallback((name: string) => {
    const newBoard: Dashboard = {
      id: `board_${Date.now()}`,
      name,
      icon: '📊',
    };
    setBoards((prev) => [...prev, newBoard]);
  }, []);

  const renameBoard = useCallback((id: string, name: string) => {
    setBoards((prev) => prev.map((b) => (b.id === id ? { ...b, name } : b)));
  }, []);

  const deleteBoard = useCallback((id: string) => {
    setBoards((prev) => prev.filter((b) => b.id !== id));
    setActiveDashboard((prev) => (prev === id ? 'overview' : prev));
  }, []);

  return {
    boards,
    sharedBoards: MOCK_SHARED_DASHBOARDS,
    activeDashboard,
    setActiveDashboard,
    addBoard,
    renameBoard,
    deleteBoard,
  };
}
