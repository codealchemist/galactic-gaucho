import { resolve } from 'node:path'
import { ESLint } from 'eslint'
import { expect, test } from 'vitest'
import ts from 'typescript'
import config from '../vitest.config'

const lint = new ESLint()
test.each([
  ['sim', 'import "three"'],
  ['sim', 'import "preact/hooks"'],
  ['sim', 'import "@dimforge/rapier3d"'],
  ['sim', 'import "../protocol/codec"'],
  ['sim', 'import "../../netlify/functions/rooms"'],
  ['sim', 'import("../client/render/scene")'],
  ['protocol', 'export * from "../client/render/scene"'],
  ['protocol', 'import "../sim/world"'],
  ['sim', 'Date.now()'],
  ['sim', 'Math.random()'],
  ['client/ui', 'const Page = () => <h1>Welcome</h1>'],
  ['client/ui', 'const Page = () => <img alt="Welcome" />'],
  ['client/ui', 'const Page = () => <p>{"Welcome"}</p>'],
])('lint rejects %s code %s', async (area, source) => {
  const [report] = await lint.lintText(source, { filePath: 'src/' + area + '/bad.tsx' })
  expect(report.messages.some(m => ['game/boundaries', 'game/translated', 'no-restricted-properties'].includes(m.ruleId ?? ''))).toBe(true)
})

test.each(['sim', 'protocol'])('%s has no browser globals', area => {
  expect(config.test?.environment).toBe('node')
  expect(typeof window).toBe('undefined')
  const dir = resolve('src', area)
  const { config: json } = ts.readConfigFile(dir + '/tsconfig.json', ts.sys.readFile)
  const { options, fileNames } = ts.parseJsonConfigFileContent(json, ts.sys, dir)
  const host = ts.createCompilerHost(options)
  const read = host.getSourceFile
  const probe = dir + '/probe.ts'
  host.getSourceFile = (path, ...args) => path === probe ? ts.createSourceFile(path, 'window.alert(document.title)', args[0]) : read(path, ...args)
  const program = ts.createProgram([...fileNames, probe], options, host)
  const diagnostics = program.getSemanticDiagnostics(program.getSourceFile(probe))
  expect(diagnostics.map(d => d.messageText).join(' ')).toMatch(/'window'.*'document'/)
})

test('both catalogs cover every welcome key', async () => {
  const { default: en } = await import('../src/client/i18n/en.json')
  const { default: es } = await import('../src/client/i18n/es.json')
  const keys = ['en', 'es', 'language', 'scene', 'tagline', 'title']
  for (const catalog of [en, es]) {
    expect(Object.keys(catalog).sort()).toEqual(keys)
    expect(Object.values(catalog).every(text => text.trim())).toBe(true)
  }
})
