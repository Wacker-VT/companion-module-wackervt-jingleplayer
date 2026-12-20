import { btnVar, buttonTime, fmtTime, type ButtonInfo, type StateInfo } from './protocol.js'

export function variableDefinitions(buttons: ButtonInfo[]): Record<string, { name: string }> {
	const defs: Record<string, { name: string }> = {
		connected: { name: 'Connected to the player (1/0)' },
		version: { name: 'Player version' },
		master: { name: 'Master volume (%)' },
		bank: { name: 'Current bank number' },
		bank_name: { name: 'Current bank name' },
		playing_count: { name: 'Number of playing buttons' },
		pl_state: { name: 'List player state (playing/paused/stopped)' },
		pl_list: { name: 'List player: playlist name' },
		pl_track: { name: 'List player: track name' },
		pl_index: { name: 'List player: track number' },
		pl_next: { name: 'List player: selected / queued next track number (0 = none)' },
		pl_crossfading: { name: 'List player: crossfade in progress (1/0)' },
		pl_fading_out: { name: 'List player: track numbers fading out (comma separated)' },
		pl_pos: { name: 'List player: position' },
		pl_dur: { name: 'List player: track length' },
		pl_remaining: { name: 'List player: remaining time' },
		pl_volume: { name: 'List player: volume (%)' },
		pl_repeat: { name: 'List player: repeat (off/all/one)' },
		pl_shuffle: { name: 'List player: shuffle (on/off)' },
		pl_mode: { name: 'List player: mode (single/continuous)' },
	}
	for (const b of buttons) {
		const v = btnVar(b)
		defs[`${v}_name`] = { name: `Button ${b.addr}: name` }
		defs[`${v}_time`] = { name: `Button ${b.addr}: remaining time / length` }
	}
	return defs
}

export function variableValues(
	buttons: ButtonInfo[],
	st: StateInfo,
	connected: boolean,
	version: string,
): Record<string, string | number> {
	const p = st.player
	const bank = st.bank + 1
	const bankName = buttons.find((b) => b.bank === bank)?.bankName ?? st.banks?.[st.bank]?.name ?? ''
	const values: Record<string, string | number> = {
		connected: connected ? 1 : 0,
		version,
		master: st.master,
		bank,
		bank_name: bankName,
		playing_count: st.playing.length,
		pl_state: p.state,
		pl_list: p.listName,
		pl_track: p.name,
		pl_index: p.index,
		pl_next: p.next,
		pl_crossfading: p.outgoing?.length ? 1 : 0,
		pl_fading_out: (p.outgoing ?? []).join(','),
		pl_pos: fmtTime(p.pos),
		pl_dur: fmtTime(p.dur),
		pl_remaining: p.dur ? '-' + fmtTime(Math.max(0, p.dur - p.pos)) : '',
		pl_volume: p.volume,
		pl_repeat: p.repeat,
		pl_shuffle: p.shuffle ? 'on' : 'off',
		pl_mode: p.mode,
	}
	for (const b of buttons) {
		const v = btnVar(b)
		values[`${v}_name`] = b.name
		values[`${v}_time`] = buttonTime(b, st)
	}
	return values
}
