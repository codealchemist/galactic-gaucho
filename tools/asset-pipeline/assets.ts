import { existsSync, copyFileSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

export function prepareAssets(root: string, requireStills: boolean) {
  const docs = readFileSync(join(root, 'docs/assets.md'), 'utf8')
  const output = join(root, 'public/assets')
  const models = join(root, 'assets-src/kenney-nature-kit/models')
  const sources = new Map<string, string>()
  for (const name of readdirSync(models)) sources.set(name, join(models, name))
  const fonts = ['alfa-slab-one', 'nunito']
  for (const font of fonts) {
    const dir = join(root, 'node_modules/@fontsource', font)
    for (const weight of font === 'nunito' ? [700, 800] : [400]) {
      const name = font + '-latin-' + weight + '-normal.woff2'
      sources.set(name, join(dir, 'files', name))
    }
  }
  mkdirSync(output, { recursive: true })
  const stills = ['welcome.jpg', 'welcome-portrait.jpg']
  const allowed = new Set([...sources.values(), ...Array.from(sources.keys(), name => join(output, name)),
    ...stills.map(name => join(root, 'public', name)), join(output, 'manifest.json'),
    ...fonts.map(font => join(output, font + '-LICENSE.txt'))])
  for (const folder of ['public', 'assets-src', 'src']) {
    const dir = join(root, folder)
    for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
      const path = join(dir, file)
      if (allowed.has(path) || statSync(path).isDirectory()) continue
      if (folder === 'src' && /\.(?:tsx?|jsx?|css|json)$/.test(file)) continue
      if (folder === 'assets-src' && /(?:README\.md|License\.txt)$/.test(file)) continue
      throw new Error('Unlicensed asset: ' + relative(root, path))
    }
  }
  const manifest = []
  for (const name of [...sources.keys(), ...stills]) {
    const row = docs.split('\n').find(line => line.startsWith('|') && line.includes('`' + name + '`'))
    const licence = row?.split('|')[3]?.trim()
    if (!licence || row?.split('|')[4]?.trim() !== 'Yes') throw new Error('Unlicensed asset: ' + name)
    const source = sources.get(name) ?? join(root, 'public', name)
    if (!requireStills && stills.includes(name) && !existsSync(source)) continue
    manifest.push({ name, bytes: statSync(source).size, licence })
  }
  for (const font of fonts) {
    copyFileSync(join(root, 'node_modules/@fontsource', font, 'LICENSE'), join(output, font + '-LICENSE.txt'))
  }
  for (const [name, source] of sources) copyFileSync(source, join(output, name))
  writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2))
}
