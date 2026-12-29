import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mixer } from '../src/mixer.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('moves a fader until it is stopped or reaches the end', (t) => {
	t.mock.timers.enable({ apis: ['setInterval'] })
	const sent = []
	const logs = []
	const mixer = new Mixer((path, value) => sent.push([path, value]), {
		onLevel: () => {},
		onLog: (_level, message) => logs.push(message),
	})
	t.after(() => mixer.destroy())

	mixer.startFader('group', 2, 1, 500)
	t.mock.timers.tick(2000)
	assert.equal(logs.length, 1)

	mixer.setFader('group', 2, '3.1623')
	mixer.startFader('group', 2, -1, 500)
	mixer.startFader('group', 2, 1, 500)
	t.mock.timers.tick(5000)
	assert.deepEqual(sent, [
		['/mix/group/1/matrix/fader', 3.1623],
		['/mix/group/1/matrix/fader', 3.5481],
		['/mix/group/1/matrix/fader', 4],
	])

	mixer.startFader('group', 2, -1, 500)
	t.mock.timers.tick(500)
	mixer.stopFader('group', 2)
	t.mock.timers.tick(5000)
	assert.equal(sent.length, 4)
})

test('saved numbers and stop buttons are converted', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const action = (actionId, options) => ({ id: actionId, controlId: 'c', actionId, options })
	const result = UpgradeScripts[0](
		{ currentConfig: {} },
		{
			config: { host: '10.0.0.1', port: '37297' },
			actions: [
				action('aux_send', { channel: value('1 '), aux: value('3'), fad: value('1.0') }),
				action('main_fad_stop', { channel: value(1) }),
				action('channel_fad_stop', { channel: value(1) }),
				action('channel_mute', { channel: { isExpression: true, value: '2' }, mute: value('1') }),
			],
			feedbacks: [],
		},
	)
	assert.equal(result.updatedConfig.port, 37297)
	assert.deepEqual(
		result.updatedActions.map((a) => a.options),
		[{ channel: value(1), aux: value(3), fad: value('1.0') }, { main: value(1) }],
	)
})
