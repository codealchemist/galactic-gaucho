import { expect, test } from 'vitest'
import { createWorld, fixedLoop, step } from './world'
import { buttons } from '../shared/input'

test('60 fixed ticks per second, even with uneven updates', () => {
  let ticks = 0
  const advance = fixedLoop(() => ticks++)
  advance(16)
  expect(ticks).toBe(0)
  advance(1)
  expect(ticks).toBe(1)
  advance(983)
  expect(ticks).toBe(60)
})

test('seeded capsules move on the plane and replay exactly for 600 ticks', async () => {
  async function run(seed: number) {
    const world = await createWorld(2, seed)
    try {
      const start = world.position[0]
      for (let tick = 1; tick <= 600; tick++) {
        step(world, [{ tick, buttons: buttons.forward, yaw: 0, pitch: 0, renderTime: 0 }])
      }
      expect(world.position[0].z - start.z).toBeCloseTo(-60, 2)
      expect(world.position[0].y).toBeCloseTo(start.y)
      expect(world.bodies[0].isKinematic()).toBe(true)
      return world.physics.takeSnapshot()
    } finally {
      world.physics.free()
    }
  }
  const first = await run(42)
  expect(await run(42)).toEqual(first)
  expect(await run(43)).not.toEqual(first)
})
