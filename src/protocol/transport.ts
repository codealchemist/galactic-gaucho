import { randomStream } from '../shared/random'

type Message = ArrayBuffer | string
export interface Transport {
  sendUnreliable(data: ArrayBuffer): void
  sendReliable(json: string): void
  onMessage(handler: (message: Message) => void): void
  onClose(handler: () => void): void
  close(): void
}

interface Conditions { latencyMs: number; jitterMs: number; loss: number; seed: number }

// One virtual clock for both directions. Reliable messages retain send order.
export function simulatedLink({ latencyMs, jitterMs, loss, seed }: Conditions) {
  const random = randomStream(seed)
  let now = 0
  let dropped = 0
  let closed = false
  const queue: { at: number; deliver: () => void }[] = []
  const endpoints = [0, 1].map(() => ({
    receive: (_message: Message) => {},
    close: () => {},
  }))
  function endpoint(id: number): Transport {
    const peer = endpoints[1 - id]
    let lastReliable = 0
    function send(message: Message) {
      if (closed) throw new Error('Transport closed')
      if (typeof message !== 'string' && random() < loss) {
        dropped++
        return
      }
      let at = now + Math.max(0, latencyMs + (random() * 2 - 1) * jitterMs)
      if (typeof message === 'string') at = lastReliable = Math.max(at, lastReliable)
      queue.push({ at, deliver: () => peer.receive(message) })
    }
    return {
      sendUnreliable: data => send(data.slice(0)),
      sendReliable: send,
      onMessage(handler) { endpoints[id].receive = handler },
      onClose(handler) { endpoints[id].close = handler },
      close() {
        if (closed) return
        closed = true
        queue.length = 0
        for (const side of endpoints) side.close()
      },
    }
  }
  return {
    client: endpoint(0), host: endpoint(1),
    get dropped() { return dropped },
    advance(ms: number) {
      now += ms
      queue.sort((a, b) => a.at - b.at)
      while (queue.length && queue[0].at <= now) queue.shift()!.deliver()
    },
  }
}
