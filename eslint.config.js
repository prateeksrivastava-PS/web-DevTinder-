import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// Apply JavaScript, React Hooks, and Fast Refresh rules to browser JS/JSX.
export default defineConfig([
  // Vite output is generated code and should not be linted as source.
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    // Use the recommended rulesets for JavaScript, Hooks, and Vite React.
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      // These files execute in the browser and use JSX syntax.
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
])
