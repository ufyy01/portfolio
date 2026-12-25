import { createRng, randomInt, shuffled, type Rng } from "./rng";

/**
 * The road in Danfo Dash, kept apart from the drawing. Everything is a function
 * of distance rather than time, so one seed is one course on any screen, however
 * fast it draws.
 */

export type RoadRow = {
	at: number;
	/** What is in each of the three lanes, if anything. */
	lanes: (string | null)[];
	taken: boolean;
	/** Someone at a bus stop beside this row, picked up from the lane next to it. */
	stop: { side: Side; pickedUp: boolean } | null;
};

export type Side = "left" | "right";
/** What lines the road. Only ever looked at, never hit. */
export type Scenery = {
	at: number;
	side: Side;
	kind: "stall" | "palm" | "crates";
	/** Which colours it gets, 0–2. */
	look: number;
};

export const COIN = "coin";
const HAZARDS = ["🐐", "🛵", "🚧", "🕳️", "🛺"];

const FIRST_ROW = 320;
export const COIN_POINTS = 25;
export const PASSENGER_POINTS = 40;
const SCENERY: Scenery["kind"][] = ["stall", "stall", "palm", "crates"];

/** Road units a second, by how far they have come. */
export const speedAt = (distance: number) =>
	Math.min(460, 170 + distance * 0.022);

export const pointsFor = (
	distance: number,
	coins: number,
	passengers: number,
) =>
	Math.floor(distance / 10) +
	coins * COIN_POINTS +
	passengers * PASSENGER_POINTS;

/** The lane a van has to be in to reach someone waiting on this side. */
export const laneBeside = (side: Side) => (side === "left" ? 0 : 2);

export class Road {
	private rng: Rng;
	private next = FIRST_ROW;
	/** Its own stream, so redecorating the roadside never changes the course. */
	private sceneryRng: Rng;
	private nextScenery = { left: 20, right: 60 };
	rows: RoadRow[] = [];
	scenery: Scenery[] = [];

	constructor(seed: string) {
		this.rng = createRng(seed);
		this.sceneryRng = createRng(`${seed}:roadside`);
	}

	/** Lays rows up to `until`, and forgets the ones already behind `passed`. */
	extend(passed: number, until: number) {
		while (this.next < until) {
			this.rows.push(this.layRow(this.next));
			// Half a second apart at the least, so there is always time to change lane.
			this.next += Math.max(130, speedAt(this.next) * 0.5);
		}
		this.rows = this.rows.filter((row) => row.at > passed);

		for (const side of ["left", "right"] as const) {
			while (this.nextScenery[side] < until) {
				this.scenery.push({
					at: this.nextScenery[side],
					side,
					kind: SCENERY[randomInt(this.sceneryRng, SCENERY.length)],
					look: randomInt(this.sceneryRng, 3),
				});
				this.nextScenery[side] += 62 + randomInt(this.sceneryRng, 50);
			}
		}
		this.scenery = this.scenery.filter((item) => item.at > passed);
	}

	private layRow(at: number): RoadRow {
		// Never all three: there is always a way through.
		const blocked = this.rng() < Math.min(0.75, 0.2 + at / 12000) ? 2 : 1;
		const lanes: (string | null)[] = [null, null, null];
		const order = shuffled([0, 1, 2], this.rng);
		for (const lane of order.slice(0, blocked)) {
			lanes[lane] = HAZARDS[randomInt(this.rng, HAZARDS.length)];
		}
		if (this.rng() < 0.4) lanes[order[blocked]] = COIN;

		// Only where the lane beside them is clear, or stopping would be a trap.
		const open = (["left", "right"] as const).filter(
			(side) => lanes[laneBeside(side)] === null,
		);
		const stop =
			open.length > 0 && this.rng() < 0.35
				? { side: open[randomInt(this.rng, open.length)], pickedUp: false }
				: null;
		return { at, lanes, taken: false, stop };
	}
}
