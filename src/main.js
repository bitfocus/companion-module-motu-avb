import { InstanceBase, InstanceStatus } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { Mixer, TYPES } from './mixer.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class MotuAvbInstance extends InstanceBase {
	/** @type {Mixer | undefined} */
	mixer
	#variables = {}

	async init(config) {
		this.setActionDefinitions(getActions(this))
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		for (let i = 1; i <= 8; i++) this.#variables[`channel_${i}_faderlevel`] = { name: `Channel ${i} Fader Level` }
		this.setVariableDefinitions(this.#variables)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		if (!config.host) {
			this.updateStatus(InstanceStatus.BadConfig, 'Enter the address of the interface')
			return
		}
		this.mixer = new Mixer(
			(path, value) => this.oscSend(config.host, config.port || DEFAULT_PORT, path, [{ type: 'f', value }]),
			{
				onLevel: (type, number, level) => this.#showLevel(type, number, level),
				onLog: (level, message) => this.log(level, message),
			},
		)
		this.updateStatus(InstanceStatus.Ok)
	}

	async destroy() {
		this.mixer?.destroy()
		this.mixer = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#showLevel(type, number, level) {
		const id = `${type}_${number}_faderlevel`
		if (!this.#variables[id]) {
			this.#variables[id] = { name: `${TYPES[type].name} ${number} Fader Level` }
			this.setVariableDefinitions(this.#variables)
		}
		this.setVariableValues({ [id]: level })
	}
}
