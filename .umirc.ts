import { defineConfig } from '@umijs/max';

export default defineConfig({
  antd: {},
  access: {},
  model: {},
  initialState: {},
  layout: false, // 使用自定义 layout
  tailwindcss: {},
  routes: [
    {
      path: '/login',
      component: './login',
      layout: false,
    },
    {
      path: '/',
      component: '@/layout/index',
      routes: [
        { index: true, redirect: '/dashboard' },
        { path: '/dashboard', component: './dashboard/index' },
        { path: '/analysis', component: './analysis/index' },
        { path: '/user/segment', component: './under-construction/index' },
        { path: '/user/tags', component: './under-construction/index' },
        { path: '/data', component: './under-construction/index' },
        { path: '/settings/permission', component: './under-construction/index' },
        { path: '/account/settings', component: './under-construction/index' },
        { path: '/account/logs', component: './operation-log/index' },
      ],
    },
    { path: '/*', redirect: '/dashboard' },
  ],
  npmClient: 'npm',
});
