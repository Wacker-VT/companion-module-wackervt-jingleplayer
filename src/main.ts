import { InstanceBase, InstanceStatus, type InstanceTypes, type SomeCompanionConfigField } from '@companion-module/base'
import { getActions, type ModuleApi } from './actions.js'
import { JingleClient } from './client.js'
import { getConfigFields, type ModuleConfig } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { buildPresets } from './presets.js'
import {
	EMPTY_STATE,
	buttonsKey,
	parseLine,
	type ButtonInfo,
	type Incoming,
	type StateInfo,
} from './protocol.js'
import { variableDefinitions, variableValues } from './variables.js'

export { UpgradeScripts } from './upgrades.js'

export interface ModuleTypes extends InstanceTypes {
	config: ModuleConfig
}

export default class ModuleInstance extends InstanceBase<ModuleTypes> implements ModuleApi {
	config!: ModuleConfig
	buttons: ButtonInfo[] = []
	st: StateInfo = EMPTY_STATE
	private bkey = ''
	private version = ''
	private client: JingleClient | null = null
	private pollTimer: NodeJS.Timeout | null = null
	private stateTimer: NodeJS.Timeout | null = null
	private tick = 0
	private defsBuilt = false
	private bankCount = 0

	async init(config: ModuleConfig, _isFirstInit: boolean): Promise<void> {
		this.config = config
		this.updateStatus(InstanceStatus.Connecting)
		this.rebuildDefinitions()
		this.start()
	}

	async destroy(): Promise<void> {
		this.stop()
	}

	async configUpdated(config: ModuleConfig): Promise<void> {
		this.config = config
		this.stop()
		this.updateStatus(InstanceStatus.Connecting)
		this.start()
	}

	getConfigFields(): SomeCompanionConfigField[] {
		return getConfigFields()
	}

	// ---- Verbindung ----
	send(line: string): void {
		this.client?.send(line)
	}

	private start(): void {
		const host = String(this.config.host || '127.0.0.1').trim()
		const port = Number(this.config.port) || 61012
		this.client = new JingleClient({
			onConnect: () => {
				this.updateStatus(InstanceStatus.Ok)
				this.send('VERSION')
				this.send('UPDATES ON')
				this.send('BUTTONS')
				this.send('STATE')
				this.refreshValues()
			},
			onDisconnect: (reason) => {
				this.updateStatus(InstanceStatus.ConnectionFailure, reason)
				this.st = EMPTY_STATE
				this.refreshValues()
			},
			onLine: (line) => this.handle(parseLine(line)),
		})
		this.client.connect(host, port)
		const ms = Math.min(5000, Math.max(250, Number(this.config.pollMs) || 500))
		this.pollTimer = setInterval(() => {
			this.tick++
			this.send('STATE')
			if (this.tick % Math.max(1, Math.round(5000 / ms)) === 0) this.send('BUTTONS')
		}, ms)
	}

	private stop(): void {
		if (this.pollTimer) clearInterval(this.pollTimer)
		if (this.stateTimer) clearTimeout(this.stateTimer)
		this.pollTimer = null
		this.stateTimer = null
		this.client?.close()
		this.client = null
	}

	// ---- Eingehende Zeilen ----
	private handle(msg: Incoming | null): void {
		if (!msg) return
		switch (msg.kind) {
			case 'version':
				this.version = msg.text
				this.refreshValues()
				break
			case 'buttons': {
				const key = buttonsKey(msg.list)
				this.buttons = msg.list
				if (key !== this.bkey || !this.defsBuilt) {
					this.bkey = key
					this.rebuildDefinitions()
				}
				this.refreshValues()
				break
			}
			case 'state': {
				this.st = msg.state
				const n = msg.state.banks?.length ?? 0
				if (n !== this.bankCount) {
					this.bankCount = n
					this.rebuildDefinitions() // Bank-Umschalt-Presets folgen der Bankanzahl
				}
				this.refreshValues()
				break
			}
			case 'event':
				// Zustand kurz nach einem Ereignis neu abfragen (gebuendelt)
				if (!this.stateTimer) {
					this.stateTimer = setTimeout(() => {
						this.stateTimer = null
						this.send('STATE')
					}, 60)
				}
				break
			default:
				break
		}
	}

	private refreshValues(): void {
		this.setVariableValues(variableValues(this.buttons, this.st, !!this.client?.connected, this.version))
		this.checkAllFeedbacks()
	}

	private rebuildDefinitions(): void {
		this.defsBuilt = true
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions(variableDefinitions(this.buttons))
		const { structure, presets } = buildPresets(this.label, this.buttons, this.st)
		this.setPresetDefinitions(structure, presets)
	}
}
