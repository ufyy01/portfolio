/**
 * How this trip round the board has gone, for the finish card. A plain module
 * rather than context: nothing on screen changes as it counts.
 */
type Journey = { rolls: number; setbacks: number };

let journey: Journey = { rolls: 0, setbacks: 0 };

export const countRoll = () => {
	journey.rolls += 1;
};
export const countSetback = () => {
	journey.setbacks += 1;
};
export const readJourney = (): Journey => ({ ...journey });
export const resetJourney = () => {
	journey = { rolls: 0, setbacks: 0 };
};
