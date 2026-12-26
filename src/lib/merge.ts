import { createRng, randomInt, type Rng } from "./rng";

/**
 * The kitchen behind Jollof Merge. Ingredients stay on the square they arrived
 * on; the only thing that ever moves is the one being dragged onto its match.
 * Deliveries keep coming, faster and faster, until there is no room for one.
 */
export const SIDE = 4;

/** Each merge moves one step along. Level 1 is the first. */
export const DISHES = [
	"🌱",
	"🌾",
	"🧅",
	"🍅",
	"🌶️",
	"🍚",
	"🍗",
	"🥘",
	"🍛",
	"👑",
];
/** The dish that counts as having made it: party jollof. */
export const PARTY_JOLLOF = 9;

export type Item = { id: number; level: number };

/** Pairs to begin with, so the first move is there to be found. */
const OPENING = [1, 1, 1, 1, 2, 2];
const SLOWEST = 2.3;
const FASTEST = 0.45;

/** Seconds until the next delivery, by how long the game has been going. */
export const deliveryGap = (seconds: number) =>
	Math.max(FASTEST, SLOWEST - seconds * 0.0115);

export class Kitchen {
	private rng: Rng;
	private nextId = 1;
	private elapsed = 0;
	private waited = 0;
	board: (Item | null)[] = Array<Item | null>(SIDE * SIDE).fill(null);
	score = 0;
	best = 0;
	over = false;

	constructor(seed: string) {
		this.rng = createRng(seed);
		for (const level of OPENING) this.place(level);
	}

	get empty() {
		return this.board.filter((item) => item === null).length;
	}

	/** How close the next delivery is, from 0 to 1. */
	get due() {
		return Math.min(1, this.waited / deliveryGap(this.elapsed));
	}

	canMerge(from: number, to: number) {
		const a = this.board[from];
		const b = this.board[to];
		return (
			!this.over &&
			from !== to &&
			a !== null &&
			b !== null &&
			a.level === b.level &&
			a.level < DISHES.length
		);
	}

	/** Puts one onto its match. Everything else stays exactly where it is. */
	merge(from: number, to: number) {
		if (!this.canMerge(from, to)) return false;
		const level = this.board[to]!.level + 1;
		this.board[from] = null;
		this.board[to] = { id: this.nextId++, level };
		this.best = Math.max(this.best, level);
		this.score += 2 ** level;
		return true;
	}

	/** Moves the clock on, and says whether a delivery changed anything. */
	tick(delta: number) {
		if (this.over) return false;
		this.elapsed += delta;
		this.waited += delta;
		if (this.waited < deliveryGap(this.elapsed)) return false;
		this.waited = 0;
		if (this.empty === 0) {
			this.over = true;
			return true;
		}
		// Better ingredients turn up as the cooking gets further on.
		const reach = Math.min(5, Math.max(1, this.best - 2));
		this.place(1 + Math.min(randomInt(this.rng, reach), randomInt(this.rng, reach)));
		return true;
	}

	private place(level: number) {
		const free = this.board.flatMap((item, i) => (item === null ? [i] : []));
		this.board[free[randomInt(this.rng, free.length)]] = {
			id: this.nextId++,
			level,
		};
		this.best = Math.max(this.best, level);
	}
}
