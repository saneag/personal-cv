import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Hard navigation to /en/ is intentional; images are uploaded assets served by the API.
      '@next/next/no-html-link-for-pages': 'off',
      '@next/next/no-img-element': 'off',
      '@next/next/no-location-assign-relative-destination': 'off',
      // React Compiler-oriented rules: reported for review, not blocking.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/error-boundaries': 'warn',
      'import/no-anonymous-default-export': 'off',
    },
  },
  globalIgnores(['.next/**', 'node_modules/**', '.private/**', 'next-env.d.ts', 'test-results/**']),
]);
