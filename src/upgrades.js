import { DEFAULT_PORT } from './config.js'

const NUMBER_OPTIONS = ['channel', 'main', 'group', 'monitor', 'aux', 'rate']

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: numbers were text, and the ready-made stop buttons for mains, groups and monitors used the channel option
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		for (const action of actions) {
			const { options } = action
			let changed = false
			const type = /^(main|group|monitor)_fad_stop$/.exec(action.actionId)?.[1]
			if (type && options.channel) {
				options[type] ??= options.channel
				delete options.channel
				changed = true
			}
			for (const id of NUMBER_OPTIONS) {
				const option = options[id]
				if (typeof option?.value !== 'string' || option.isExpression || !Number(option.value)) continue
				option.value = Number(option.value)
				changed = true
			}
			if (changed) result.updatedActions.push(action)
		}
		return result
	},
]
