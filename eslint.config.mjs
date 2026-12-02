import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const config = [
  { ignores: ['next-env.d.ts', 'out/**', '.next/**', 'tests/**', 'scripts/**', 'node_modules/**', 'public/identity/**'] },
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Static export serves pre-sized webp files, so next/image adds nothing here.
      '@next/next/no-img-element': 'off',
      // New in react-hooks v6 (bundled since Next 16). Our mount effects set state once on
      // purpose: hydration-safe first paint (dashes/skeleton), then real values on the client.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
];

export default config;
