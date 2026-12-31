import { render } from 'preact'
import { initLanguage } from './i18n/languages'
import { Welcome } from './ui/welcome'
import './welcome.css'

async function boot() {
  await initLanguage()
  render(<Welcome />, document.getElementById('app')!)
  const landscape = document.getElementById('landscape')!
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let stop: (() => void) | undefined
  let generation = 0
  async function update() {
    const current = ++generation
    stop?.()
    stop = undefined
    if (motion.matches) return
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { antialias: true })
    if (!context) return
    try {
      const { createScene } = await import('./render/scene')
      const scene = await createScene(canvas, context)
      if (current !== generation) return scene.dispose()
      landscape.append(canvas)
      stop = scene.dispose
      canvas.addEventListener('webglcontextlost', scene.dispose, { once: true })
      scene.play()
    } catch (error) {
      if (current === generation) stop?.()
      console.error(error)
    }
  }
  motion.addEventListener('change', update)
  await update()
}
void boot()
