import { useCallback, useEffect, useRef, useState } from "react";
import GameShell, {
	GameOverCard,
	gameBoardSquare,
	gameChip,
} from "./gameShell";
import {
	addTile,
	DISHES,
	isStuck,
	PARTY_JOLLOF,
	SIDE,
	slide,
	type Direction,
} from "@/lib/merge";
import { createRng } from "@/lib/rng";
import type { GameProps } from "@/lib/games";
import { sfx } from "@/lib/sfx";

/** Warmer the further along the recipe. */
const TILE_COLOURS = [
	"bg-lime-100",
	"bg-lime-200",
	"bg-purple-100",
	"bg-red-100",
	"bg-red-200",
	"bg-amber-50",
	"bg-amber-200",
	"bg-orange-200",
	"bg-orange-300",
	"bg-yellow-300",
];

const KEYS: Record<string, Direction> = {
	ArrowLeft: "left",
	ArrowRight: "right",
	ArrowUp: "up",
	ArrowDown: "down",
};

/** Shorter drags than this are taps, not swipes. */
const SWIPE = 24;

const JollofMerge = ({ session, onRestart, onBack }: GameProps) => {
	// One stream for the whole game: the same seed and moves deal the same tiles.
	const [rng] = useState(() => createRng(session.seed));
	const [state, setState] = useState(() => ({
		board: addTile(addTile(Array<number>(SIDE * SIDE).fill(0), rng), rng),
		score: 0,
	}));
	const swipeStart = useRef<{ x: number; y: number } | null>(null);

	const over = isStuck(state.board);
	const best = Math.max(...state.board);

	const move = useCallback(
		(direction: Direction) => {
			const result = slide(state.board, direction);
			if (!result.moved) return;
			if (result.gained > 0) sfx.play("found");
			setState({
				board: addTile(result.board, rng),
				score: state.score + result.gained,
			});
		},
		[state, rng],
	);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			const direction = KEYS[event.key];
			if (!direction) return;
			event.preventDefault();
			move(direction);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [move]);

	return (
		<GameShell
			title="Jollof Merge"
			hint="Swipe or use the arrow keys. Two of the same become the next ingredient."
			onRestart={onRestart}
			onBack={onBack}
			status={
				<span className={`${gameChip} bg-slate-700`}>
					{state.score.toLocaleString("en")}
				</span>
			}
			footer={
				<p className="text-center text-lg leading-none tracking-wide md:text-2xl">
					{DISHES.map((dish, i) => (
						<span key={dish} className={i < best ? "" : "opacity-30"}>
							{dish}
						</span>
					))}
				</p>
			}
			overlay={
				over ? (
					<GameOverCard
						session={session}
						score={state.score}
						won={best >= PARTY_JOLLOF}
						icon={DISHES[best - 1]}
						title={
							best >= PARTY_JOLLOF ? "Party jollof is served!" : "Kitchen's full!"
						}
						message={`You got as far as ${DISHES[best - 1]} with ${state.score.toLocaleString("en")} points.`}
						onRestart={onRestart}
						onBack={onBack}
					/>
				) : null
			}>
			<div
				data-vaul-no-drag
				className={`${gameBoardSquare} grid touch-none select-none grid-cols-4 grid-rows-4 gap-[2%] rounded-xl bg-orange-900/20 p-[2%] shadow-inner`}
				onPointerDown={(event) => {
					event.currentTarget.setPointerCapture(event.pointerId);
					swipeStart.current = { x: event.clientX, y: event.clientY };
				}}
				onPointerUp={(event) => {
					const start = swipeStart.current;
					swipeStart.current = null;
					if (!start) return;
					const dx = event.clientX - start.x;
					const dy = event.clientY - start.y;
					if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
					if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
					else move(dy > 0 ? "down" : "up");
				}}
				onPointerCancel={() => {
					swipeStart.current = null;
				}}>
				{state.board.map((level, i) => (
					<div key={i} className="rounded-lg bg-white/40">
						{level > 0 && (
							<div
								// Keyed on the level, so a square that changes pops in again.
								key={level}
								className={`flex h-full w-full items-center justify-center rounded-lg text-[clamp(1.5rem,13cqmin,4rem)] leading-none shadow-sm animate-in zoom-in-75 duration-150 ${TILE_COLOURS[level - 1]}`}>
								{DISHES[level - 1]}
							</div>
						)}
					</div>
				))}
			</div>
		</GameShell>
	);
};

export default JollofMerge;
