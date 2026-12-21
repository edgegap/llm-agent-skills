/// <reference types="vite/client" />
// Online play: Find Match through the Edgegap matchmaker, then a WebSocket to the match's server.
// The server runs src/rules.ts; this page only sends keys and draws the server's snapshots.
//
// Matchmaker URL and client Auth Token (Edgegap dashboard, Matchmaker page; made for browser
// clients, never an Edgegap API token): src/config.local.ts (git-ignored), or the query
// parameters ?mm=<url>&token=<token>. ?server=ws://127.0.0.1:7777 skips the matchmaker and joins
// a server directly (local testing).
import { getConnectionUrl } from '@edgegap/sdk'
import { GroupAgent } from '@edgegap/sdk/matchmaking'

const local = Object.values(import.meta.glob<{ default: { url?: string; token?: string } }>('./config.local.ts', { eager: true }))[0]?.default ?? {}
const params = new URLSearchParams(location.search)
const MM_URL = params.get('mm') ?? local.url ?? ''
const MM_TOKEN = params.get('token') ?? local.token ?? ''
const DIRECT = params.get('server')
const PROFILE = 'neon-orb-brawl'

export type NetDrone = { id: number; bot: boolean; x: number; y: number; fx: number; fy: number; score: number; dash: boolean; hit: boolean; cooldown: number }
export type NetOrb = { id: number; x: number; y: number; dropped: boolean; grace: boolean }
export type Snapshot = {
  seats: Record<string, number>; names: string[]; remaining?: number; winners?: number[]
  drones?: NetDrone[]; orbs?: NetOrb[]
}
export type ServerState = { t: 'state'; phase: 'waiting' | 'countdown' | 'playing' | 'over'; timer: number | null; waitingFor: number | null; s: Snapshot; at: number }

export const onlineConfigured = () => !!DIRECT || (!!MM_URL && !!MM_TOKEN)

export class OnlineSession {
  playerId = 0
  latest?: ServerState
  previous?: ServerState
  closed = false
  private ws?: WebSocket
  private agent?: GroupAgent
  private cancelled = false
  private heartbeat?: number

  constructor(private status: (text: string) => void, private onState: (s: ServerState) => void, private onClose: (why: string) => void) {}

  async start(name: string): Promise<void> {
    if (DIRECT) return this.connect(DIRECT, name)
    this.status('Finding a match…')
    this.agent = new GroupAgent({ baseUrl: MM_URL, authToken: MM_TOKEN, logGroupUpdates: false })
    this.agent.initialize(undefined, ({ current }) => {
      if (current?.status && !this.cancelled) this.status(`Matchmaker: ${current.status.toLowerCase()}…`)
    })
    await this.agent.createGroup({ profile: PROFILE, attributes: {}, is_ready: true }, true)
    const assignment = await this.agent.nextAssignment()
    if (this.cancelled) return
    const ticket = this.agent.group?.current?.ticket_id ?? undefined
    this.agent.dispose()
    this.agent = undefined
    await this.connect(getConnectionUrl(assignment, 'gameport'), name, ticket)
  }

  /** Servers take a few seconds to accept connections after the matchmaker assigns them: retry. */
  private connect(url: string, name: string, ticket?: string): Promise<void> {
    this.status('Connecting to the match server…')
    return new Promise((resolve, reject) => {
      let tries = 0
      const attempt = () => {
        if (this.cancelled) return
        tries++
        const ws = new WebSocket(url)
        let welcomed = false
        ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', name, ticket }))
        ws.onmessage = e => {
          const msg = JSON.parse(e.data)
          if (msg.t === 'welcome' && !welcomed) {
            welcomed = true
            this.ws = ws
            this.playerId = msg.id
            this.heartbeat = window.setInterval(() => ws.readyState === 1 && ws.send('{"t":"ping"}'), 5000)
            resolve()
          } else if (msg.t === 'state') {
            this.previous = this.latest
            this.latest = { ...msg, at: performance.now() }
            this.onState(this.latest!)
          } else if (msg.t === 'error') reject(new Error(msg.message))
        }
        ws.onclose = () => {
          if (!welcomed) {
            if (tries < 20) setTimeout(attempt, 1000)
            else reject(new Error('Could not reach the game server'))
            return
          }
          clearInterval(this.heartbeat)
          if (!this.closed) { this.closed = true; this.onClose('Disconnected from the match server') }
        }
      }
      attempt()
    })
  }

  send(x: number, y: number, dash: boolean): void {
    if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ t: 'input', x, y, dash }))
  }

  /** My drone, once the server has seated me. */
  seat(): number | undefined {
    return this.latest?.s.seats[String(this.playerId)]
  }

  stop(): void {
    this.cancelled = true
    this.closed = true
    clearInterval(this.heartbeat)
    this.agent?.dispose()
    this.agent = undefined
    this.ws?.close()
  }
}
