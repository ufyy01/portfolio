/** Lets whatever lands on the board tell the board, without either owning the other. */
type Listener = (strength: number) => void;

const listeners = new Set<Listener>();

/** 1 is the dice hitting from its full height. */
export const hitBoard = (strength: number) =>
	listeners.forEach((listener) => listener(strength));

export const onBoardHit = (listener: Listener) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};
