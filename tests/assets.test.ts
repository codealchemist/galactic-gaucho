import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
import { test, expect } from 'vitest'
import config from '../vite.config'

test('Vite refuses unlicensed imports before publishing', async () => {
  const root = mkdtempSync(join(tmpdir(), 'asset-test-'))
  try {
    for (const dir of ['docs', 'assets-src']) cpSync(dir, join(root, dir), { recursive: true })
    mkdirSync(join(root, 'src'))
    writeFileSync(join(root, 'src', 'unknown.glb'), '')
    await expect(build({ ...config, root, configFile: false, logLevel: 'silent' })).rejects.toThrow('Unlicensed asset: src')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
