/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1677FF',
        'primary-hover': '#4096FF',
        'primary-dark': '#0958D9',
        'primary-bg': '#E6F4FF',
        success: '#52C41A',
        warning: '#FAAD14',
        error: '#FF4D4F',
        purple: '#7B61FF',
        teal: '#13C2C2',
        'text-primary': '#262626',
        'text-secondary': '#595959',
        'text-tertiary': '#8C8C8C',
        'text-disabled': '#BFBFBF',
        border: '#E8E8E8',
        'border-light': '#F0F0F0',
        'bg-layout': '#F5F5F5',
        'bg-container': '#FAFAFA',
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false, // 避免与 antd 样式冲突
  },
};
