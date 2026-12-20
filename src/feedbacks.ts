import type { CompanionFeedbackDefinitions } from '@companion-module/base'
import { rgb as combineRgb } from './colors.js'
import { buttonChoices, type ModuleApi } from './actions.js'
import { findButton } from './protocol.js'

export const COLOR = {
	white: combineRgb(255, 255, 255),
	black: combineRgb(0, 0, 0),
	green: combineRgb(46, 158, 91),
	orange: combineRgb(231, 143, 10),
	red: combineRgb(198, 40, 40),
	navy: combineRgb(37, 69, 98),
}

export function getFeedbacks(m: ModuleApi): CompanionFeedbackDefinitions {
	const choices = buttonChoices(m.buttons)
	const btnOpt = {
		id: 'button',
		type: 'dropdown' as const,
		label: 'Button',
		choices,
		default: choices[0]?.id ?? '',
		allowCustom: true as const,
	}
	const playingOf = (ref: unknown) => {
		const b = findButton(m.buttons, String(ref ?? ''))
		return b ? m.st.playing.find((p) => p.id === b.id) : undefined
	}
	return {
		button_playing: {
			type: 'boolean',
			name: 'Button: playing',
			description: 'True while the button plays (also while it fades out)',
			defaultStyle: { bgcolor: COLOR.green, color: COLOR.white },
			options: [btnOpt],
			callback: (fb) => !!playingOf(fb.options.button),
		},
		button_fading: {
			type: 'boolean',
			name: 'Button: fading out',
			defaultStyle: { bgcolor: COLOR.orange, color: COLOR.black },
			options: [btnOpt],
			callback: (fb) => !!playingOf(fb.options.button)?.fading,
		},
		button_missing: {
			type: 'boolean',
			name: 'Button: file missing or not loadable',
			defaultStyle: { bgcolor: COLOR.red, color: COLOR.white },
			options: [btnOpt],
			callback: (fb) => {
				const b = findButton(m.buttons, String(fb.options.button ?? ''))
				return !!b && (!b.ok || m.st.loaded[b.id]?.ok === false)
			},
		},
		bank_active: {
			type: 'boolean',
			name: 'Bank: is the current bank',
			defaultStyle: { bgcolor: COLOR.navy, color: COLOR.white },
			options: [{ id: 'bank', type: 'number', label: 'Bank number', min: 1, max: 99, default: 1 }],
			callback: (fb) => m.st.bank + 1 === Number(fb.options.bank),
		},
		any_playing: {
			type: 'boolean',
			name: 'Any button playing',
			defaultStyle: { bgcolor: COLOR.green, color: COLOR.white },
			options: [],
			callback: () => m.st.playing.length > 0,
		},
		pl_state: {
			type: 'boolean',
			name: 'List player: state',
			defaultStyle: { bgcolor: COLOR.green, color: COLOR.white },
			options: [
				{
					id: 'state',
					type: 'dropdown',
					disableAutoExpression: true,
					label: 'State',
					default: 'playing',
					choices: [
						{ id: 'playing', label: 'Playing' },
						{ id: 'paused', label: 'Paused' },
						{ id: 'stopped', label: 'Stopped' },
					],
				},
			],
			callback: (fb) => m.st.player.state === String(fb.options.state),
		},
		pl_flag: {
			type: 'boolean',
			name: 'List player: option active',
			defaultStyle: { bgcolor: COLOR.orange, color: COLOR.black },
			options: [
				{
					id: 'flag',
					type: 'dropdown',
					disableAutoExpression: true,
					label: 'Option',
					default: 'shuffle',
					choices: [
						{ id: 'shuffle', label: 'Shuffle on' },
						{ id: 'single', label: 'Single mode' },
						{ id: 'repeat_all', label: 'Repeat all' },
						{ id: 'repeat_one', label: 'Repeat one track' },
						{ id: 'ducked', label: 'Music is ducked' },
					],
				},
			],
			callback: (fb) => {
				const p = m.st.player
				switch (String(fb.options.flag)) {
					case 'shuffle':
						return p.shuffle
					case 'single':
						return p.mode === 'single'
					case 'repeat_all':
						return p.repeat === 'all'
					case 'repeat_one':
						return p.repeat === 'one'
					case 'ducked':
						return p.ducked
					default:
						return false
				}
			},
		},
		pl_crossfading: {
			type: 'boolean',
			name: 'List player: crossfade in progress (player 0.11.0+)',
			defaultStyle: { bgcolor: COLOR.orange, color: COLOR.black },
			options: [],
			callback: () => (m.st.player.outgoing?.length ?? 0) > 0,
		},
		pl_track_next: {
			type: 'boolean',
			name: 'List player: track is selected / queued next',
			defaultStyle: { bgcolor: COLOR.orange, color: COLOR.black },
			options: [{ id: 'track', type: 'number', label: 'Track number', min: 1, max: 9999, default: 1 }],
			callback: (fb) => m.st.player.next === Number(fb.options.track),
		},
		pl_track: {
			type: 'boolean',
			name: 'List player: track is current',
			defaultStyle: { bgcolor: COLOR.green, color: COLOR.white },
			options: [{ id: 'track', type: 'number', label: 'Track number', min: 1, max: 9999, default: 1 }],
			callback: (fb) => m.st.player.index === Number(fb.options.track) && m.st.player.state !== 'stopped',
		},
	}
}
