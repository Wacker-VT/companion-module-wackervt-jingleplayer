import type { CompanionStaticUpgradeScript } from '@companion-module/base'
import type { ModuleConfig } from './config.js'
import { MIN_DB, pctToDb } from './volume.js'

const SET = ['master_set', 'pl_volume']
const STEP = ['master_step', 'pl_volume_step']

/** Optionen koennen ab Companion-API 2 als { isExpression, value } gespeichert sein */
function read(o: unknown): { isExpression: boolean; value: unknown } {
	if (o && typeof o === 'object' && 'value' in o) {
		const x = o as { isExpression?: boolean; value: unknown }
		return { isExpression: !!x.isExpression, value: x.value }
	}
	return { isExpression: false, value: o }
}

export const UpgradeScripts: CompanionStaticUpgradeScript<ModuleConfig>[] = [
	// 0.2.2: Lautstaerke in dB statt Prozent, gleiche Lautstaerke wie vorher
	(_context, props) => {
		const changed = []
		for (const a of props.actions) {
			const set = SET.includes(a.actionId)
			if (!set && !STEP.includes(a.actionId)) continue
			const key = set ? 'value' : 'step'
			const opts = a.options as Record<string, unknown>
			if (!(key in opts) || 'db' in opts) continue
			const old = read(opts[key])
			let db: { isExpression: boolean; value: unknown }
			if (old.isExpression) {
				const x = `(${String(old.value)})`
				db = { isExpression: true, value: set ? `${x} > 0 ? max(${MIN_DB}, 20 * log(${x} / 100) / log(10)) : ${MIN_DB}` : `${x} / 5` }
			} else {
				const n = Number(old.value)
				const v = set ? (pctToDb(n) ?? MIN_DB) : Math.sign(n) * Math.max(1, Math.round(Math.abs(n) / 5)) || 0
				db = { isExpression: false, value: v }
			}
			delete opts[key]
			opts.db = db
			changed.push(a)
		}
		return { updatedConfig: null, updatedSecrets: null, updatedActions: changed, updatedFeedbacks: [] }
	},
]
