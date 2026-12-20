module.exports = {
  forbidden: [
    {
      name: 'library-not-to-apps',
      severity: 'error',
      from: { path: '^packages/(ui|tokens)/' },
      to: { path: '(^apps/|^@miguelalrendon/demo)' },
    },
    {
      name: 'library-not-to-tooling',
      severity: 'error',
      from: { path: '^packages/ui/src/' },
      to: { path: '^(packages/ui/(tests|e2e)|tests|scripts)/' },
    },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true, dependencyTypesNot: ['type-only'] } },
    { name: 'no-unresolvable', severity: 'error', from: {}, to: { couldNotResolve: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'packages/ui/tsconfig.json' },
    enhancedResolveOptions: { extensions: ['.ts', '.vue', '.js', '.json'] },
    exclude: { path: '(\\.story\\.vue$|/dist/|env[.]d[.]ts$)' },
  },
}
