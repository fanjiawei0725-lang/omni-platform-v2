import { useState } from 'react';
import type { UserInfo } from '@/interface';

const MOCK_USER: UserInfo = {
  name: '张三',
  email: 'zhangsan@omnidata.io',
  role: '管理员',
  workspace: 'Omni DATA 工作区',
};

// ── 全局用户状态 ──────────────────────────────────────────────────────
export default function useGlobalModel() {
  const [userInfo] = useState<UserInfo>(MOCK_USER);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  return { userInfo, activeTab, setActiveTab };
}
