const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    settings: {
      'import/resolver': {
        typescript: { project: ['apps/mobile/tsconfig.json', 'packages/core/tsconfig.json', 'supabase/tsconfig.json'] },
      },
    },
  },
  {
    ignores: ['**/dist/', '**/.expo/', '**/expo-env.d.ts'],
  },
]);
