import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'
import { prepareAssets } from './tools/asset-pipeline/assets.ts'
import es from './src/client/i18n/es.json' with { type: 'json' }

export default defineConfig({
  plugins: [preact(), {
    name: 'licensed-assets',
    enforce: 'pre',
    configResolved(config) { prepareAssets(config.root, config.command === 'build') },
    load(id) {
      // All shipped media goes through the licensed public asset pipeline.
      if (/\.(glb|gltf|png|jpe?g|webp|svg|woff2?|mp3|ogg|wav)(\?|$)/i.test(id)) {
        throw new Error('Unlicensed asset: ' + id)
      }
    },
    transformIndexHtml(html) {
      // Link previews need an absolute image address. Netlify sets URL during its builds.
      return html.replace('%GAME_TITLE%', es.title).replace('%SITE_URL%', process.env.URL ?? '')
    },
  }],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'three-core', test: /three\.core\.js$/ }] },
      },
    },
  },
})
