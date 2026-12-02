import type { Config } from 'tailwindcss';
export default { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { ink: '#102A43', mint: '#B9F3D2', canvas: '#F5F7F8' }, boxShadow: { soft: '0 12px 35px rgba(16,42,67,.07)' } } }, plugins: [] } satisfies Config;
