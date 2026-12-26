/** The mini-games, how each one's score reads, and the links that pass one on. */

export type GameId =
	| "wordShuffle"
	| "flipCard"
	| "sudoku"
	| "danfoDash"
	| "jollofMerge"
	| "talkingDrum";

/** Which word list a Word Shuffle round draws from. */
export type WordPool = "recruiter" | "developer" | "other";

type GameInfo = {
	id: GameId;
	icon: string;
	name: string;
	blurb: string;
	/** The most a link may claim, so an edited one can't ask for the impossible. */
	maxScore: number;
	/** Reads after "I" or "You": "found 9 words". Higher is always better. */
	describe: (score: number) => string;
};

export const FLIP_PAIRS = 18;

const clock = (seconds: number) =>
	`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const plural = (count: number, one: string, many = `${one}s`) =>
	`${count.toLocaleString("en")} ${count === 1 ? one : many}`;

export const GAMES: GameInfo[] = [
	{
		id: "danfoDash",
		icon: "🚐",
		name: "Danfo Dash",
		blurb: "Three lanes, no brakes. Dodge everything Lagos throws at you.",
		maxScore: 99999,
		describe: (score) => `scored ${plural(score, "point")}`,
	},
	{
		id: "jollofMerge",
		icon: "🍛",
		name: "Jollof Merge",
		blurb: "Match ingredients and cook up to party jollof before the kitchen fills.",
		maxScore: 999999,
		describe: (score) => `scored ${plural(score, "point")}`,
	},
	{
		id: "talkingDrum",
		icon: "🪘",
		name: "Talking Drum",
		blurb: "The drum speaks, you answer. Each round it says more.",
		maxScore: 999,
		describe: (score) => `lasted ${plural(score, "round")}`,
	},
	{
		id: "wordShuffle",
		icon: "🔤",
		name: "Word Shuffle",
		blurb: "Find a word, another takes its place. Beat the clock.",
		maxScore: 30,
		describe: (score) => `found ${plural(score, "word")}`,
	},
	{
		id: "flipCard",
		icon: "🃏",
		name: "Flip the Card",
		blurb: "Eighteen pairs, sixty seconds.",
		// Pairs found, plus a point for each second left once they all are.
		maxScore: FLIP_PAIRS + 60,
		describe: (score) =>
			score < FLIP_PAIRS
				? `matched ${plural(score, "pair")}`
				: `matched every pair with ${score - FLIP_PAIRS}s left`,
	},
	{
		id: "sudoku",
		icon: "🧩",
		name: "Alphabet Sudoku",
		blurb: "The classic, with A–I instead of 1–9.",
		maxScore: 300,
		describe: (score) =>
			score > 0 ? `solved it with ${clock(score)} left` : "ran out of time",
	},
];

export const gameInfo = (id: GameId) => GAMES.find((game) => game.id === id)!;

/** One sitting of one game. */
export type GameSession = {
	game: GameId;
	seed: string;
	words: WordPool;
	/** The score a challenge link asked them to beat. */
	target?: number;
	/** Set when this is the daily puzzle. */
	daily?: DailyPuzzle;
};

/** What every game is handed. A restart remounts it, so none resets itself. */
export type GameProps = {
	session: GameSession;
	onRestart: () => void;
	onBack: () => void;
};

const isWordPool = (value: string | null): value is WordPool =>
	value === "recruiter" || value === "developer" || value === "other";

/** Reads `?play=…` or `?daily` off the address. Anything malformed is ignored. */
export function sessionFromUrl(search: string): GameSession | null {
	const params = new URLSearchParams(search);
	if (params.has("daily")) return dailySession();

	const game = GAMES.find((entry) => entry.id === params.get("play"));
	const seed = params.get("seed") ?? "";
	const target = Number(params.get("beat"));
	if (!game || !/^[a-z0-9]{1,16}$/.test(seed)) return null;
	if (!Number.isInteger(target) || target < 1 || target > game.maxScore) {
		return null;
	}

	const words = params.get("words");
	return {
		game: game.id,
		seed,
		target,
		words: isWordPool(words) ? words : "other",
	};
}

export function challengeUrl(session: GameSession, score: number) {
	const params = new URLSearchParams({
		play: session.game,
		seed: session.seed,
		beat: String(score),
	});
	if (session.game === "wordShuffle") params.set("words", session.words);
	return `${window.location.origin}/games?${params}`;
}

// ---- The daily puzzle ----

export type DailyPuzzle = { number: number; date: string };

const DAILY_START = Date.UTC(2026, 11, 25);

/** By the player's own calendar, so it turns over at their midnight. */
export function todaysPuzzle(now = new Date()): DailyPuzzle {
	const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
	return {
		number: Math.max(1, Math.round((day - DAILY_START) / 86_400_000) + 1),
		date: new Date(day).toISOString().slice(0, 10),
	};
}

/** Always the same word list, or two people's "same puzzle" would differ. */
export function dailySession(): GameSession {
	const daily = todaysPuzzle();
	return {
		game: "wordShuffle",
		seed: `daily${daily.date}`,
		words: "other",
		daily,
	};
}

/** A green square per word, in rows of ten, padded out with white ones. */
export function dailyResultText(daily: DailyPuzzle, score: number) {
	const cells = Math.max(10, Math.ceil(score / 10) * 10);
	const rows: string[] = [];
	for (let start = 0; start < cells; start += 10) {
		const green = Math.min(10, Math.max(0, score - start));
		rows.push("🟩".repeat(green) + "⬜".repeat(10 - green));
	}
	return `Ufy's Daily Word Shuffle #${daily.number}\n${rows.join("\n")}\n${plural(score, "word")} in 60 seconds`;
}

export const dailyUrl = () => `${window.location.origin}/games?daily`;
