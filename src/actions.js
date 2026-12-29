import { FADER_LEVELS, TYPES } from './mixer.js'

const numberOption = (id, name) => ({ type: 'number', id, label: `${name} Number`, default: 1, min: 1, max: 256 })

const level = { type: 'dropdown', id: 'fad', label: 'Fader Level', default: '1.0', choices: FADER_LEVELS }

const rate = { type: 'number', id: 'rate', label: 'Rate (in ms)', default: 500, min: 10, max: 60000 }

const onOff = (id, label, on, off) => ({
	type: 'dropdown',
	id,
	label,
	default: '1',
	choices: [
		{ id: '1', label: on },
		{ id: '0', label: off },
	],
	disableAutoExpression: true,
})

export function getActions(instance) {
	const action = (name, options, run) => ({
		name,
		options,
		callback: (event) => instance.mixer && run(instance.mixer, event.options),
	})

	const actions = {}
	for (const [type, { name }] of Object.entries(TYPES)) {
		const number = numberOption(type, name)
		Object.assign(actions, {
			[`${type}_mute`]: action(
				`Set ${name} mute`,
				[number, onOff('mute', 'Mute / Unmute', 'Mute', 'Unmute')],
				(mixer, options) => mixer.setMute(type, options[type], options.mute === '1'),
			),
			[`${type}_fad`]: action(`${name} fader level`, [number, level], (mixer, options) =>
				mixer.setFader(type, options[type], options.fad),
			),
			[`${type}_fad_increase`]: action(`Increase ${name} fader level`, [number], (mixer, options) => {
				mixer.stepFader(type, options[type], 1)
			}),
			[`${type}_fad_increase_timer`]: action(
				`Increase ${name} Fader Level Continuously`,
				[number, rate],
				(mixer, options) => mixer.startFader(type, options[type], 1, options.rate),
			),
			[`${type}_fad_decrease`]: action(`Decrease ${name} fader level`, [number], (mixer, options) => {
				mixer.stepFader(type, options[type], -1)
			}),
			[`${type}_fad_decrease_timer`]: action(
				`Decrease ${name} Fader Level Continuously`,
				[number, rate],
				(mixer, options) => mixer.startFader(type, options[type], -1, options.rate),
			),
			[`${type}_fad_stop`]: action(`Stop Increasing/Decreasing ${name} Fader Level`, [number], (mixer, options) =>
				mixer.stopFader(type, options[type]),
			),
		})
	}
	for (const type of ['channel', 'group']) {
		const { name } = TYPES[type]
		actions[`${type}_solo`] = action(
			`Set Solo on ${name}`,
			[numberOption(type, name), onOff('bol', 'Solo On/Off', 'Solo On', 'Solo Off')],
			(mixer, options) => mixer.setSolo(type, options[type], options.bol === '1'),
		)
	}
	actions.aux_send = action(
		'Aux Send Levels',
		[numberOption('channel', 'Channel'), numberOption('aux', 'Aux'), level],
		(mixer, options) => mixer.setAuxSend(options.channel, options.aux, options.fad),
	)
	return actions
}
