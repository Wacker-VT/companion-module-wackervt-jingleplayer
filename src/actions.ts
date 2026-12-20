import type { CompanionActionDefinitions, DropdownChoice } from '@companion-module/base'
import type { ButtonInfo, StateInfo } from './protocol.js'

export interface ModuleApi {
	send(line: string): void
	buttons: ButtonInfo[]
	st: StateInfo
	label: string
}

export function buttonChoices(buttons: ButtonInfo[]): DropdownChoice[] {
	return buttons.map((b) => ({ id: b.addr, label: `${b.addr}  ${b.name}` }))
}

function secs(v: unknown): string {
	const s = String(v ?? '').trim().replace(',', '.')
	return /^\d+(\.\d+)?$/.test(s) ? s : ''
}

function clamp(n: number, lo: number, hi: number): number {
	return Math.min(hi, Math.max(lo, Math.round(n)))
}

export function getActions(m: ModuleApi): CompanionActionDefinitions {
	const choices = buttonChoices(m.buttons)
	const btnOpt = {
		id: 'button',
		type: 'dropdown' as const,
		label: 'Button',
		description: 'Pick a button, or type its ID (e.g. gong) or Bank/Row/Column (e.g. 1/2/3)',
		choices,
		default: choices[0]?.id ?? '',
		allowCustom: true as const,
	}
	const fadeOpt = {
		id: 'fade',
		type: 'textinput' as const,
		label: 'Fade time in seconds (empty = button default)',
		default: '',
		useVariables: true as const,
	}
	const ref = (v: unknown): string => String(v ?? '').trim()

	const withFade = (cmd: string) => async (e: { options: Record<string, unknown> }) => {
		const r = ref(e.options.button)
		if (!r) return
		const f = secs(e.options.fade)
		m.send(`${cmd} ${r}${f ? ' ' + f : ''}`)
	}
	const plain = (cmd: string) => async (e: { options: Record<string, unknown> }) => {
		const r = ref(e.options.button)
		if (r) m.send(`${cmd} ${r}`)
	}

	return {
		play: { name: 'Button: play', options: [btnOpt], callback: plain('PLAY') },
		stop: { name: 'Button: stop (fade out)', options: [btnOpt, fadeOpt], callback: withFade('STOP') },
		toggle: { name: 'Button: toggle start/stop', options: [btnOpt], callback: plain('TOGGLE') },
		exit_loop: { name: 'Button: leave loop region', options: [btnOpt], callback: plain('EXIT') },
		panic: {
			name: 'Panic (stop everything immediately, incl. list player)',
			options: [],
			callback: async () => m.send('PANIC'),
		},
		stop_all: {
			name: 'Stop all jingles (fade out all jingle buttons)',
			description: 'Fades out all jingle buttons; the list player keeps playing',
			options: [
				{
					id: 'fade',
					type: 'textinput',
					label: 'Fade time in seconds (empty = default from the player settings)',
					default: '',
					useVariables: true,
				},
			],
			callback: async (e) => {
				const f = secs(e.options.fade)
				m.send(f ? `STOPALL ${f}` : 'STOPALL')
			},
		},
		master_set: {
			name: 'Master volume: set',
			options: [{ id: 'value', type: 'number', label: 'Volume (%)', min: 0, max: 100, default: 100, step: 1 }],
			callback: async (e) => m.send(`MASTER ${clamp(Number(e.options.value), 0, 100)}`),
		},
		master_step: {
			name: 'Master volume: step',
			options: [{ id: 'step', type: 'number', label: 'Change by (%, negative = quieter)', min: -100, max: 100, default: 5, step: 1 }],
			callback: async (e) => m.send(`MASTER ${clamp(m.st.master + Number(e.options.step), 0, 100)}`),
		},
		bank: {
			name: 'Switch bank',
			options: [
				{
					id: 'bank',
					type: 'textinput',
					label: 'Bank number, name, NEXT or PREV',
					default: '1',
					useVariables: true,
				},
			],
			callback: async (e) => {
				const v = String(e.options.bank ?? '').trim()
				if (v) m.send(`BANK ${/\s/.test(v) ? `"${v}"` : v}`)
			},
		},
		pl_play: {
			name: 'List player: play (single mode: next track)',
			options: [{ id: 'track', type: 'textinput', label: 'Track number (empty = start/resume)', default: '', useVariables: true }],
			callback: async (e) => {
				const n = String(e.options.track ?? '').trim()
				m.send(/^\d+$/.test(n) ? `PLAYLIST TRACK ${n}` : 'PLAYLIST PLAY')
			},
		},
		pl_pick: {
			name: 'List player: select track (does not play)',
			options: [{ id: 'track', type: 'textinput', label: 'Track number', default: '1', useVariables: true }],
			callback: async (e) => {
				const n = String(e.options.track ?? '').trim()
				if (/^\d+$/.test(n)) m.send(`PLAYLIST PICK ${n}`)
			},
		},
		pl_seek: {
			name: 'List player: jump to position (seconds)',
			options: [{ id: 'sec', type: 'textinput', label: 'Position in seconds', default: '0', useVariables: true }],
			callback: async (e) => {
				const n = Number(String(e.options.sec ?? '').trim().replace(',', '.'))
				if (Number.isFinite(n) && n >= 0) m.send(`PLAYLIST SEEK ${Math.round(n * 10) / 10}`)
			},
		},
		pl_seek_rel: {
			name: 'List player: jump forward/back (seconds)',
			options: [{ id: 'delta', type: 'textinput', label: 'Seconds (negative = back)', default: '10', useVariables: true }],
			callback: async (e) => {
				const d = Number(String(e.options.delta ?? '').trim().replace(',', '.'))
				const p = m.st.player
				if (Number.isFinite(d) && p.state !== 'stopped') m.send(`PLAYLIST SEEK ${Math.max(0, Math.round((p.pos + d) * 10) / 10)}`)
			},
		},
		pl_pause: { name: 'List player: pause', options: [], callback: async () => m.send('PLAYLIST PAUSE') },
		pl_toggle: { name: 'List player: play/pause', options: [], callback: async () => m.send('PLAYLIST TOGGLE') },
		pl_stop: { name: 'List player: stop', options: [], callback: async () => m.send('PLAYLIST STOP') },
		pl_next: { name: 'List player: next track', options: [], callback: async () => m.send('PLAYLIST NEXT') },
		pl_prev: { name: 'List player: previous track', options: [], callback: async () => m.send('PLAYLIST PREV') },
		pl_select: {
			name: 'List player: select playlist',
			options: [{ id: 'list', type: 'textinput', label: 'Playlist number or name', default: '1', useVariables: true }],
			callback: async (e) => {
				const v = String(e.options.list ?? '').trim()
				if (v) m.send(`PLAYLIST SELECT ${/\s/.test(v) ? `"${v}"` : v}`)
			},
		},
		pl_volume: {
			name: 'List player: volume set',
			options: [{ id: 'value', type: 'number', label: 'Volume (%)', min: 0, max: 100, default: 100, step: 1 }],
			callback: async (e) => m.send(`PLAYLIST VOLUME ${clamp(Number(e.options.value), 0, 100)}`),
		},
		pl_volume_step: {
			name: 'List player: volume step',
			options: [{ id: 'step', type: 'number', label: 'Change by (%, negative = quieter)', min: -100, max: 100, default: 5, step: 1 }],
			callback: async (e) => m.send(`PLAYLIST VOLUME ${clamp(m.st.player.volume + Number(e.options.step), 0, 100)}`),
		},
		pl_repeat: {
			name: 'List player: repeat',
			options: [
				{
					id: 'mode',
					type: 'dropdown',
					disableAutoExpression: true,
					label: 'Repeat',
					default: 'cycle',
					choices: [
						{ id: 'cycle', label: 'Cycle off > all > one' },
						{ id: 'OFF', label: 'Off' },
						{ id: 'ALL', label: 'All' },
						{ id: 'ONE', label: 'One track' },
					],
				},
			],
			callback: async (e) => {
				const v = String(e.options.mode)
				if (v === 'cycle') {
					const next = { off: 'ALL', all: 'ONE', one: 'OFF' }[m.st.player.repeat] ?? 'OFF'
					m.send(`PLAYLIST REPEAT ${next}`)
				} else m.send(`PLAYLIST REPEAT ${v}`)
			},
		},
		pl_shuffle: {
			name: 'List player: shuffle',
			options: [
				{
					id: 'mode',
					type: 'dropdown',
					disableAutoExpression: true,
					label: 'Shuffle',
					default: 'TOGGLE',
					choices: [
						{ id: 'TOGGLE', label: 'Toggle' },
						{ id: 'ON', label: 'On' },
						{ id: 'OFF', label: 'Off' },
					],
				},
			],
			callback: async (e) => m.send(`PLAYLIST SHUFFLE ${String(e.options.mode)}`),
		},
		pl_mode: {
			name: 'List player: single mode',
			options: [
				{
					id: 'mode',
					type: 'dropdown',
					disableAutoExpression: true,
					label: 'Mode',
					default: 'TOGGLE',
					choices: [
						{ id: 'TOGGLE', label: 'Toggle' },
						{ id: 'SINGLE', label: 'Single (track by track)' },
						{ id: 'CONTINUOUS', label: 'Continuous' },
					],
				},
			],
			callback: async (e) => m.send(`PLAYLIST MODE ${String(e.options.mode)}`),
		},
		raw: {
			name: 'Send raw command',
			options: [{ id: 'cmd', type: 'textinput', label: 'Command line', default: 'VERSION', useVariables: true }],
			callback: async (e) => {
				const c = String(e.options.cmd ?? '').trim()
				if (c) m.send(c)
			},
		},
	}
}
