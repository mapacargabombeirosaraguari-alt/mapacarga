import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'reference/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
