// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  prettierRecommended,
  {
    ignores: ['dist/*', 'archive/*', 'store/*', 'design/*', 'coverage/*', 'supabase/functions/*/index.ts'],
  },
  {
    rules: {
      'react-hooks/exhaustive-deps': 'error',
      // React Native'da JSX matni HTML emas; o'zbek imlosida apostrof (o', g') juda ko'p uchraydi
      'react/no-unescaped-entities': 'off',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
]);
