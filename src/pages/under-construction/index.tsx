import UnderConstruction from '@/components/under-construction';
import { useLocation } from '@umijs/max';
import type React from 'react';

const PAGE_NAMES: Record<string, string> = {
  '/user/segment': '用户分群',
  '/user/tags': '用户标签',
  '/data': '数据管理',
  '/settings/permission': '权限管理',
  '/account/settings': '账号设置',
};

const UnderConstructionPage: React.FC = () => {
  const location = useLocation();
  const title = PAGE_NAMES[location.pathname] ?? '功能建设中';
  return (
    <div className="p-6 h-full">
      <UnderConstruction title={title} />
    </div>
  );
};

export default UnderConstructionPage;
