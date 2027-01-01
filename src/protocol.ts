// Protokoll des Wacker-VT Jingle Player (TCP, Textzeilen) und Zustandsmodell.
// Nichts in dieser Datei haengt von Companion ab, damit es sich einfach testen laesst.

export interface ButtonInfo {
	id: string
	name: string
	color: string
	bank: number
	bankName: string
	row: number
	col: number
	addr: string
	group: string
	output: string
	loop: boolean
	dur: number | null
	ok: boolean
}

export interface PlayingInfo {
	id: string
	pos: number
	dur: number | null
	fading: boolean
	loop: boolean
	looping: boolean
}

export interface PlayerState {
	state: 'playing' | 'paused' | 'stopped'
	list: string
	listName: string
	index: number
	name: string
	pos: number
	dur: number
	volume: number
	/** dB, null = mute (player 0.16.0+) */
	volumeDb?: number | null
	repeat: 'off' | 'all' | 'one'
	shuffle: boolean
	mode: 'continuous' | 'single'
	next: number
	/** Track numbers (1-based) currently fading out during a crossfade (player 0.11.0+) */
	outgoing?: number[]
	crossfade: number
	output: string
	ducked: boolean
}


export interface StateInfo {
	master: number
	/** dB, null = mute (player 0.16.0+) */
	masterDb?: number | null
	bank: number // 0-basiert
	audioReady: boolean
	playing: PlayingInfo[]
	loaded: Record<string, { ok?: boolean; dur?: number } | undefined>
	player: PlayerState
	banks?: { id: string; name: string }[]
}

export const EMPTY_PLAYER: PlayerState = {
	state: 'stopped',
	list: '',
	listName: '',
	index: 0,
	name: '',
	pos: 0,
	dur: 0,
	volume: 100,
	repeat: 'off',
	shuffle: false,
	mode: 'continuous',
	next: 0,
	crossfade: 0,
	output: '',
	ducked: false,
}

export const EMPTY_STATE: StateInfo = {
	master: 100,
	bank: 0,
	audioReady: false,
	playing: [],
	loaded: {},
	player: EMPTY_PLAYER,
}

export type Incoming =
	| { kind: 'buttons'; list: ButtonInfo[] }
	| { kind: 'state'; state: StateInfo }
	| { kind: 'event'; name: string; args: string[]; raw: string }
	| { kind: 'version'; text: string }
	| { kind: 'reply'; text: string }

function tryJson<T>(text: string): T | null {
	try {
		return JSON.parse(text) as T
	} catch {
		return null
	}
}

export function parseLine(line: string): Incoming | null {
	const l = line.trim()
	if (!l) return null
	if (l.startsWith('BUTTONS ')) {
		const list = tryJson<ButtonInfo[]>(l.slice(8))
		return list ? { kind: 'buttons', list } : null
	}
	if (l.startsWith('STATE ')) {
		const st = tryJson<StateInfo>(l.slice(6))
		if (!st) return null
		return { kind: 'state', state: { ...EMPTY_STATE, ...st, player: { ...EMPTY_PLAYER, ...(st.player || {}) } } }
	}
	if (l.startsWith('EVENT ')) {
		const parts = l.slice(6).split(/\s+/)
		return { kind: 'event', name: (parts[0] || '').toUpperCase(), args: parts.slice(1), raw: l.slice(6) }
	}
	if (l.startsWith('VERSION ')) return { kind: 'version', text: l.slice(8) }
	return { kind: 'reply', text: l }
}

/** Bank/Zeile/Spalte oder ID in eine Taste aufloesen */
export function findButton(list: ButtonInfo[], ref: string): ButtonInfo | undefined {
	const r = String(ref || '').trim()
	if (!r) return undefined
	return list.find((b) => b.addr === r) || list.find((b) => b.id.toLowerCase() === r.toLowerCase())
}

export function fmtTime(sec: number | null | undefined): string {
	if (sec == null || !isFinite(sec) || sec < 0) return '0:00'
	const s = Math.floor(sec + 0.0001)
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Variablen-ID einer Taste, z. B. btn_1_2_3 */
export function btnVar(b: Pick<ButtonInfo, 'bank' | 'row' | 'col'>): string {
	return `btn_${b.bank}_${b.row}_${b.col}`
}

/** Rueckwaertszaehler "-0:07" fuer eine laufende Taste, sonst Dauer, sonst leer */
export function buttonTime(b: ButtonInfo, st: StateInfo): string {
	const p = st.playing.find((x) => x.id === b.id)
	if (p) {
		if (p.looping || (p.loop && !p.dur)) return 'LOOP'
		if (p.dur) return '-' + fmtTime(Math.max(0, p.dur - p.pos))
		return fmtTime(p.pos)
	}
	return b.dur ? fmtTime(b.dur) : ''
}

/** Einfache Stabilitaets-Pruefsumme der Tastenliste (erkennt Aenderungen) */
export function buttonsKey(list: ButtonInfo[]): string {
	return list.map((b) => [b.id, b.name, b.color, b.addr, b.ok ? 1 : 0].join('|')).join(';')
}
