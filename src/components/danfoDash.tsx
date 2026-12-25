import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import GameShell, {
	GameOverCard,
	gameBoardSquare,
	gameChip,
} from "./gameShell";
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
} from "@/lib/danfoDraw";
import type { GameProps } from "@/lib/games";
import { sfx } from "@/lib/sfx";

/** Seconds to slide across one lane. */
const LANE_CHANGE = 0.11;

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
		const pixels = Math.round(
			canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1),
		);
		if (pixels > 0 && canvas.width !== pixels) {
			canvas.width = pixels;
			canvas.height = pixels;
		}
		ctx.setTransform(canvas.width / SIZE, 0, 0, canvas.height / SIZE, 0, 0);
		return ctx;
	}, []);

	// The road before setting off, and again if the sheet is resized meanwhile.
	useEffect(() => {
		if (phase !== "ready" || !canvasRef.current) return;
		const road = new Road(session.seed);
		road.extend(0, SIZE * 2);
		const draw = () => {
			const ctx = prepare();
			if (ctx) drawRoad(ctx, road, 0, LANES[1], 0);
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
			road.extend(distance - SIZE, distance + SIZE * 2);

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

			const ctx = prepare();
			if (ctx) drawRoad(ctx, road, distance, x, (goal - x) * 0.004, pops);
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
			hint="Tap left or right to change lane, or use the arrow keys. Grab ₦, and pass close to bus stops to pick people up."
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
				className={`${gameBoardSquare} relative touch-none select-none overflow-hidden rounded-lg shadow-md`}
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
					<div className="pointer-events-none absolute inset-x-0 top-1/4 flex items-center justify-center gap-3 font-fraunces text-xl italic text-white drop-shadow-md md:text-3xl">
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
