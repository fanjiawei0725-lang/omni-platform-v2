import type { UserInfo } from '@/interface';

export async function getInitialState(): Promise<{ userInfo: UserInfo }> {
  return {
    userInfo: {
      name: '张三',
      email: 'zhangsan@omnidata.io',
      role: '管理员',
      workspace: 'Omni DATA 工作区',
    },
  };
}
