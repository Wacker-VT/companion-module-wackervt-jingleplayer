import * as net from 'node:net'

export interface ClientEvents {
	onLine: (line: string) => void
	onConnect: () => void
	onDisconnect: (reason: string) => void
}

/** Kleiner TCP-Client mit Zeilenpuffer und automatischem Wiederverbinden. */
export class JingleClient {
	private socket: net.Socket | null = null
	private buf = ''
	private timer: NodeJS.Timeout | null = null
	private wanted = false
	private host = ''
	private port = 0
	connected = false

	constructor(private readonly ev: ClientEvents) {}

	connect(host: string, port: number): void {
		this.close()
		this.host = host
		this.port = port
		this.wanted = true
		this.open()
	}

	private open(): void {
		if (!this.wanted) return
		const s = new net.Socket()
		this.socket = s
		s.setEncoding('utf8')
		s.setNoDelay(true)
		s.setKeepAlive(true, 10000)
		s.on('connect', () => {
			this.connected = true
			this.buf = ''
			this.ev.onConnect()
		})
		s.on('data', (chunk: string) => {
			this.buf += chunk
			if (this.buf.length > 4_000_000) this.buf = ''
			let i: number
			while ((i = this.buf.search(/\r?\n/)) >= 0) {
				const line = this.buf.slice(0, i)
				this.buf = this.buf.slice(this.buf[i] === '\r' ? i + 2 : i + 1)
				if (line.trim()) this.ev.onLine(line)
			}
		})
		const lost = (reason: string): void => {
			if (this.socket !== s) return
			const was = this.connected
			this.connected = false
			this.socket = null
			s.destroy()
			if (was || this.wanted) this.ev.onDisconnect(reason)
			this.retry()
		}
		s.on('error', (e: Error) => lost(e.message))
		s.on('close', () => lost('closed'))
		s.connect(this.port, this.host)
	}

	private retry(): void {
		if (!this.wanted || this.timer) return
		this.timer = setTimeout(() => {
			this.timer = null
			this.open()
		}, 3000)
	}

	send(line: string): boolean {
		if (!this.socket || !this.connected) return false
		this.socket.write(line.replace(/[\r\n]+/g, ' ') + '\r\n')
		return true
	}

	close(): void {
		this.wanted = false
		if (this.timer) clearTimeout(this.timer)
		this.timer = null
		if (this.socket) {
			const s = this.socket
			this.socket = null
			s.destroy()
		}
		this.connected = false
	}
}
