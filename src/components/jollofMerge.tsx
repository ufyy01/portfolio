import { useEffect, useRef, useState, type PointerEvent } from "react";
import GameShell, {
	GameOverCard,
	gameBoardSquare,
	gameChip,
} from "./gameShell";
import { DISHES, Kitchen, PARTY_JOLLOF, SIDE } from "@/lib/merge";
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

/** Shorter drags than this are taps, which pick an item up instead. */
const TAP = 8;

type Drag = { from: number; startX: number; startY: number; x: number; y: number };

const JollofMerge = ({ session, onRestart, onBack }: GameProps) => {
	const [kitchen] = useState(() => new Kitchen(session.seed));
	const [view, setView] = useState(() => ({
		board: [...kitchen.board],
		score: 0,
		best: kitchen.best,
		over: false,
	}));
	const { board, score, best, over } = view;
	/** Deliveries wait for the first move, so there is time to look around. */
	const [cooking, setCooking] = useState(false);
	const [drag, setDrag] = useState<Drag | null>(null);
	/** The item picked up by a tap or a key, waiting for its match. */
	const [picked, setPicked] = useState<number | null>(null);
	const gridRef = useRef<HTMLDivElement>(null);
	const barRef = useRef<HTMLDivElement>(null);

	const refresh = () =>
		setView({
			board: [...kitchen.board],
			score: kitchen.score,
			best: kitchen.best,
			over: kitchen.over,
		});

	useEffect(() => {
		if (!cooking) return;
		let last = performance.now();
		let frame = 0;
		const tick = (now: number) => {
			// Capped, so nothing piles up while they are in another tab.
			const delta = Math.min(0.05, Math.max(0, now - last) / 1000);
			last = now;
			if (kitchen.tick(delta)) {
				setView({
					board: [...kitchen.board],
					score: kitchen.score,
					best: kitchen.best,
					over: kitchen.over,
				});
			}
			if (barRef.current) {
				barRef.current.style.transform = `scaleX(${kitchen.due})`;
			}
			if (!kitchen.over) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [cooking, kitchen]);

	const merge = (from: number, to: number) => {
		if (!kitchen.merge(from, to)) return false;
		sfx.play("found");
		setPicked(null);
		setCooking(true);
		refresh();
		return true;
	};

	const tap = (cell: number) => {
		if (!board[cell]) {
			setPicked(null);
			return;
		}
		if (picked === null || !merge(picked, cell)) {
			setPicked(picked === cell ? null : cell);
		}
	};

	/** The square under a point, or null off the board. */
	const cellAt = (x: number, y: number) => {
		const box = gridRef.current?.getBoundingClientRect();
		if (!box) return null;
		const column = Math.floor(((x - box.left) / box.width) * SIDE);
		const row = Math.floor(((y - box.top) / box.height) * SIDE);
		const inside = column >= 0 && column < SIDE && row >= 0 && row < SIDE;
		return inside ? row * SIDE + column : null;
	};

	const onPointerDown = (event: PointerEvent) => {
		const from = cellAt(event.clientX, event.clientY);
		if (from === null || drag || over) return;
		if (!board[from]) {
			setPicked(null);
			return;
		}
		event.currentTarget.setPointerCapture(event.pointerId);
		setDrag({
			from,
			startX: event.clientX,
			startY: event.clientY,
			x: event.clientX,
			y: event.clientY,
		});
	};

	const onPointerUp = (event: PointerEvent) => {
		if (!drag) return;
		setDrag(null);
		const { clientX: x, clientY: y } = event;
		if (Math.hypot(x - drag.startX, y - drag.startY) < TAP) {
			tap(drag.from);
			return;
		}
		setPicked(null);
		const to = cellAt(x, y);
		if (to !== null) merge(drag.from, to);
	};

	const held = drag?.from ?? picked;
	const target = drag ? cellAt(drag.x, drag.y) : null;
	const room = board.filter((item) => item === null).length;

	return (
		<GameShell
			title="Jollof Merge"
			hint="Drag an ingredient onto its match to cook the next one. Don't let the kitchen fill up!"
			onRestart={onRestart}
			onBack={onBack}
			status={
				<span className={`${gameChip} bg-slate-700`}>
					{score.toLocaleString("en")}
				</span>
			}
			footer={
				<div>
					{/* Fills up to the next delivery. */}
					<div className="mx-auto mb-2 h-1.5 max-w-sm overflow-hidden rounded-full bg-orange-900/15">
						<div
							ref={barRef}
							className={`h-full origin-left rounded-full ${room <= 2 ? "bg-[#fc045c]" : "bg-orange-400"}`}
							style={{ transform: "scaleX(0)" }}
						/>
					</div>
					<p className="text-center text-lg leading-none tracking-wide md:text-2xl">
						{DISHES.map((dish, i) => (
							<span key={dish} className={i < best ? "" : "opacity-30"}>
								{dish}
							</span>
						))}
					</p>
				</div>
			}
			overlay={
				over ? (
					<GameOverCard
						session={session}
						score={score}
						won={best >= PARTY_JOLLOF}
						icon={DISHES[best - 1]}
						title={
							best >= PARTY_JOLLOF ? "Party jollof is served!" : "Kitchen's full!"
						}
						message={`You got as far as ${DISHES[best - 1]} with ${score.toLocaleString("en")} points.`}
						onRestart={onRestart}
						onBack={onBack}
					/>
				) : null
			}>
			<div
				ref={gridRef}
				data-vaul-no-drag
				className={`${gameBoardSquare} relative grid touch-none select-none grid-cols-4 grid-rows-4 rounded-xl p-[1%] shadow-inner transition-colors duration-300 ${room <= 2 ? "bg-[#fc045c]/30" : "bg-orange-900/20"}`}
				onPointerDown={onPointerDown}
				onPointerMove={(event) => {
					if (drag) setDrag({ ...drag, x: event.clientX, y: event.clientY });
				}}
				onPointerUp={onPointerUp}
				onPointerCancel={() => setDrag(null)}>
				{board.map((item, i) => {
					const dragging = drag?.from === i;
					const matches = held !== null && kitchen.canMerge(held, i);
					return (
						<div key={i} className={`p-[4%] ${dragging ? "relative z-10" : ""}`}>
							<div className="h-full w-full rounded-lg bg-white/40">
								{item && (
									<button
										type="button"
										key={item.id}
										aria-label={`${DISHES[item.level - 1]}, row ${Math.floor(i / SIDE) + 1}, column ${(i % SIDE) + 1}`}
										aria-pressed={picked === i}
										// Pointers are handled by the grid; this is the keyboard's way in.
										onClick={(event) => {
											if (event.detail === 0) tap(i);
										}}
										className={`h-full w-full rounded-lg animate-in zoom-in-50 duration-200 ${dragging ? "cursor-grabbing" : "cursor-grab"}`}>
										<span
											className={`flex h-full w-full items-center justify-center rounded-lg text-[clamp(1.5rem,13cqmin,5rem)] leading-none ${TILE_COLOURS[item.level - 1]} ${
												dragging
													? "shadow-xl"
													: "shadow-sm transition-transform duration-200"
											} ${matches ? "ring-4 ring-[#fc045c]/70" : ""} ${
												picked === i ? "ring-4 ring-orange-500" : ""
											}`}
											style={{
												transform: dragging
													? `translate(${drag.x - drag.startX}px, ${drag.y - drag.startY}px) scale(1.08)`
													: matches && target === i
														? "scale(1.12)"
														: undefined,
											}}>
											{DISHES[item.level - 1]}
										</span>
									</button>
								)}
							</div>
						</div>
					);
				})}
			</div>
		</GameShell>
	);
};

export default JollofMerge;
