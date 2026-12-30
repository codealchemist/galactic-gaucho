import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

// Render the scene directly to a detached canvas, without the UI or page chrome.
async function render([width, height]) {
  const { createScene } = await import('/src/client/render/scene.ts')
  const canvas = document.createElement('canvas')
  const scene = await createScene(canvas, canvas.getContext('webgl2', { antialias: true }))
  try {
    return scene.still(width, height)
  } finally {
    scene.dispose()
  }
}

async function renderBoth(evaluate) {
  for (const [file, width, height] of [['welcome', 1200, 630], ['welcome-portrait', 630, 1200]]) {
    const url = await evaluate([width, height])
    if (!url.startsWith('data:image/jpeg;base64,')) throw new Error('Canvas export failed')
    writeFileSync('public/' + file + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
    console.log(file, width, height)
  }
}

if (process.argv.includes('--dispatcher')) {
  function run(expression) {
    const reply = execFileSync('browser-tool', ['eval', expression], { encoding: 'utf8' })
    return JSON.parse(JSON.parse(reply).value)
  }
  await renderBoth(size => {
    const expression = '(' + render + ')(' + JSON.stringify(size) + ')'
    const length = run(expression + '.then(url => (window.previewData = url).length)')
    let data = ''
    // The dispatcher caps each evaluation result at 20,000 characters.
    while (data.length < length) {
      data += run('window.previewData.slice(' + data.length + ', ' + (data.length + 19000) + ')')
    }
    run('delete window.previewData')
    return data
  })
} else {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  const server = await createServer()
  try {
    await server.listen()
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    await page.goto(server.resolvedUrls.local[0])
    await renderBoth(size => page.evaluate(render, size))
  } finally {
    await browser.close()
    await server.close()
  }
}
