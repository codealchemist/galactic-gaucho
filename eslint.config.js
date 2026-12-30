import path from 'node:path'
import tseslint from 'typescript-eslint'

const boundaries = {
  create(context) {
    const file = path.relative(process.cwd(), context.filename).split(path.sep).join('/')
    const area = file.split('/')[1]
    function check(node) {
      const spec = node?.value
      if (area === 'sim' && spec === '@dimforge/rapier3d-compat') return
      if (file.endsWith('.test.ts') && spec === 'vitest') return
      if (typeof spec === 'string' && spec.startsWith('.')) {
        const target = path.posix.join(path.posix.dirname(file), spec)
        if (target.startsWith('src/' + area + '/') || target.startsWith('src/shared/')) return
      }
      context.report({ node, message: 'Import outside ' + area + ' boundary' })
    }
    return {
      ImportDeclaration: node => check(node.source),
      ImportExpression: node => check(node.source),
      ExportAllDeclaration: node => check(node.source),
      ExportNamedDeclaration(node) { if (node.source) check(node.source) },
      TSImportType: node => check(node.source ?? node.argument),
    }
  },
}

const translated = {
  create(context) {
    function check(node) {
      if (node.type === 'Literal' && typeof node.value !== 'string') return
      if (node.type !== 'TemplateLiteral' && !node.value.trim()) return
      const parent = node.parent
      if (parent.type === 'ImportDeclaration' || parent.type === 'TSLiteralType') return
      if (parent.type === 'CallExpression' && parent.callee.name === 't') return
      if (parent.type === 'JSXAttribute' && /^(class|className|id|role|type|src|lang|aria-hidden|viewBox|fill|stroke|points|d)$/.test(parent.name.name)) return
      context.report({ node, message: 'Use an i18next key for UI text' })
    }
    return { JSXText: check, Literal: check, TemplateLiteral: check }
  },
}

export default [
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx,js,jsx}'],
    plugins: { game: { rules: { boundaries, translated } } },
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  {
    files: ['src/{sim,protocol,shared}/**/*.{ts,tsx,js,jsx}'],
    rules: {
      'game/boundaries': 'error',
      'no-restricted-properties': ['error',
        { object: 'Math', property: 'random' }, { object: 'Date', property: 'now' }],
    },
  },
  { files: ['src/client/ui/**/*.{ts,tsx,js,jsx}'], rules: { 'game/translated': 'error' } },
]
