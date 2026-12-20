import type { SomeCompanionConfigField } from '@companion-module/base'

// Als "type" (nicht "interface"), damit der Typ zu JsonObject passt.
export type ModuleConfig = {
	host: string
	port: number
	pollMs: number
}

export function getConfigFields(): SomeCompanionConfigField[] {
	return [
		{
			type: 'static-text',
			id: 'info',
			width: 12,
			label: 'Wacker-VT Jingle Player',
			value:
				'Connects to the TCP control port of the Jingle Player (default 61012). Buttons and presets are discovered automatically from the player.',
		},
		{
			type: 'textinput',
			id: 'host',
			label: 'Target IP / host name',
			width: 8,
			default: '127.0.0.1',
		},
		{
			type: 'number',
			id: 'port',
			label: 'TCP port',
			width: 4,
			min: 1,
			max: 65535,
			default: 61012,
		},
		{
			type: 'number',
			id: 'pollMs',
			label: 'Status refresh (ms)',
			description: 'How often the player state is queried for remaining times and fading. 250 to 5000.',
			width: 4,
			min: 250,
			max: 5000,
			default: 500,
		},
	]
}
