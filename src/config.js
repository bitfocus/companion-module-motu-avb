export const DEFAULT_PORT = 37297

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the interface',
			width: 8,
			default: '',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'OSC port',
			width: 4,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
	]
}
