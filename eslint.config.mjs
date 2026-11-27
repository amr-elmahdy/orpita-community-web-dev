import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  { ignores: ['next-env.d.ts', 'out/**', '.next/**', 'tests/**', 'scripts/**', 'node_modules/**'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  // Static export serves pre-sized webp files, so next/image adds nothing here.
  { rules: { '@next/next/no-img-element': 'off' } },
];

export default config;
