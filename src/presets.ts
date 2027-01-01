import type { CompanionPresetDefinitions, CompanionPresetSection } from '@companion-module/base'
import { rgb as combineRgb } from './colors.js'
import { btnVar, type ButtonInfo, type StateInfo } from './protocol.js'
import { COLOR } from './feedbacks.js'

const BUTTON_COLORS: Record<string, number> = {
	navy: combineRgb(37, 69, 98),
	orange: combineRgb(231, 143, 10),
	green: combineRgb(46, 125, 80),
	red: combineRgb(160, 40, 40),
	blue: combineRgb(40, 100, 170),
	teal: combineRgb(30, 130, 130),
	purple: combineRgb(110, 60, 150),
	grey: combineRgb(100, 110, 120),
	black: combineRgb(20, 20, 20),
}

export interface PresetResult {
	structure: CompanionPresetSection[]
	presets: CompanionPresetDefinitions
}

export function buildPresets(label: string, buttons: ButtonInfo[], st: StateInfo): PresetResult {
	const presets: CompanionPresetDefinitions = {}
	const structure: CompanionPresetSection[] = []
	const v = (name: string): string => `$(${label}:${name})`

	// ---- Tasten je Bank ----
	const banks = new Map<number, { name: string; ids: string[] }>()
	for (const b of buttons) {
		const id = `button_${btnVar(b)}`
		presets[id] = {
			type: 'simple',
			name: `${b.addr} ${b.name}`,
			style: {
				text: `${v(btnVar(b) + '_name')}\\n${v(btnVar(b) + '_time')}`,
				size: '14',
				color: COLOR.white,
				bgcolor: BUTTON_COLORS[b.color] ?? BUTTON_COLORS.navy,
			},
			steps: [{ down: [{ actionId: 'play', options: { button: b.addr } }], up: [] }],
			feedbacks: [
				{ feedbackId: 'button_playing', options: { button: b.addr }, style: { bgcolor: COLOR.green, color: COLOR.white } },
				{ feedbackId: 'button_fading', options: { button: b.addr }, style: { bgcolor: COLOR.orange, color: COLOR.black } },
				{ feedbackId: 'button_missing', options: { button: b.addr }, style: { bgcolor: COLOR.red, color: COLOR.white } },
			],
		}
		const g = banks.get(b.bank) ?? { name: b.bankName, ids: [] }
		g.ids.push(id)
		banks.set(b.bank, g)
	}
	const bankDefs = [...banks.entries()]
		.sort((a, b) => a[0] - b[0])
		.map(([n, g]) => ({ id: `bank_${n}`, type: 'simple' as const, name: `Bank ${n}: ${g.name}`, presets: g.ids }))
	if (bankDefs.length) structure.push({ id: 'buttons', name: 'Jingle buttons', definitions: bankDefs })

	// ---- Steuerung ----
	const ctl: string[] = []
	const add = (id: string, p: CompanionPresetDefinitions[string]): void => {
		presets[id] = p
		ctl.push(id)
	}
	add('ctl_panic', {
		type: 'simple',
		name: 'Panic',
		style: { text: 'PANIC', size: '18', color: COLOR.white, bgcolor: COLOR.red },
		steps: [{ down: [{ actionId: 'panic', options: {} }], up: [] }],
		feedbacks: [],
	})
	add('ctl_stopall', {
		type: 'simple',
		name: 'Stop all jingles',
		style: { text: 'STOP ALL\\nJINGLES', size: '18', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'stop_all', options: { fade: '' } }], up: [] }],
		feedbacks: [{ feedbackId: 'any_playing', options: {}, style: { bgcolor: COLOR.green, color: COLOR.white } }],
	})
	add('ctl_master', {
		type: 'simple',
		name: 'Master volume display',
		style: { text: `MASTER\\n${v('master_db')} dB`, size: '14', color: COLOR.white, bgcolor: COLOR.navy },
		steps: [{ down: [], up: [] }],
		feedbacks: [],
	})
	for (const d of [1, -1, 3, -3]) {
		add(`ctl_master_${d > 0 ? 'up' : 'down'}_${Math.abs(d)}`, {
			type: 'simple',
			name: `Master ${d > 0 ? '+' : ''}${d} dB`,
			style: { text: `MASTER\\n${d > 0 ? '+' : ''}${d} dB`, size: '14', color: COLOR.white, bgcolor: COLOR.navy },
			steps: [{ down: [{ actionId: 'master_step', options: { db: d } }], up: [] }],
			feedbacks: [],
		})
	}
	structure.push({
		id: 'control',
		name: 'Control',
		definitions: [{ id: 'control_main', type: 'simple', name: 'Panic and master', presets: [...ctl] }],
	})

	// ---- Banken umschalten ----
	const bankIds: string[] = []
	const bankCount = Math.max(1, Math.min(12, st.banks?.length ?? new Set(buttons.map((b) => b.bank)).size ?? 1))
	for (let n = 1; n <= bankCount; n++) {
		const id = `switch_bank_${n}`
		presets[id] = {
			type: 'simple',
			name: `Show bank ${n}`,
			style: { text: `BANK\\n${n}`, size: '18', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
			steps: [{ down: [{ actionId: 'bank', options: { bank: String(n) } }], up: [] }],
			feedbacks: [{ feedbackId: 'bank_active', options: { bank: n }, style: { bgcolor: COLOR.navy, color: COLOR.white } }],
		}
		bankIds.push(id)
	}
	structure.push({
		id: 'banks',
		name: 'Banks',
		definitions: [{ id: 'banks_switch', type: 'simple', name: 'Switch bank', presets: bankIds }],
	})

	// ---- Playlist ----
	const pl: string[] = []
	const addPl = (id: string, p: CompanionPresetDefinitions[string]): void => {
		presets[id] = p
		pl.push(id)
	}
	addPl('pl_toggle', {
		type: 'simple',
		name: 'Playlist play/pause',
		style: { text: `PLAY\\n${v('pl_state')}`, size: '14', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'pl_toggle', options: {} }], up: [] }],
		feedbacks: [
			{ feedbackId: 'pl_state', options: { state: 'playing' }, style: { bgcolor: COLOR.green, color: COLOR.white } },
			{ feedbackId: 'pl_state', options: { state: 'paused' }, style: { bgcolor: COLOR.orange, color: COLOR.black } },
		],
	})
	addPl('pl_stop', {
		type: 'simple',
		name: 'Playlist stop',
		style: { text: 'STOP', size: '18', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'pl_stop', options: {} }], up: [] }],
		feedbacks: [],
	})
	addPl('pl_prev', {
		type: 'simple',
		name: 'Playlist previous',
		style: { text: '<< PREV', size: '14', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'pl_prev', options: {} }], up: [] }],
		feedbacks: [],
	})
	addPl('pl_next', {
		type: 'simple',
		name: 'Playlist next',
		style: { text: 'NEXT >>', size: '14', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'pl_next', options: {} }], up: [] }],
		feedbacks: [],
	})
	addPl('pl_info', {
		type: 'simple',
		name: 'Playlist current track',
		style: { text: `${v('pl_track')}\\n${v('pl_remaining')}`, size: '14', color: COLOR.white, bgcolor: COLOR.navy },
		steps: [{ down: [], up: [] }],
		feedbacks: [{ feedbackId: 'pl_crossfading', options: {}, style: { bgcolor: COLOR.orange, color: COLOR.black } }],
	})
	addPl('pl_single', {
		type: 'simple',
		name: 'Playlist single mode',
		style: { text: 'SINGLE\\nMODE', size: '14', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'pl_mode', options: { mode: 'TOGGLE' } }], up: [] }],
		feedbacks: [{ feedbackId: 'pl_flag', options: { flag: 'single' }, style: { bgcolor: COLOR.orange, color: COLOR.black } }],
	})
	addPl('pl_shuffle', {
		type: 'simple',
		name: 'Playlist shuffle',
		style: { text: 'SHUFFLE', size: '14', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'pl_shuffle', options: { mode: 'TOGGLE' } }], up: [] }],
		feedbacks: [{ feedbackId: 'pl_flag', options: { flag: 'shuffle' }, style: { bgcolor: COLOR.orange, color: COLOR.black } }],
	})
	addPl('pl_repeat', {
		type: 'simple',
		name: 'Playlist repeat',
		style: { text: `REPEAT\\n${v('pl_repeat')}`, size: '14', color: COLOR.white, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'pl_repeat', options: { mode: 'cycle' } }], up: [] }],
		feedbacks: [
			{ feedbackId: 'pl_flag', options: { flag: 'repeat_all' }, style: { bgcolor: COLOR.orange, color: COLOR.black } },
			{ feedbackId: 'pl_flag', options: { flag: 'repeat_one' }, style: { bgcolor: COLOR.orange, color: COLOR.black } },
		],
	})
	addPl('pl_vol_display', {
		type: 'simple',
		name: 'Playlist volume display',
		style: { text: `PLAYLIST\\n${v('pl_volume_db')} dB`, size: '14', color: COLOR.white, bgcolor: COLOR.navy },
		steps: [{ down: [], up: [] }],
		feedbacks: [{ feedbackId: 'pl_flag', options: { flag: 'ducked' }, style: { bgcolor: COLOR.orange, color: COLOR.black } }],
	})
	for (const d of [1, -1, 3, -3]) {
		addPl(`pl_vol_${d > 0 ? 'up' : 'down'}_${Math.abs(d)}`, {
			type: 'simple',
			name: `Playlist volume ${d > 0 ? '+' : ''}${d} dB`,
			style: { text: `PLAYLIST\\n${d > 0 ? '+' : ''}${d} dB`, size: '14', color: COLOR.white, bgcolor: COLOR.navy },
			steps: [{ down: [{ actionId: 'pl_volume_step', options: { db: d } }], up: [] }],
			feedbacks: [],
		})
	}
	structure.push({
		id: 'list_player',
		name: 'Playlist',
		definitions: [{ id: 'list_player_main', type: 'simple', name: 'Background music', presets: pl }],
	})
	return { structure, presets }
}
