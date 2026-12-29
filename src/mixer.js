export const TYPES = {
	channel: { name: 'Channel', path: 'chan' },
	main: { name: 'Main', path: 'main' },
	group: { name: 'Group', path: 'group' },
	monitor: { name: 'Monitor', path: 'monitor' },
}

// Ids are the linear values the interface uses. They are saved in buttons, so don't change them.
export const FADER_LEVELS = [
	['- ∞', '0.0'],
	['-60 dB', '0.001'],
	['-55 dB', '0.00178'],
	['-50 dB', '0.00315'],
	['-45 dB', '0.00562'],
	['-42 dB', '0.00794'],
	['-40 dB', '0.01'],
	['-39 dB', '0.01122'],
	['-38 dB', '0.01259'],
	['-37 dB', '0.01412'],
	['-36 dB', '0.01584'],
	['-35 dB', '0.0178'],
	['-34 dB', '0.01996'],
	['-33 dB', '0.02239'],
	['-32 dB', '0.02512'],
	['-31 dB', '0.02818'],
	['-30 dB', '0.0315'],
	['-29 dB', '0.03548'],
	['-28 dB', '0.03981'],
	['-27 dB', '0.04467'],
	['-26 dB', '0.05012'],
	['-25 dB', '0.0562'],
	['-24 dB', '0.06309'],
	['-23 dB', '0.07079'],
	['-22 dB', '0.07943'],
	['-21 dB', '0.08913'],
	['-20 dB', '0.1'],
	['-19 dB', '0.11220'],
	['-18 dB', '0.126'],
	['-17 dB', '0.14125'],
	['-16 dB', '0.15849'],
	['-15 dB', '0.178'],
	['-14 dB', '0.19953'],
	['-13 dB', '0.22387'],
	['-12 dB', '0.25'],
	['-11 dB', '0.28184'],
	['-10 dB', '0.31623'],
	['-9 dB', '0.355'],
	['-8 dB', '0.39811'],
	['-7 dB', '0.44668'],
	['-6 dB', '0.5'],
	['-5 dB', '0.56'],
	['-4 dB', '0.63'],
	['-3 dB', '0.71'],
	['-2 dB', '0.779'],
	['-1 dB', '0.89'],
	['0 dB', '1.0'],
	['+1 dB', '1.12'],
	['+2 dB', '1.26'],
	['+3 dB', '1.42'],
	['+4 dB', '1.59'],
	['+5 dB', '1.77'],
	['+6 dB', '2'],
	['+7 dB', '2.2387'],
	['+8 dB', '2.5118'],
	['+9 dB', '2.83'],
	['+10 dB', '3.1623'],
	['+11 dB', '3.5481'],
	['+12 dB', '4.0'],
].map(([label, id]) => ({ id, label }))

/** The interface doesn't report back over OSC, so fader levels are only known once they were set from here */
export class Mixer {
	#send
	#events
	#levels = new Map()
	#timers = new Map()

	/**
	 * @param {(path: string, value: number) => void} send
	 * @param {{ onLevel: Function, onLog: Function }} events
	 */
	constructor(send, events) {
		this.#send = send
		this.#events = events
	}

	destroy() {
		for (const timer of this.#timers.values()) clearInterval(timer)
		this.#timers.clear()
	}

	setMute(type, number, muted) {
		this.#send(`${path(type, number)}/mute`, muted ? 1 : 0)
	}

	setSolo(type, number, solo) {
		this.#send(`${path(type, number)}/solo`, solo ? 1 : 0)
	}

	setAuxSend(channel, aux, level) {
		this.#send(`${path('channel', channel)}/aux/${aux - 1}/send`, Number(level))
	}

	/** @param {string} level one of the ids in FADER_LEVELS */
	setFader(type, number, level) {
		const index = FADER_LEVELS.findIndex(({ id }) => id === level)
		this.#levels.set(`${type} ${number}`, index)
		this.#send(`${path(type, number)}/fader`, Number(level))
		this.#events.onLevel(type, number, FADER_LEVELS[index].label)
	}

	/**
	 * @param {1 | -1} direction
	 * @returns {boolean} whether the fader can move further
	 */
	stepFader(type, number, direction) {
		const index = this.#levels.get(`${type} ${number}`)
		if (index === undefined) {
			this.#events.onLog(
				'error',
				`The level of ${type} ${number} is unknown. Set it with the fader level action first.`,
			)
			return false
		}
		const next = Math.min(FADER_LEVELS.length - 1, Math.max(0, index + direction))
		this.setFader(type, number, FADER_LEVELS[next].id)
		return FADER_LEVELS[next + direction] !== undefined
	}

	startFader(type, number, direction, interval) {
		this.stopFader(type, number)
		const timer = setInterval(() => {
			if (!this.stepFader(type, number, direction)) this.stopFader(type, number)
		}, interval)
		this.#timers.set(`${type} ${number}`, timer)
	}

	stopFader(type, number) {
		clearInterval(this.#timers.get(`${type} ${number}`))
		this.#timers.delete(`${type} ${number}`)
	}
}

const path = (type, number) => `/mix/${TYPES[type].path}/${number - 1}/matrix`
