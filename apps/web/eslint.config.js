import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const TESTS = ['**/__tests__/**', 'src/test/**', 'tests/**']

/** Which folders a folder may not use. The outer ones know the inner ones, never the other way round. */
const layer = (folder, ...outer) => ({
  files: [`src/${folder}/**/*.{ts,tsx}`],
  ignores: TESTS,
  rules: {
    '@typescript-eslint/no-restricted-imports': ['error', {
      paths: folder === 'lib' ? [] : [{ name: 'axios', message: 'Use api or publicApi from "@/lib/axios".', allowTypeImports: true }],
      patterns: outer.length === 0 ? [] : [{ group: outer.map((name) => `@/${name}/**`), message: `src/${folder} does not depend on this folder.` }],
    }],
  },
})

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  },

  layer('lib', 'services', 'hooks', 'contexts', 'components', 'pages'),
  layer('services', 'hooks', 'contexts', 'components', 'pages'),
  layer('hooks', 'components', 'pages'),
  layer('contexts', 'components', 'pages'),
  layer('components', 'pages'),
  layer('pages'),

  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/lib/**', ...TESTS],
    rules: {
      'no-restricted-syntax': ['error',
        {
          selector: 'Property[key.name="queryKey"] > ArrayExpression, CallExpression[callee.property.name=/QueryData$/] > ArrayExpression',
          message: 'Take the key from "@/lib/queryKeys", so that every place that refreshes this data finds it.',
        },
        {
          selector: 'CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/], MemberExpression[object.name="Intl"]',
          message: 'Use a function of "@/lib/format", so that dates and numbers look the same everywhere.',
        },
        {
          selector: 'CallExpression[callee.property.name="slice"] > MemberExpression.callee > CallExpression.object[callee.property.name="toISOString"]',
          message: 'This is the day in UTC. Use toDateInputValue, toDateTimeInputValue or todayDateInput of "@/lib/format".',
        },
      ],
    },
  },
  {
    files: ['src/{pages,components,hooks}/**/*.{ts,tsx}'],
    ignores: TESTS,
    rules: {
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: TESTS,
    rules: {
      'react-refresh/only-export-components': 'off',
      // Tests keep what a hook returned in a variable to act on it from outside.
      'react-hooks/globals': 'off',
    },
  },
])
