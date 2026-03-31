import { Outlet, useLocation } from '@umijs/max';
import type React from 'react';
import SideNav from './side-nav';
import TopNav from './top-nav';

// ── 需要显示侧边栏的路径 ─────────────────────────────────────────────
const PATHS_WITH_SIDEBAR = ['/dashboard'];

const Layout: React.FC = () => {
  const location = useLocation();
  const showSidebar = PATHS_WITH_SIDEBAR.some((p) => location.pathname.startsWith(p));

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F5F5F5]">
      <TopNav />
      <div className="flex flex-1 overflow-hidden">
        {showSidebar && <SideNav />}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
