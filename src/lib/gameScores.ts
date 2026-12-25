import type { DailyPuzzle, GameId } from "./games";

/**
 * Best scores and the day's result, kept on the visitor's own device. Wrapped
 * for the same reason as visitorMemory: storage can throw, and a lost best
 * score is never worth breaking the page over.
 */
const BEST_KEY = "ufy.best.v1";
const DAILY_KEY = "ufy.daily.v1";

function read(key: string): Record<string, unknown> {
	try {
		const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
		return typeof parsed === "object" && parsed !== null
			? (parsed as Record<string, unknown>)
			: {};
	} catch {
		return {};
	}
}

function write(key: string, value: Record<string, unknown>) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Not remembered, then.
	}
}

export function bestScore(game: GameId): number {
	const best = read(BEST_KEY)[game];
	return typeof best === "number" ? best : 0;
}

/** Keeps `score` if it beats the best so far, and says whether it did. */
export function recordScore(game: GameId, score: number): boolean {
	if (score <= bestScore(game)) return false;
	write(BEST_KEY, { ...read(BEST_KEY), [game]: score });
	return true;
}

/** Today's daily score, or null if it hasn't been played yet. */
export function dailyScore(daily: DailyPuzzle): number | null {
	const saved = read(DAILY_KEY);
	return saved.date === daily.date && typeof saved.score === "number"
		? saved.score
		: null;
}

/** The first attempt is the one that counts. Returns the score that stands. */
export function recordDaily(daily: DailyPuzzle, score: number): number {
	const standing = dailyScore(daily);
	if (standing !== null) return standing;
	write(DAILY_KEY, { date: daily.date, score });
	return score;
}
