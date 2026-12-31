import RAPIER from '@dimforge/rapier3d-compat'
import { buttons, type Input } from '../shared/input'
import { randomStream } from '../shared/random'
import balance from './balance.json'

export { balance }
const dt = 1 / balance.tickRate
const ready = RAPIER.init()

export async function createWorld(count: number, seed: number) {
  if (!Number.isInteger(count) || count < 1 || count > balance.maxPlayers) {
    throw new RangeError('Invalid player count')
  }
  await ready
  const random = randomStream(seed)
  const physics = new RAPIER.World({ x: 0, y: 0, z: 0 })
  physics.timestep = dt
  const { planeHalfSize, planeDepth, halfHeight, radius, skin } = balance
  const ground = physics.createCollider(RAPIER.ColliderDesc.cuboid(planeHalfSize, planeDepth, planeHalfSize)
    .setTranslation(0, -planeDepth, 0))
  const controller = physics.createCharacterController(skin)
  const owner = Array.from({ length: count }, (_, id) => id)
  const side = owner.map(id => id % balance.health.length)
  const health = side.map(team => balance.health[team])
  const position = owner.map(id => ({
    x: (id - (count - 1) / 2) * balance.spawnSpacing,
    y: halfHeight + radius + skin,
    z: random() * balance.spawnJitter,
  }))
  const velocity = owner.map(() => ({ x: 0, y: 0, z: 0 }))
  const bodies = position.map(({ x, y, z }) => {
    const body = physics.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x, y, z))
    physics.createCollider(RAPIER.ColliderDesc.capsule(halfHeight, radius), body)
    return body
  })
  physics.step() // Populate the query pipeline before the first movement.
  return { tick: 0, seed, ground, physics, controller, bodies, position, velocity, side, health, owner }
}

export type World = Awaited<ReturnType<typeof createWorld>>

export function step(world: World, inputs: readonly (Input | undefined)[]) {
  for (const [id, body] of world.bodies.entries()) {
    const input = inputs[id]
    const keys = input?.buttons ?? 0
    const x = Number(!!(keys & buttons.right)) - Number(!!(keys & buttons.left))
    const z = Number(!!(keys & buttons.back)) - Number(!!(keys & buttons.forward))
    const angle = (input?.yaw ?? 0) * Math.PI / 18000
    const distance = balance.speed * dt / Math.max(1, Math.hypot(x, z))
    world.controller.computeColliderMovement(body.collider(0), {
      x: (x * Math.cos(angle) - z * Math.sin(angle)) * distance,
      y: 0,
      z: (x * Math.sin(angle) + z * Math.cos(angle)) * distance,
    }, undefined, undefined, collider => collider.handle !== world.ground.handle)
    const move = world.controller.computedMovement()
    const p = world.position[id]
    body.setNextKinematicTranslation({ x: p.x + move.x, y: p.y, z: p.z + move.z })
  }
  world.physics.step()
  for (const [id, body] of world.bodies.entries()) {
    world.position[id] = { ...body.translation() }
    world.velocity[id] = { ...body.linvel() }
  }
  world.tick++
}

export function fixedLoop(tick: () => void) {
  let accumulated = 0
  return (elapsedMs: number) => {
    accumulated += elapsedMs * balance.tickRate
    while (accumulated >= 1000) {
      accumulated -= 1000
      tick()
    }
  }
}
