import { combineRgb } from '@companion-module/base'
import { TYPES } from './mixer.js'

export function getPresets() {
	const presets = {}
	for (const [type, { name }] of Object.entries(TYPES)) {
		for (const [direction, sign] of [
			['increase', '+'],
			['decrease', '-'],
		]) {
			const text = `${name} Fader ${sign}`
			presets[`${type}_${direction}`] = {
				type: 'simple',
				name: text,
				style: { text, size: 14, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
				steps: [
					{
						down: [{ actionId: `${type}_fad_${direction}_timer`, options: { [type]: 1, rate: 500 } }],
						up: [{ actionId: `${type}_fad_stop`, options: { [type]: 1 } }],
					},
				],
				feedbacks: [],
			}
		}
	}
	return { presets, structure: [{ id: 'fader', name: 'Fader Level', definitions: Object.keys(presets) }] }
}
