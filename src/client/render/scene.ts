import * as T from 'three'
import { facet, shape } from './shapes'
import { homestead, terrain, vegetation } from './pampa'
import { visitors } from './visitors'

function sunset(scene: T.Scene) {
  const sky = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `varying vec2 coord;
      void main(){
        float h=1.-coord.y;
        vec3 c=mix(vec3(43,30,74),vec3(142,58,107),smoothstep(0.,.39,h));
        c=mix(c,vec3(224,102,63),smoothstep(.36,.55,h));
        c=mix(c,vec3(246,160,77),smoothstep(.54,.64,h));
        float halo=distance(vec2(coord.x*1.6,h),vec2(.76,.64));
        c+=vec3(20,23,7)*exp(-halo*6.);
        gl_FragColor=vec4(c/255.,1.);
      }`,
  })
  const quad = shape(scene, new T.PlaneGeometry(2,2), sky, 0, 0, 0)
  quad.frustumCulled = false
  quad.renderOrder = -10
  const sun = shape(scene, new T.CircleGeometry(24, 12),
    new T.MeshBasicMaterial({ color: 0xffd27a, fog: false }), 0, 0, -265)
  const clouds = [[.16,.17,1], [.62,.11,.7], [.33,.4,.7], [.91,.42,.78]].map(([x,y,s]) => {
    const cloud = facet(scene, 0x8e3a6b, 0, 0, -180, 23*s, 6*s, 12*s)
    if (cloud.material instanceof T.MeshLambertMaterial) cloud.material.fog = false
    cloud.rotation.y = x
    const base = facet(scene, 0xe0663f, 0, 0, -180, 22*s, 1.35*s, 10*s)
    if (base.material instanceof T.MeshLambertMaterial) base.material.fog = false
    return { cloud, base, x, y, s }
  })
  for (let i = -23; i <= 23; i++) {
    const hill = facet(scene, 0x6b3a4a, i * 16, -3, -230, 32, 6 + 2 * Math.cos(i * 4), 14)
    if (hill.material instanceof T.MeshLambertMaterial) hill.material.fog = false
  }
  return (span: number, height: number) => {
    sun.position.x = -.025 * span * 265
    for (const { cloud, base, x, y, s } of clouds) {
      cloud.visible = base.visible = span > .85 || x < .4
      cloud.position.set((x - .5) * span * 180, (.64 - y) * height * 180, -180)
      base.position.copy(cloud.position)
      base.position.y -= s * 4.45
    }
  }
}

export async function createScene(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0xed8746, .0034)
  const camera = new T.PerspectiveCamera(50, 1, .2, 500)
  camera.position.y = 1.6
  const light = new T.DirectionalLight(0xffb463, 2.6)
  light.target.position.set(-7, 0, -20)
  light.position.copy(light.target.position).add(new T.Vector3(0, 60 * Math.tan(Math.PI / 30), -60))
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  Object.assign(light.shadow.camera, { left: -22, right: 22, top: 12, bottom: -8, near: 1, far: 110 })
  light.shadow.normalBias = .015
  scene.add(light, light.target, new T.HemisphereLight(0x8e3a6b, 0x3a2e22, 2.2))
  const sky = sunset(scene)
  const farm = homestead(scene)
  const ufo = visitors(scene)
  terrain(scene)
  const grass = await vegetation(scene, farm.tree)
  function resize(width: number, height: number) {
    renderer.setSize(width, height, false)
    // Shift the optical centre down to put the horizon at 64% without tilting the verticals.
    camera.setViewOffset(width, height, 0, -.14 * height, width, height)
    const rise = 2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    const span = rise * width / height
    sky(span, rise)
    farm.layout(Math.max(span, .96))
    ufo.layout(span * 120, rise * 120, (width < 900 || width / height < 1.45) && height > 620)
  }
  function draw(seconds: number) {
    const drift = Math.min(1, camera.aspect) * Math.sin(seconds * Math.PI / 20)
    camera.rotation.y = T.MathUtils.degToRad(drift)
    farm.rotor.rotation.z = seconds * .66
    grass.matrixAutoUpdate = false
    grass.matrix.elements[4] = Math.sin(seconds * 2) * .085
    grass.matrixWorldNeedsUpdate = true
    ufo.update(seconds)
    renderer.render(scene, camera)
  }
  function fit() { resize(innerWidth, innerHeight) }
  return {
    play() {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
      fit()
      window.addEventListener('resize', fit)
      const start = performance.now()
      renderer.setAnimationLoop(now => draw((now - start) / 1000))
    },
    still(width: number, height: number) {
      resize(width, height)
      draw(0)
      return canvas.toDataURL('image/jpeg', .95)
    },
    dispose() {
      window.removeEventListener('resize', fit)
      renderer.setAnimationLoop(null)
      scene.traverse(node => {
        if (node instanceof T.Mesh) {
          node.geometry.dispose()
          node.material.dispose()
          if (node instanceof T.InstancedMesh) node.dispose()
        }
      })
      light.shadow.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
