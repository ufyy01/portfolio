import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import GameShell, { GameOverCard, gameChip } from "./gameShell";
import {
	COIN,
	COIN_POINTS,
	laneBeside,
	PASSENGER_POINTS,
	pointsFor,
	Road,
	speedAt,
} from "@/lib/danfo";
import {
	drawRoad,
	LANES,
	POP_SECONDS,
	SIZE,
	type Pop,
	type View,
} from "@/lib/danfoDraw";
import type { GameProps } from "@/lib/games";
import { sfx } from "@/lib/sfx";

/** Seconds to slide across one lane. */
const LANE_CHANGE = 0.11;
/** The least road ever shown, bottom to top, or there is no time to react. */
const MIN_AHEAD = 350;

const DanfoDash = ({ session, onRestart, onBack }: GameProps) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const laneRef = useRef(1);
	const [phase, setPhase] = useState<"ready" | "driving" | "over">("ready");
	const [points, setPoints] = useState(0);

	const steer = useCallback(
		(by: -1 | 1) => {
			if (phase === "ready") {
				setPhase("driving");
				return;
			}
			laneRef.current = Math.min(2, Math.max(0, laneRef.current + by));
		},
		[phase],
	);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			const left = event.key === "ArrowLeft" || event.key === "a";
			const right = event.key === "ArrowRight" || event.key === "d";
			if (!left && !right) return;
			event.preventDefault();
			steer(left ? -1 : 1);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [steer]);

	// Sharp at any size: the drawing stays in its own units and only the backing
	// store follows the screen.
	const prepare = useCallback(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return null;
		const ratio = Math.min(2, window.devicePixelRatio || 1);
		const width = Math.round(canvas.clientWidth * ratio);
		const height = Math.round(canvas.clientHeight * ratio);
		if (width === 0 || height === 0) return null;
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
		}
		// As big as it goes while keeping the whole road, and enough of what's
		// coming, in sight. The rest is more road ahead or more market beside it.
		const scale = Math.min(width / SIZE, height / MIN_AHEAD);
		ctx.setTransform(scale, 0, 0, scale, 0, 0);
		const view: View = { width: width / scale, height: height / scale };
		return { ctx, view };
	}, []);

	// The road before setting off, and again if the sheet is resized meanwhile.
	useEffect(() => {
		if (phase !== "ready" || !canvasRef.current) return;
		const road = new Road(session.seed);
		const draw = () => {
			const stage = prepare();
			if (!stage) return;
			road.extend(-SIZE, stage.view.height + SIZE);
			drawRoad(stage.ctx, stage.view, road, 0, LANES[1], 0);
		};
		const observer = new ResizeObserver(draw);
		observer.observe(canvasRef.current);
		return () => observer.disconnect();
	}, [phase, prepare, session.seed]);

	useEffect(() => {
		if (phase !== "driving") return;
		const road = new Road(session.seed);
		let distance = 0;
		let coins = 0;
		let passengers = 0;
		let pops: Pop[] = [];
		let x = LANES[laneRef.current];
		let last = performance.now();
		let frame = 0;

		const tick = (now: number) => {
			// Capped, so coming back from another tab isn't a leap down the road.
			const delta = Math.min(0.034, Math.max(0, now - last) / 1000);
			last = now;
			distance += speedAt(distance) * delta;
			const stage = prepare();
			road.extend(
				distance - SIZE,
				distance + (stage?.view.height ?? SIZE) + SIZE,
			);

			const goal = LANES[laneRef.current];
			const step = ((LANES[1] - LANES[0]) / LANE_CHANGE) * delta;
			const gap = goal - x;
			x = Math.abs(gap) <= step ? goal : x + Math.sign(gap) * step;

			pops = pops
				.map((pop) => ({ ...pop, age: pop.age + delta }))
				.filter((pop) => pop.age < POP_SECONDS);

			let crashed = false;
			for (const row of road.rows) {
				if (Math.abs(row.at - distance) > 34) continue;
				const { stop } = row;
				if (
					stop &&
					!stop.pickedUp &&
					Math.abs(LANES[laneBeside(stop.side)] - x) < 20
				) {
					stop.pickedUp = true;
					passengers += 1;
					pops.push({ text: `+${PASSENGER_POINTS}`, x, age: 0 });
					sfx.play("found");
				}
				row.lanes.forEach((item, lane) => {
					if (!item || Math.abs(LANES[lane] - x) > 28) return;
					if (item !== COIN) {
						crashed = true;
					} else if (!row.taken) {
						row.taken = true;
						coins += 1;
						pops.push({ text: `+${COIN_POINTS}`, x, age: 0 });
						sfx.play("found");
					}
				});
			}

			if (stage) {
				const lean = (goal - x) * 0.004;
				drawRoad(stage.ctx, stage.view, road, distance, x, lean, pops);
			}
			setPoints(pointsFor(distance, coins, passengers));

			if (crashed) {
				setPhase("over");
				return;
			}
			frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [phase, prepare, session.seed]);

	return (
		<GameShell
			title="Danfo Dash"
			immersive
			hint={
				phase === "ready"
					? "Tap left or right to change lane, or use the arrow keys. Grab ₦, and pass close to bus stops to pick people up."
					: undefined
			}
			onRestart={onRestart}
			onBack={onBack}
			status={
				<span className={`${gameChip} bg-slate-700`}>
					{points.toLocaleString("en")}
				</span>
			}
			overlay={
				phase === "over" ? (
					<GameOverCard
						session={session}
						score={points}
						won={false}
						icon="💥"
						title="Wahala!"
						message={`Your danfo made it to ${points.toLocaleString("en")} points.`}
						onRestart={onRestart}
						onBack={onBack}
					/>
				) : null
			}>
			<div
				data-vaul-no-drag
				className="relative h-full w-full touch-none select-none"
				onPointerDown={(event) => {
					const box = event.currentTarget.getBoundingClientRect();
					steer(event.clientX < box.left + box.width / 2 ? -1 : 1);
				}}>
				<canvas
					ref={canvasRef}
					aria-label="A danfo on a three-lane road"
					// Inline, to win over the full-screen rule index.css sets for the 3D canvas.
					style={{ display: "block", width: "100%", height: "100%" }}
				/>
				{phase === "ready" && (
					<div className="pointer-events-none absolute inset-x-0 top-1/2 flex items-center justify-center gap-3 font-fraunces text-xl italic text-white drop-shadow-md md:text-3xl">
						<ChevronLeft />
						Tap to drive
						<ChevronRight />
					</div>
				)}
			</div>
		</GameShell>
	);
};

export default DanfoDash;
