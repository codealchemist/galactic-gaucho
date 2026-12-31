import { balance, step, type World } from '../../sim/world'
import type { Input } from '../../shared/input'
import type { Transport } from '../../protocol/transport'
import {
  decodeEvent, decodeInput, decodeSnapshot, encodeEvent, encodeInput, encodeSnapshot, snapshotTick,
  protocolVersion, type Snapshot,
} from '../../protocol/codec'

const mm = (metres: number) => Math.round(metres * 1000)
function remember(history: Map<number, Snapshot>, snapshot: Snapshot) {
  history.set(snapshot.tick, snapshot)
  for (const tick of history.keys()) {
    if (tick < snapshot.tick - balance.tickRate * 2) history.delete(tick)
  }
}

export function createHost(world: World, links: Transport[]) {
  const history = new Map<number, Snapshot>()
  const peers = links.map(link => {
    const peer = { link, ready: false, ack: 0, consumed: 0, queued: new Map<number, Input>(), last: undefined as Input | undefined }
    link.onClose(() => { peer.ready = false })
    link.onMessage(data => {
      if (typeof data === 'string') {
        const event = decodeEvent(data)
        if (event.type !== 'hello') return
        peer.ready = event.version === protocolVersion
        if (!peer.ready) link.sendReliable(encodeEvent({ type: 'reload' }))
      } else if (peer.ready) {
        const packet = decodeInput(data)
        if (history.has(packet.ack)) peer.ack = Math.max(packet.ack, peer.ack)
        // Inputs lost for longer than the window are too old to replay. Resume at the client's clock.
        const oldest = packet.inputs[0].tick
        if (!peer.queued.size && oldest > peer.consumed + balance.tickRate) peer.consumed = oldest - 1
        for (const input of packet.inputs) {
          if (input.tick > peer.consumed && input.tick <= peer.consumed + balance.tickRate) {
            peer.queued.set(input.tick, input)
          }
        }
      }
    })
    return peer
  })
  return function tick() {
    const inputs = peers.map(peer => {
      // Wait for the first command so a host that starts early can buffer it.
      // After that, a short gap keeps the last command. Otherwise the clock stops,
      // and the ticks still in flight never catch up.
      if (!peer.ready) return
      if (!peer.queued.size) {
        if (!peer.last) return
        return { ...peer.last, tick: ++peer.consumed, fire: undefined }
      }
      const next = ++peer.consumed
      const input = peer.queued.get(next)
      peer.queued.delete(next)
      // A missing tick consumes the last movement, never another fire event.
      if (input) peer.last = input
      return input ?? (peer.last && { ...peer.last, tick: next, fire: undefined })
    })
    step(world, inputs)
    if (world.tick % (balance.tickRate / balance.snapshotRate)) return
    const players = world.position.map((p, id) => {
      const v = world.velocity[id]
      const aim = peers[id]?.last
      return {
        id, x: mm(p.x), y: mm(p.y), z: mm(p.z), vx: mm(v.x), vy: mm(v.y), vz: mm(v.z),
        yaw: aim?.yaw ?? 0, pitch: aim?.pitch ?? 0, health: world.health[id], status: 0,
      }
    })
    const snapshot = { tick: world.tick, ack: 0, players }
    remember(history, snapshot)
    for (const peer of peers) {
      if (peer.ready) {
        const state = { ...snapshot, ack: peer.consumed }
        peer.link.sendUnreliable(encodeSnapshot(state, history.get(peer.ack)))
      }
    }
  }
}

export function createClient(world: World, id: number, link: Transport) {
  const history = new Map<number, Snapshot>()
  let ack = 0
  let pending: Input[] = []
  const recent: Input[] = []
  let reload = false
  function predict(input: Input) {
    const inputs: Input[] = []
    inputs[id] = input
    step(world, inputs)
  }
  link.onMessage(data => {
    if (typeof data === 'string') {
      reload = decodeEvent(data).type === 'reload'
      return
    }
    // An older delta can arrive after a newer snapshot has dropped its baseline.
    if (snapshotTick(data) <= ack) return
    const snapshot = decodeSnapshot(data, history)
    remember(history, snapshot)
    ack = snapshot.tick
    for (const player of snapshot.players) {
      const { id, x, y, z, vx, vy, vz } = player
      world.position[id] = { x: x / 1000, y: y / 1000, z: z / 1000 }
      world.velocity[id] = { x: vx / 1000, y: vy / 1000, z: vz / 1000 }
      world.health[id] = player.health
      world.bodies[id].setTranslation(world.position[id], true)
    }
    world.tick = snapshot.ack
    pending = pending.filter(input => input.tick > snapshot.ack)
    for (const input of pending) predict(input)
  })
  link.sendReliable(encodeEvent({ type: 'hello', version: protocolVersion }))
  return {
    get reload() { return reload },
    get acknowledged() { return ack },
    move(command: Omit<Input, 'tick'>) {
      const input = { ...command, tick: world.tick + 1 }
      pending.push(input)
      recent.push(input)
      if (recent.length > 3) recent.shift()
      predict(input)
      link.sendUnreliable(encodeInput({ ack, inputs: recent }))
    },
  }
}
