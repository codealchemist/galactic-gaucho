import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { randomStream } from '../../shared/random'
import { box, facet, gold, group, ink, paint, shape } from './shapes'

export function homestead(scene: T.Scene) {
  const house = group(scene, 0, 0, -40)
  house.rotation.y = -.14
  box(house, 0xc77b4a, 0, 1.3, 0, 6.5, 2.6, 4.6)
  box(house, ink, 0, 1, 2.32, 1.23, 2, .12)
  for (const side of [-1, 1]) {
    box(house, ink, 2.1 * side, 1.45, 2.32, 1, .83, .09)
    box(house, 0x8f6a2e, 1.82 * side, 3.36, 0, 4.19, .37, 5.4).rotation.z = -.47 * side
  }
  const gable = new T.BufferGeometry()
  gable.setAttribute('position', new T.Float32BufferAttribute([-3.6,2.5,2.31, 3.6,2.5,2.31, 0,4.3,2.31], 3))
  gable.computeVertexNormals()
  shape(house, gable, 0x8f6a2e, 0, 0, 0)
  box(house, 0x7a4b2a, -2.35, 3.53, -.88, .62, 2.1, .76)
  const tree = group(scene, 0, 0, -11)
  for (const [x, y, scale] of [[-1.35,1.58,.9],[-.72,2,1.07],[.29,2.18,1.12],[1.29,1.68,1.08],[.69,1.46,.9],[-.58,1.39,.88]]) {
    const crown = facet(tree, y > 1.6 ? 0x422b37 : ink, x, y, scale - y / 2, scale, scale * .78, scale)
    crown.rotation.y = x
    crown.rotation.z = x * -.2
  }
  for (const side of [-1, 1]) box(tree, ink, .38 * side, 1, 0, .19, 1.45, .22).rotation.z = -.74 * side
  const fence = group(scene)
  for (let i = 0; i < 10; i++) {
    const post = box(fence, ink, 0, .41, -i * 2.75, .115, .89, .115)
    post.rotation.z = .045 * Math.cos(i * 2)
    box(fence, gold, .058, .415, -i * 2.75, .009, .86, .12).rotation.z = post.rotation.z
  }
  for (const y of [.26,.61]) box(fence, ink, 0, y, -12.375, .013, .013, 24.75)
  for (const prop of [tree, house, fence]) prop.traverse(child => { child.castShadow = true })
  const mill = group(scene, 0, 0, -78)
  for (const side of [-1,1]) box(mill, ink, .59 * side, 5, 0, .24, 10.2, .24).rotation.z = .117 * side
  for (const h of [3,6]) box(mill, ink, 0, h, 0, 2.35 - h * .2, .21, .22)
  const rotor = group(mill, 0, 10, .3)
  for (let i = 0; i < 10; i++) {
    const arm = group(rotor)
    arm.rotation.z = i * Math.PI / 5
    box(arm, ink, 0, 1.39, 0, .11, 2.78, .14)
    box(arm, ink, .15, 2.4, 0, .57, 1.3, .14).rotation.z = -.16
  }
  return { tree, rotor, layout(span: number) {
    house.position.x = -.149 * span * 40
    tree.position.x = -.37 * span * 11
    mill.position.x = .428 * span * 78
    fence.position.set(-.46 * span * 5.4, 0, -5.4)
    fence.rotation.y = .14 * span
  } }
}

export function terrain(scene: T.Scene) {
  const random = randomStream(101)
  const vertices: number[] = []
  const colors: number[] = []
  const faces = new T.BufferGeometry()
  const palette = [0xd9a441, 0xa8822f, 0x5e5a28, 0xc29236]
  function triangle(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
    const normal = new T.Triangle(a,b,c).getNormal(new T.Vector3())
    const shade = normal.z < -.04 ? 0 : normal.z > .06 ? 2 : random() > .46 ? 1 : 3
    const color = new T.Color(palette[shade])
    for (const p of [a,b,c]) {
      vertices.push(p.x, p.y, p.z)
      colors.push(color.r, color.g, color.b)
    }
  }
  let last: T.Vector3[] = []
  for (let depth = 2; depth < 355; depth *= 1.19) {
    const row = Array.from({ length: 31 }, (_, i) => new T.Vector3(
      (i - 15 + random() * .48) * depth * .12, (random() - .5) * .105, -depth * (.95 + random() * .1)))
    for (let i = 1; i < last.length; i++) {
      triangle(last[i-1], last[i], row[i])
      triangle(last[i-1], row[i], row[i-1])
    }
    last = row
  }
  faces.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  faces.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  faces.computeVertexNormals()
  const grass = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  // Keep each face's own pigment under the magenta sky fill.
  grass.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n totalEmissiveRadiance = diffuseColor.rgb * 0.8;')
  }
  const ground = shape(scene, faces, grass, 0, 0, 0)
  ground.receiveShadow = true
  const path = new T.BufferGeometry()
  path.setAttribute('position', new T.Float32BufferAttribute([
    -2.1,.06,-3, -.64,.06,-3, -8.9,.06,-38,
    -2.1,.06,-3, -8.9,.06,-38, -10.7,.06,-38,
  ], 3))
  path.computeVertexNormals()
  shape(scene, path, 0x7a4b2a, 0, 0, 0).receiveShadow = true
}

export async function vegetation(scene: T.Scene, tree: T.Group) {
  const loader = new GLTFLoader()
  const random = randomStream(47)
  const manifest: { name: string }[] = await (await fetch('/assets/manifest.json')).json()
  const names = manifest.map(item => item.name).filter(name => name.endsWith('.glb'))
  const models = await Promise.all(names.map(name => loader.loadAsync('/assets/' + name)))
  const grass = group(scene)
  models.forEach(({ scene: model }, index) => {
    const name = names[index]
    const trunk = name.startsWith('stump')
    const rock = name.startsWith('rock')
    const blade = name.startsWith('grass')
    const bounds = new T.Box3().setFromObject(model)
    const size = bounds.getSize(new T.Vector3())
    const center = bounds.getCenter(new T.Vector3())
    const count = trunk ? 1 : blade ? 108 : rock ? 6 : 8
    const placements = Array.from({ length: count }, () => {
      const object = new T.Object3D()
      const depth = 4 + random() ** 2 * 36
      const x = (random() - .5) * depth * 1.95
      const width = (blade ? .18 : rock ? .32 : .39) * (.48 + random() * 1.32)
      object.position.set(x, -.018, -depth)
      object.rotation.y = random() * Math.PI
      object.scale.setScalar(width / Math.max(size.x, size.z))
      if (trunk) {
        object.position.set(0, 0, 0)
        object.scale.set(.98 / size.x, (name.includes('Tall') ? 1.85 : .58) / size.y, .96 / size.z)
      }
      object.updateMatrix()
      return object.matrix.multiply(new T.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z))
    })
    model.traverse(part => {
      if (!(part instanceof T.Mesh)) return
      const material = paint(trunk ? ink : rock ? 0x7a4b2a : blade && index % 2 ? 0xd9a441 : 0x5e5a28)
      const instances = new T.InstancedMesh(part.geometry, material, count)
      placements.forEach((matrix, i) => instances.setMatrixAt(i, matrix.clone().multiply(part.matrixWorld)))
      instances.castShadow = trunk
      const parent = trunk ? tree : blade ? grass : scene
      parent.add(instances)
    })
  })
  return grass
}
