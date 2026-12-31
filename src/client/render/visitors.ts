import * as T from 'three'
import { box, facet, group, ink, shape, teal } from './shapes'

function makeCow(parent: T.Object3D) {
  const cow = group(parent)
  const cream = 0xfff3dc
  const pink = 0xeb9283
  box(cow, cream, 0, 0, 0, 5.6, 2.5, 2)
  box(cow, ink, -1.5, .37, 0, 1.6, 1.84, 2.07).rotation.z = -.14
  box(cow, ink, .98, .71, 0, 1.34, 1.18, 2.06).rotation.z = .2
  facet(cow, pink, -1.5, -1.16, 0, 1, .62, .84)
  const head = group(cow, 3, .78)
  head.rotation.y = -.58
  box(head, cream, 0, 0, 0, 1.9, 2.1, 2.1)
  box(head, pink, .76, -.56, 0, 1.15, 1, 2.2)
  for (const side of [-1, 1]) {
    box(head, ink, .86, .44, .72 * side, .25, .42, .31)
    box(head, ink, 1.33, -.49, .56 * side, .08, .2, .24)
    box(head, ink, -.4, .65, 1.34 * side, .64, .34, .88).rotation.x = .34 * side
    shape(head, new T.ConeGeometry(.28, .94, 6), cream, -.44, 1.34, .72 * side).rotation.x = .3 * side
    for (const end of [-1, 1]) {
      const leg = group(cow, end * 1.95, -1, side * .7)
      leg.rotation.z = .2 * side + end * .07
      box(leg, cream, 0, -.52, 0, .52, 1.26, .53)
      box(leg, ink, 0, -1.25, 0, .55, .39, .55)
    }
  }
  box(cow, cream, -3.1, 0, 0, .18, 2.4, .18).rotation.z = -.4
  facet(cow, ink, -3.58, -1.15, 0, .34, .54, .34)
  cow.rotation.y = -.18
  return cow
}

export function visitors(scene: T.Scene) {
  const rig = group(scene, 0, 0, -120)
  const saucer = group(rig)
  saucer.rotation.z = T.MathUtils.degToRad(8)
  saucer.rotation.x = .18
  const hull = group(saucer)
  const glow = new T.MeshBasicMaterial({ color: teal })
  function disc(top: number, bottom: number, height: number, y: number, color: number | T.Material) {
    shape(hull, new T.CylinderGeometry(top, bottom, height, 16), color, 0, y, 0)
  }
  disc(6, 14, 2.2, 1.1, 0x9aa3b2)
  disc(14, 14, .85, -.42, 0x525571)
  disc(14, 7, 1.5, -1.6, 0x737e96)
  disc(7, 6, .67, -2.63, new T.MeshBasicMaterial({ color: 0x8c5bff }))
  disc(5, 5, .48, -2.8, glow)
  facet(hull, teal, 0, 2, 0, 6.2, 5.7, 6.2)
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    shape(hull, new T.IcosahedronGeometry(.55), glow, 14 * Math.sin(a), -.44, 14 * Math.cos(a))
  }
  const beam = new T.ShaderMaterial({
    transparent: true, side: T.BackSide, depthWrite: false,
    uniforms: { pulse: { value: 1 } },
    vertexShader: `varying float h;
      void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying float h; uniform float pulse;
      void main(){gl_FragColor=vec4(.31,.94,.82,(.12+.61*h*h)*pulse);}`,
  })
  const cone = shape(rig, new T.CylinderGeometry(4, 15, 1, 16, 1, true), beam, 0, 0, 0)
  const pool = shape(rig, new T.CircleGeometry(15, 16),
    new T.MeshBasicMaterial({ color: teal, transparent: true, opacity: .5 }), 0, .25, 0)
  pool.rotation.x = -Math.PI / 2 + .055
  const light = new T.PointLight(teal, 540, 26)
  light.position.y = 5
  rig.add(light)
  const cow = makeCow(rig)
  return {
    layout(width: number, height: number, narrow: boolean) {
      rig.position.x = width * .285
      saucer.position.y = 1.6 + height * (narrow ? .22 : .303)
      const scale = Math.min(1, width / 108)
      saucer.scale.setScalar(scale)
      cow.scale.setScalar(scale * 1.19)
      cone.scale.set(scale, saucer.position.y - 2.8 * scale, scale)
      cone.position.y = cone.scale.y / 2
      pool.scale.setScalar(scale)
      pool.position.y = .48 * scale
    },
    update(t: number) {
      hull.position.y = .3 * Math.sin(t * Math.PI / 2)
      hull.rotation.y = t * .16
      beam.uniforms.pulse.value = .86 + .14 * Math.sin(t * 2.6)
      cow.position.y = 2 + (cone.scale.y - 5) * ((t / 12 + .5) % 1)
      cow.rotation.z = .14 + Math.sin(t * 1.7) * .07
    },
  }
}
