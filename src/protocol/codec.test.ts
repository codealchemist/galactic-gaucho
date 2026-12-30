import { expect, test } from 'vitest'
import { decodeInput, encodeInput, decodeSnapshot, encodeSnapshot, encodeEvent, decodeEvent,
  fullStateChunks, protocolVersion, type GameEvent } from './codec'
import { simulatedLink } from './transport'

const inputs = [1, 2, 3].map(tick => ({
  tick, buttons: 65535, yaw: -17999, pitch: 9000, renderTime: 100,
  fire: { weapon: 2, shotTime: 50, spreadSeed: 0xffffffff },
}))
const players = Array.from({ length: 6 }, (_, id) => ({
  id, x: -45000, y: 910, z: 100, vx: -6000, vy: 0, vz: 0, yaw: 18000, pitch: -800, health: 125, status: 1,
}))

test('three redundant fire commands, full six-player state and deltas round trip below MTU', () => {
  const packet = { ack: 10, inputs }
  const data = encodeInput(packet)
  expect(data.byteLength).toBeLessThan(1200)
  expect(decodeInput(data)).toEqual(packet)
  const base = { tick: 12, ack: 11, players }
  const full = encodeSnapshot(base)
  expect(full.byteLength).toBeLessThan(1200)
  expect(decodeSnapshot(full)).toEqual(base)
  const next = { tick: 14, ack: 13, players: players.map(p => p.id === 3 ? { ...p, x: 200 } : p) }
  const delta = encodeSnapshot(next, base)
  expect(delta.byteLength).toBeLessThan(full.byteLength)
  expect(() => decodeSnapshot(delta)).toThrow()
  expect(decodeSnapshot(delta, new Map([[12, base]]))).toEqual(next)
})

test('rejects overflow, truncation, trailing bytes and wrong JSON types', () => {
  expect(() => encodeInput({ ack: 0, inputs: [{ ...inputs[0], yaw: 65536 }] })).toThrow()
  expect(() => decodeInput(encodeInput({ ack: 0, inputs }).slice(0, -1))).toThrow()
  expect(() => decodeSnapshot(new ArrayBuffer(14))).toThrow()
  expect(() => decodeEvent('{"type":"hello","version":"1"}')).toThrow()
  expect(() => decodeEvent(' '.repeat(1200))).toThrow()
})

test('JSON control and full-state chunks fit the channel and preserve bytes', () => {
  const bytes = new Uint8Array(2300).fill(255)
  const events: GameEvent[] = [{ type: 'hello', version: protocolVersion }, { type: 'reload' }, ...fullStateChunks(bytes)]
  let hex = ''
  for (const event of events) {
    const json = encodeEvent(event)
    expect(Buffer.byteLength(json)).toBeLessThan(1200)
    const copy = decodeEvent(json)
    expect(copy).toEqual(event)
    if (copy.type === 'fullState') hex += copy.data
  }
  expect(Buffer.from(hex, 'hex')).toEqual(Buffer.from(bytes))
})

test('loss affects only unreliable packets and jitter preserves event order', () => {
  const link = simulatedLink({ seed: 7, latencyMs: 100, jitterMs: 50, loss: 1 })
  const received: unknown[] = []
  link.host.onMessage(data => received.push(data))
  link.client.sendReliable('first')
  link.client.sendUnreliable(new ArrayBuffer(2))
  link.client.sendReliable('second')
  link.advance(49)
  expect(received).toEqual([])
  link.advance(101)
  expect(received).toEqual(['first', 'second'])
  link.host.onClose(() => received.push('closed'))
  link.client.close()
  expect(received.at(-1)).toBe('closed')
})

test('tick zero means a full snapshot even if an initial world was supplied', () => {
  const next = { tick: 2, ack: 1, players }
  expect(decodeSnapshot(encodeSnapshot(next, { tick: 0, ack: 0, players }))).toEqual(next)
})
