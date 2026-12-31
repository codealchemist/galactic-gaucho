import { expect, test, vi } from 'vitest'
import { createWorld, fixedLoop, type World } from '../src/sim/world'
import { buttons } from '../src/shared/input'
import { createHost, createClient } from '../src/client/net/match'
import { simulatedLink } from '../src/protocol/transport'
import { decodeEvent, decodeSnapshot, encodeEvent, encodeInput, encodeSnapshot, protocolVersion } from '../src/protocol/codec'
import type { Transport } from '../src/protocol/transport'

function distance(a: World['position'][number], b: World['position'][number]) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
}

const conditions = { latencyMs: 100, jitterMs: 0, loss: 0.02, seed: 23 }

test('an older handshake receives a reload event and no state', async () => {
  const world = await createWorld(1, 5)
  const link = simulatedLink(conditions)
  const tick = createHost(world, [link.host])
  const messages: unknown[] = []
  link.client.onMessage(data => messages.push(typeof data === 'string' ? decodeEvent(data) : data))
  link.client.sendReliable(encodeEvent({ type: 'hello', version: protocolVersion - 1 }))
  link.advance(100)
  tick()
  tick()
  link.advance(100)
  expect(messages).toEqual([{ type: 'reload' }])
  world.physics.free()
})

test('two predicting clients stay within one tick over 600 ticks with 100 ms latency and 2% loss', async () => {
  const host = await createWorld(2, 42)
  const worlds = await Promise.all([createWorld(2, 42), createWorld(2, 42)])
  const links = worlds.map((_, id) => simulatedLink({ ...conditions, seed: conditions.seed + id }))
  const sends = links.map(link => vi.spyOn(link.host, 'sendUnreliable'))
  const advance = fixedLoop(createHost(host, links.map(link => link.host)))
  const clients = worlds.map((world, id) => createClient(world, id, links[id].client))
  const predictions = worlds.map(() => [] as World['position'])
  try {
    // Start the host six network ticks plus two redundant input ticks behind.
    // Compare at matching ticks, before the corresponding snapshot can arrive.
    for (let frame = 1; frame <= 608; frame++) {
      if (frame <= 600) clients.forEach((client, id) => {
        client.move({
          buttons: (frame <= 300) === (id === 0) ? buttons.forward : buttons.back,
          yaw: 0, pitch: 0, renderTime: Math.round(frame * 1000 / 60),
        })
        predictions[id][frame] = worlds[id].position[id]
      })
      for (const link of links) link.advance(1000 / 60)
      if (frame <= 8) continue
      advance(1000 / 60)
      for (const id of [0, 1]) {
        const error = distance(predictions[id][host.tick], host.position[id])
        expect(error).toBeLessThanOrEqual(0.1)
        if (host.tick % 60 === 0) expect(sends[id]).toHaveBeenCalledTimes(host.tick / 2)
        if (host.tick === 300) expect(Math.abs(host.position[id].z)).toBeGreaterThan(29)
      }
    }
    expect(host.tick).toBe(600)
    clients.forEach((client, id) => {
      expect(links[id].dropped).toBeGreaterThan(0)
      expect(client.acknowledged).toBeGreaterThan(580)
      expect(worlds[id].tick).toBe(600)
      expect(distance(worlds[id].position[id], host.position[id])).toBeLessThanOrEqual(0.1)
    })
  } finally {
    for (const world of [host, ...worlds]) world.physics.free()
  }
})

test('reconciliation corrects drift and replays the unacknowledged turn', async () => {
  const host = await createWorld(1, 5)
  const world = await createWorld(1, 5)
  const link = simulatedLink({ ...conditions, loss: 0 })
  const tick = createHost(host, [link.host])
  const client = createClient(world, 0, link.client)
  const command = { buttons: buttons.forward, yaw: 0, pitch: 0, renderTime: 0 }
  client.move(command)
  client.move(command)
  link.advance(100)
  tick()
  tick()
  world.position[0].z += 4
  client.move({ ...command, buttons: buttons.right })
  expect(world.position[0].z).toBeGreaterThan(3)
  link.advance(100)
  expect(client.acknowledged).toBe(2)
  expect(world.tick).toBe(3)
  expect(world.position[0].z).toBeCloseTo(host.position[0].z, 2)
  expect(world.position[0].x).toBeCloseTo(0.1)
  host.physics.free()
  world.physics.free()
})

test('a host that starts immediately acknowledges delayed commands by input tick', async () => {
  const host = await createWorld(1, 9)
  const world = await createWorld(1, 9)
  const link = simulatedLink({ ...conditions, loss: 0 })
  const tick = createHost(host, [link.host])
  const client = createClient(world, 0, link.client)
  const start = host.position[0].z
  for (let frame = 0; frame < 60; frame++) {
    client.move({ buttons: buttons.forward, yaw: 0, pitch: 0, renderTime: 0 })
    tick()
    link.advance(1000 / 60)
  }
  expect(host.position[0].z).toBeLessThan(start - 5)
  expect(world.position[0].z).toBeCloseTo(start - 6, 2)
  host.physics.free()
  world.physics.free()
})

test('a client recovers after its inputs are lost for longer than the host input window', async () => {
  const host = await createWorld(1, 9)
  const world = await createWorld(1, 9)
  const link = simulatedLink({ ...conditions, loss: 0 })
  const tick = createHost(host, [link.host])
  const client = createClient(world, 0, link.client)
  const send = link.client.sendUnreliable
  function play(frames: number) {
    for (let frame = 0; frame < frames; frame++) {
      client.move({ buttons: buttons.forward, yaw: 0, pitch: 0, renderTime: 0 })
      tick()
      link.advance(1000 / 60)
    }
  }
  play(30)
  link.client.sendUnreliable = () => {}
  play(90)
  const stalled = host.position[0].z
  link.client.sendUnreliable = send
  play(60)
  expect(host.position[0].z).toBeLessThan(stalled - 4)
  // About twelve ticks of round trip stay predicted, at a tenth of a metre each.
  expect(distance(world.position[0], host.position[0])).toBeLessThan(1.5)
  host.physics.free()
  world.physics.free()
})

function manualLink() {
  const ends: { receive: (message: ArrayBuffer | string) => void }[] = [{ receive() {} }, { receive() {} }]
  function side(id: number): Transport {
    const peer = ends[1 - id]
    return {
      sendUnreliable: data => peer.receive(data),
      sendReliable: data => peer.receive(data),
      onMessage: handler => { ends[id].receive = handler },
      onClose: () => {},
      close: () => {},
    }
  }
  return { client: side(0), host: side(1) }
}

test('twelve lost input packets do not leave either player behind the host', async () => {
  const host = await createWorld(2, 42)
  const worlds = await Promise.all([createWorld(2, 42), createWorld(2, 42)])
  const links = worlds.map((_, id) => simulatedLink({ latencyMs: 100, jitterMs: 0, loss: 0, seed: 1 + id }))
  const sent = [0, 0]
  const inputAck = [0, 0]
  for (const [id, link] of links.entries()) {
    const send = link.client.sendUnreliable.bind(link.client)
    link.client.sendUnreliable = data => {
      sent[id] += 1
      // Packets 61–72 are 12 of 600, the same 2% lost in one burst.
      if (sent[id] >= 61 && sent[id] <= 72) return
      send(data)
    }
    const publish = link.host.sendUnreliable.bind(link.host)
    link.host.sendUnreliable = data => {
      inputAck[id] = new DataView(data).getUint32(4)
      publish(data)
    }
  }
  const advance = fixedLoop(createHost(host, links.map(link => link.host)))
  const clients = worlds.map((world, id) => createClient(world, id, links[id].client))
  const predictions = worlds.map(() => [] as World['position'])
  try {
    for (let frame = 1; frame <= 608; frame++) {
      if (frame <= 600) clients.forEach((client, id) => {
        client.move({
          buttons: (frame <= 300) === (id === 0) ? buttons.forward : buttons.back,
          yaw: 0, pitch: 0, renderTime: Math.round(frame * 1000 / 60),
        })
        predictions[id][frame] = worlds[id].position[id]
      })
      for (const link of links) link.advance(1000 / 60)
      if (frame <= 8) continue
      advance(1000 / 60)
      for (const id of [0, 1]) {
        expect(distance(predictions[id][host.tick], host.position[id])).toBeLessThanOrEqual(0.1)
      }
    }
    expect(host.tick).toBe(600)
    expect(inputAck).toEqual([600, 600])
  } finally {
    for (const world of [host, ...worlds]) world.physics.free()
  }
})

test('a newer snapshot wins when an older delta arrives after its baseline is gone', async () => {
  const world = await createWorld(1, 2)
  const link = manualLink()
  const client = createClient(world, 0, link.client)
  const player = {
    id: 0, x: 0, y: 910, z: 0, vx: 0, vy: 0, vz: -100, yaw: 15, pitch: 0, health: 125, status: 0,
  }
  const baseline = { tick: 52, ack: 40, players: [player] }
  const newer = { tick: 176, ack: 170, players: [{ ...player, z: 2000 }] }
  const older = { tick: 174, ack: 160, players: [{ ...player, z: 500 }] }
  try {
    link.host.sendUnreliable(encodeSnapshot(newer))
    expect(client.acknowledged).toBe(176)
    expect(world.position[0].z).toBe(2)
    link.host.sendUnreliable(encodeSnapshot(older, baseline))
    expect(client.acknowledged).toBe(176)
    expect(world.position[0].z).toBe(2)
    link.host.sendUnreliable(encodeSnapshot(
      { tick: 178, ack: 172, players: [{ ...player, z: 3000 }] },
      newer,
    ))
    expect(client.acknowledged).toBe(178)
    expect(world.position[0].z).toBe(3)
  } finally {
    world.physics.free()
  }
})

test('a player keeps its aim in snapshots while the host waits for inputs', async () => {
  const host = await createWorld(1, 9)
  const link = simulatedLink({ ...conditions, latencyMs: 0, loss: 0 })
  const tick = createHost(host, [link.host])
  const aims: number[][] = []
  link.client.onMessage(data => {
    if (typeof data !== 'string') aims.push(decodeSnapshot(data).players.flatMap(p => [p.yaw, p.pitch]))
  })
  link.client.sendReliable(encodeEvent({ type: 'hello', version: protocolVersion }))
  link.client.sendUnreliable(encodeInput({ ack: 0, inputs: [{ tick: 1, buttons: 0, yaw: 900, pitch: 45, renderTime: 0 }] }))
  link.advance(0)
  for (let i = 0; i < 4; i++) tick()
  link.advance(0)
  expect(aims).toEqual([[900, 45], [900, 45]])
  host.physics.free()
})
