// Lautstaerke in dB. Der Player meldet masterDb/volumeDb (ab 0.16.0-pi.3); aeltere Player nur Prozent (100 = 0 dB).

export const MIN_DB = -60

/** Prozent in dB, null = stumm */
export function pctToDb(pct: number): number | null {
	if (!(pct > 0)) return null
	return Math.max(MIN_DB, Math.min(0, Math.round(200 * Math.log10(pct / 100)) / 10))
}

export function dbToPct(db: number | null): number {
	if (db === null || db < MIN_DB) return 0
	return Math.round(100 * Math.pow(10, Math.min(0, db) / 20))
}

/** um d dB aendern; unter -60 dB folgt stumm, aus stumm heraus geht es bei -60 dB weiter */
export function stepDb(db: number | null, d: number): number | null {
	if (db === null) return d > 0 ? MIN_DB : null
	const v = Math.round((db + d) * 10) / 10
	return v < MIN_DB ? null : Math.min(0, v)
}

/** Anzeige fuer Variablen: "-12.5" bzw. "-inf" */
export function dbText(db: number | null): string {
	return db === null ? '-inf' : db.toFixed(1)
}

/** dB-Wert aus dem Zustand; current = der Player versteht dB-Befehle */
export function readDb(db: number | null | undefined, pct: number): { db: number | null; native: boolean } {
	return db === undefined ? { db: pctToDb(pct), native: false } : { db, native: true }
}

/** Textbefehl zum Setzen (MASTER oder PLAYLIST VOLUME) */
export function setCommand(cmd: string, db: number | null, native: boolean): string {
	if (!native) return `${cmd} ${dbToPct(db)}`
	return db === null ? `${cmd} -inf` : `${cmd} ${db}dB`
}
