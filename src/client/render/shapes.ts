import * as T from 'three'

export const ink = 0x2a1f2e
export const teal = 0x4ff0d2
export const gold = 0xf6a04d

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const child = new T.Group()
  child.position.set(x, y, z)
  parent.add(child)
  return child
}

// Emissive pigment keeps the dusk palette readable on backlit faces.
export function paint(color: number) {
  return new T.MeshLambertMaterial({ color, flatShading: true, emissive: color, emissiveIntensity: 0.68 })
}

export function shape(parent: T.Object3D, geometry: T.BufferGeometry, surface: number | T.Material,
  x: number, y: number, z: number) {
  const mesh = new T.Mesh(geometry, typeof surface === 'number' ? paint(surface) : surface)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

export function box(parent: T.Object3D, color: number, x: number, y: number, z: number,
  width: number, height: number, depth: number) {
  return shape(parent, new T.BoxGeometry(width, height, depth), color, x, y, z)
}

export function facet(parent: T.Object3D, color: number, x: number, y: number, z: number,
  width: number, height: number, depth: number) {
  const mesh = shape(parent, new T.DodecahedronGeometry(1), color, x, y, z)
  mesh.scale.set(width, height, depth)
  return mesh
}
