import { randomInt, type Rng } from "./rng";

/** The sliding and merging behind Jollof Merge. 0 is an empty square. */
export const SIDE = 4;
export type Direction = "left" | "right" | "up" | "down";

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

function slideRow(row: number[]) {
	const tiles = row.filter(Boolean);
	const out: number[] = [];
	let gained = 0;
	for (let i = 0; i < tiles.length; i++) {
		if (tiles[i] === tiles[i + 1] && tiles[i] < DISHES.length) {
			out.push(tiles[i] + 1);
			gained += 2 ** (tiles[i] + 1);
			i++;
		} else {
			out.push(tiles[i]);
		}
	}
	while (out.length < SIDE) out.push(0);
	return { row: out, gained };
}

/** The squares of one line, listed from the edge the tiles slide towards. */
function lineCells(line: number, direction: Direction): number[] {
	const cells = Array.from({ length: SIDE }, (_, i) =>
		direction === "left" || direction === "right"
			? line * SIDE + i
			: i * SIDE + line,
	);
	return direction === "right" || direction === "down"
		? cells.reverse()
		: cells;
}

export function slide(board: number[], direction: Direction) {
	const next = [...board];
	let gained = 0;
	for (let line = 0; line < SIDE; line++) {
		const cells = lineCells(line, direction);
		const result = slideRow(cells.map((cell) => board[cell]));
		gained += result.gained;
		cells.forEach((cell, i) => {
			next[cell] = result.row[i];
		});
	}
	return { board: next, gained, moved: next.some((v, i) => v !== board[i]) };
}

/** Adds one tile to an empty square: usually a seedling, sometimes a step up. */
export function addTile(board: number[], rng: Rng) {
	const empty = board.flatMap((value, i) => (value === 0 ? [i] : []));
	if (empty.length === 0) return board;
	const next = [...board];
	next[empty[randomInt(rng, empty.length)]] = rng() < 0.9 ? 1 : 2;
	return next;
}

export const isStuck = (board: number[]) =>
	(["left", "up"] as const).every(
		(direction) => !slide(board, direction).moved,
	) && !board.includes(0);
