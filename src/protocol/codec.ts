import type { Input } from '../shared/input'

export const protocolVersion = 1
export const maxBytes = 1199
export interface InputPacket { ack: number; inputs: Input[] }

// All positions and velocities on the wire are integer millimetres and mm/s.
export interface Player {
  id: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  yaw: number
  pitch: number
  health: number
  status: number
}
export interface Snapshot { tick: number; ack: number; players: Player[] }

// Fixed roster for this match. A zero baseline always carries every player.
const fields = ['id', 'x', 'y', 'z', 'vx', 'vy', 'vz', 'yaw', 'pitch', 'health', 'status'] as const

function writer() {
  const view = new DataView(new ArrayBuffer(maxBytes))
  let offset = 0
  function put(value: number, size = 4, signed = false) {
    const bound = 2 ** (8 * size - Number(signed))
    if (!Number.isInteger(value) || value < (signed ? -bound : 0) || value >= bound) {
      throw new RangeError('Invalid wire integer')
    }
    if (size === 4) view.setUint32(offset, value)
    else if (size === 2) view.setUint16(offset, value)
    else view.setUint8(offset, value)
    offset += size
  }
  return { put, finish: () => view.buffer.slice(0, offset) }
}

function reader(data: ArrayBuffer) {
  if (data.byteLength > maxBytes) throw new RangeError('Oversized packet')
  const view = new DataView(data)
  let offset = 0
  function get(size = 4, signed = false) {
    const at = offset
    offset += size
    if (size === 4) return signed ? view.getInt32(at) : view.getUint32(at)
    if (size === 2) return signed ? view.getInt16(at) : view.getUint16(at)
    return view.getUint8(at)
  }
  return { get, remaining: () => view.byteLength - offset, done() { if (offset !== view.byteLength) throw new Error('Trailing bytes') } }
}

function checkCount(count: number) {
  if (count < 1 || count > 3) throw new RangeError('Expected one to three inputs')
}

export function encodeInput({ ack, inputs }: InputPacket) {
  checkCount(inputs.length)
  const { put, finish } = writer()
  put(ack)
  put(inputs.length, 1)
  for (const input of inputs) {
    put(input.tick)
    put(input.buttons, 2)
    put(input.yaw, 2, true)
    put(input.pitch, 2, true)
    put(input.renderTime)
    put(Number(!!input.fire), 1)
    if (input.fire) {
      put(input.fire.weapon, 1)
      put(input.fire.shotTime)
      put(input.fire.spreadSeed)
    }
  }
  return finish()
}

export function decodeInput(data: ArrayBuffer): InputPacket {
  const { get, done } = reader(data)
  const ack = get()
  const count = get(1)
  checkCount(count)
  const inputs = Array.from({ length: count }, (): Input => {
    const input: Input = { tick: get(), buttons: get(2), yaw: get(2, true), pitch: get(2, true), renderTime: get() }
    const fire = get(1)
    if (fire > 1) throw new Error('Invalid fire flag')
    if (fire) input.fire = { weapon: get(1), shotTime: get(), spreadSeed: get() }
    return input
  })
  done()
  return { ack, inputs }
}

export function encodeSnapshot(snapshot: Snapshot, base?: Snapshot) {
  const { put, finish } = writer()
  put(snapshot.tick)
  put(snapshot.ack)
  put(base?.tick ?? 0)
  put(snapshot.players.length, 1)
  for (const [id, player] of snapshot.players.entries()) {
    if (player.id !== id) throw new Error('Expected roster in id order')
    const previous = base?.tick ? base.players[id] : undefined
    if (previous && fields.every(key => previous[key] === player[key])) continue
    for (const field of fields) put(player[field], 4, true)
  }
  return finish()
}

export function snapshotTick(data: ArrayBuffer) {
  if (data.byteLength > maxBytes) throw new RangeError('Oversized packet')
  return new DataView(data).getUint32(0)
}

export function decodeSnapshot(data: ArrayBuffer, history: ReadonlyMap<number, Snapshot> = new Map()): Snapshot {
  const { get, remaining } = reader(data)
  const tick = get()
  const ack = get()
  const baseline = get()
  const base = baseline ? history.get(baseline) : undefined
  if (baseline && !base) throw new Error('Missing snapshot baseline')
  const count = get(1)
  const players = base?.players.slice(0, count) ?? []
  while (remaining()) {
    const player = {} as Player
    for (const key of fields) player[key] = get(4, true)
    if (player.id < 0 || player.id >= count) throw new Error('Invalid player id')
    players[player.id] = player
  }
  for (let id = 0; id < count; id++) if (!players[id]) throw new Error('Incomplete roster')
  return { tick, ack, players }
}

export type GameEvent =
  | { type: 'hello'; version: number }
  | { type: 'reload' }
  | { type: 'fullState'; index: number; total: number; data: string }

export function decodeEvent(json: string): GameEvent {
  // Events use ASCII only, including the hex payload of full-state chunks.
  if (json.length > maxBytes || /[^\x20-\x7e]/.test(json)) throw new Error('Invalid event encoding')
  const event = JSON.parse(json)
  if (event?.type === 'reload') return { type: 'reload' }
  if (event?.type === 'hello' && Number.isSafeInteger(event.version)) return event
  if (event?.type === 'fullState' && Number.isSafeInteger(event.index) && Number.isSafeInteger(event.total)
    && event.index >= 0 && event.index < event.total && typeof event.data === 'string'
    && /^(?:[0-9a-f]{2})+$/.test(event.data)) return event
  throw new Error('Invalid event')
}

export function encodeEvent(event: GameEvent) {
  const json = JSON.stringify(event)
  decodeEvent(json)
  return json
}

export function* fullStateChunks(bytes: Uint8Array): Generator<GameEvent> {
  const size = 550
  const total = Math.ceil(bytes.length / size)
  for (let index = 0; index < total; index++) {
    const chunk = bytes.subarray(index * size, (index + 1) * size)
    const data = Array.from(chunk, byte => byte.toString(16).padStart(2, '0')).join('')
    yield { type: 'fullState', index, total, data }
  }
}
