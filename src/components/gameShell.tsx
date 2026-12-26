import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import { drawerHeading } from "@/lib/drawerStyles";
import { sfx } from "@/lib/sfx";
import {
	challengeUrl,
	dailyResultText,
	dailyUrl,
	gameInfo,
	type GameSession,
} from "@/lib/games";
import { recordDaily, recordScore } from "@/lib/gameScores";
import ShareButton from "./shareButton";

/**
 * One stage for all the mini-games.
 *
 * Every game used to lay itself out as a tall column inside the drawer's scroll
 * container, with a board built from fixed pixel cells — so on a phone the board
 * was both wider than the sheet and taller than it, and playing meant scrolling
 * the piece you were looking at out of view. Here the HUD and any footer take
 * what they need and the board gets exactly what's left: `children` are expected
 * to size themselves with `gameBoardSquare`, which resolves against the board
 * area rather than the viewport, so a board fits in portrait, in landscape, and
 * on a desktop drawer without a single breakpoint.
 */

/** Status pill — timers and counters. */
export const gameChip =
	"rounded-full px-2 py-1 text-xs font-semibold text-white shadow-sm md:px-3 md:text-sm";

/**
 * A board that fills the stage and stays square. `cq` units resolve against the
 * board area (see the `container-type` below), so this is "as big as fits",
 * whichever side happens to be the short one.
 */
export const gameBoardSquare = "aspect-square w-[min(100cqw,100cqh)]";

/**
 * Icon-only on a phone. Spelled out, the two controls pushed the HUD onto a
 * second line, and every line the HUD takes comes straight off the board.
 */
const gameAction =
	"inline-flex size-9 items-center justify-center gap-1.5 rounded-full border text-sm font-semibold transition md:size-auto md:px-3 md:py-1";

type GameShellProps = {
	title: string;
	/** One line of "how to play", shown above the board. */
	hint?: string;
	/** Timers and counters, rendered before the Restart control. */
	status?: ReactNode;
	/** Controls that belong under the board, e.g. Sudoku's letter pad. */
	footer?: ReactNode;
	/** The game-over card. Positioned against this shell, not the viewport. */
	overlay?: ReactNode;
	/** The board fills the whole sheet and the controls float over it. */
	immersive?: boolean;
	onRestart: () => void;
	onBack: () => void;
	children: ReactNode;
};

const GameShell = ({
	title,
	hint,
	status,
	footer,
	overlay,
	immersive = false,
	onRestart,
	onBack,
	children,
}: GameShellProps) => (
	<div
		className={`game-stage relative h-full min-h-0 w-full ${immersive ? "game-stage-immersive" : ""}`}>
		<div className="game-stage-head flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
			<h2
				className={`${drawerHeading} text-xl md:text-3xl ${immersive ? "rounded-full bg-white/90 px-3 py-0.5 shadow-sm" : ""}`}>{title}</h2>
			<div className="flex items-center gap-2">
				{status}
				<button
					type="button"
					onClick={onRestart}
					aria-label="Restart"
					title="Restart"
					className={`${gameAction} border-[#fc045c]/30 bg-[#fc045c] text-white hover:bg-[#d0034c]`}>
					<RotateCcw size={16} className="md:hidden" />
					<span className="hidden md:inline">Restart</span>
				</button>
				<button
					type="button"
					onClick={onBack}
					aria-label="Back to games"
					title="Back to games"
					className={`${gameAction} border-orange-700/25 bg-white text-orange-700 hover:bg-orange-50`}>
					<ArrowLeft size={16} className="md:hidden" />
					<span className="hidden md:inline">Back to games</span>
				</button>
			</div>
		</div>

		{hint && (
			<p className={`game-stage-hint text-xs md:text-base ${immersive ? "max-w-xl rounded-xl bg-slate-900/75 px-3 py-2 text-center text-white" : "text-slate-600"}`}>
				{hint}
			</p>
		)}

		{/* Size container: the board measures itself against this box. */}
		<div
			className="game-stage-board flex min-h-0 items-center justify-center"
			style={{ containerType: "size" }}>
			{children}
		</div>

		{footer && <div className="game-stage-foot">{footer}</div>}
		{overlay}
	</div>
);

type GameOverCardProps = {
	session: GameSession;
	/** In the game's own terms; see `describe` in lib/games. */
	score: number;
	won: boolean;
	/** Both default to the timed games' "won" and "time's up". */
	icon?: string;
	title?: string;
	message: string;
	onRestart: () => void;
	onBack: () => void;
};

/** How a finished round is announced once a challenge or a best is in play. */
function verdict(score: number, target: number | undefined) {
	if (target === undefined) return null;
	if (score > target) return { icon: "🏆", title: "Challenge beaten!" };
	if (score === target) return { icon: "🤝", title: "Dead heat!" };
	return { icon: "😤", title: "Not this time!" };
}

/**
 * Absolute, not fixed: vaul transforms the drawer, and a `fixed` child of a
 * transformed element is positioned against that element anyway — so the old
 * `fixed inset-0` overlays only looked right by accident.
 *
 * Every game ends through this card, so scores, challenges and sharing are
 * wired here once rather than in each of them.
 */
export const GameOverCard = ({
	session,
	score,
	won,
	icon,
	title,
	message,
	onRestart,
	onBack,
}: GameOverCardProps) => {
	const { game, target, daily } = session;
	const info = gameInfo(game);
	const outcome = verdict(score, target);
	const happy = target === undefined ? won : score >= target;

	const [result, setResult] = useState({ isBest: false, dailyStands: score });

	useEffect(() => {
		sfx.play(happy ? "win" : "lose");
		setResult({
			isBest: recordScore(game, score),
			dailyStands: daily ? recordDaily(daily, score) : score,
		});
		// The card mounts once per finished round, with its score already final.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className="absolute inset-0 z-20 flex items-center justify-center rounded-lg bg-slate-900/50 p-4 backdrop-blur-sm">
			<div className="no-scrollbar max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-center shadow-xl">
				<div className="text-5xl">{outcome?.icon ?? icon ?? (won ? "🎉" : "⏰")}</div>
				<h3 className={`${drawerHeading} mt-2 text-2xl`}>
					{outcome?.title ?? title ?? (won ? "You did it!" : "Time's up!")}
				</h3>
				<p className="mt-2 text-slate-600">{message}</p>
				{target !== undefined && (
					<p className="mt-1 text-slate-600">
						Your friend {info.describe(target)}.
					</p>
				)}
				{result.isBest && (
					<p className="mt-2 font-semibold text-emerald-700">
						That's your best yet!
					</p>
				)}
				{daily && result.dailyStands !== score && (
					<p className="mt-2 text-sm text-slate-500">
						Your first try today counts: {result.dailyStands}.
					</p>
				)}
				<div className="mt-5 flex flex-wrap items-center justify-center gap-3">
					{daily ? (
						<ShareButton
							label="Share my result"
							text={dailyResultText(daily, result.dailyStands)}
							url={dailyUrl()}
						/>
					) : (
						score > 0 && (
							<ShareButton
								label="Challenge a friend"
								text={`${info.icon} I ${info.describe(score)} in ${info.name}. Beat me:`}
								url={challengeUrl(session, score)}
							/>
						)
					)}
					<Button
						size="lg"
						onClick={onRestart}
						className="border border-[#fc045c]/30 bg-white font-fraunces text-lg italic text-[#fc045c] hover:bg-[#fc045c]/10">
						{daily ? "Play a new grid" : "Play again"}
					</Button>
					<Button
						size="lg"
						onClick={onBack}
						className="border border-orange-700/20 bg-white font-fraunces text-lg italic text-orange-700 hover:bg-orange-50">
						Back to games
					</Button>
				</div>
			</div>
		</div>
	);
};

export default GameShell;
