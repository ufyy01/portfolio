/**
 * Randomness that can be replayed. A challenge link carries the seed, so both
 * people get the same deal; the daily puzzle uses the date as its seed.
 */
export type Rng = () => number;

export function createRng(seed: string): Rng {
	// FNV-1a to turn the text into a number, mulberry32 to draw from it.
	let state = 2166136261;
	for (let i = 0; i < seed.length; i++) {
		state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
	}
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export const newSeed = () =>
	Math.floor(Math.random() * 36 ** 6)
		.toString(36)
		.padStart(6, "0");

export const randomInt = (rng: Rng, below: number) =>
	Math.floor(rng() * below);

export function shuffled<T>(items: readonly T[], rng: Rng): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = randomInt(rng, i + 1);
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}
