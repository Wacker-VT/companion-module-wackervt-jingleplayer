// Erzeugt THIRD-PARTY-LICENSES.txt aus den tatsaechlich installierten Laufzeit-Paketen (nach "yarn install").
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const nm = path.join(root, 'node_modules')
const seen = new Set()
const out = [
	'THIRD-PARTY-LICENSES',
	'companion-module-wackervt-jingleplayer (MIT, siehe LICENSE / see LICENSE)',
	'',
	'Laufzeit-Abhaengigkeiten und ihre Lizenzen / runtime dependencies and their licenses',
	'',
]
const LIC = /^(licen[sc]e|copying)(\.(md|txt))?$/i

function walk(name) {
	if (seen.has(name)) return
	seen.add(name)
	const dir = path.join(nm, name)
	let pkg
	try {
		pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
	} catch {
		return
	}
	const f = fs.readdirSync(dir).find((n) => LIC.test(n))
	out.push('='.repeat(78), `${name} ${pkg.version}`, `License: ${typeof pkg.license === 'string' ? pkg.license : JSON.stringify(pkg.license)}`, '='.repeat(78))
	out.push(f ? fs.readFileSync(path.join(dir, f), 'utf8').trim() : '(no license file in package)', '')
	for (const d of Object.keys(pkg.dependencies || {})) walk(d)
}
const own = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
for (const d of Object.keys(own.dependencies || {})) walk(d)
fs.writeFileSync(path.join(root, 'THIRD-PARTY-LICENSES.txt'), out.join('\n'))
console.log(`THIRD-PARTY-LICENSES.txt written (${seen.size} packages)`)
