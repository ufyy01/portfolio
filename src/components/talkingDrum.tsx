import { useEffect, useState } from "react";
import GameShell, {
	GameOverCard,
	gameBoardSquare,
	gameChip,
} from "./gameShell";
import { createRng, randomInt } from "@/lib/rng";
import type { GameProps } from "@/lib/games";
import { sfx } from "@/lib/sfx";

const PADS = [
	{ name: "Pink", idle: "bg-[#fc045c]/70", lit: "bg-[#fc045c]" },
	{ name: "Orange", idle: "bg-orange-400/70", lit: "bg-orange-400" },
	{ name: "Green", idle: "bg-emerald-500/70", lit: "bg-emerald-500" },
	{ name: "Blue", idle: "bg-sky-500/70", lit: "bg-sky-500" },
];

type Phase = "ready" | "listening" | "answering" | "over";

/** Beats get closer together as the rounds go on, down to a floor. */
const beatFor = (round: number) => Math.max(260, 620 - round * 30);

const TalkingDrum = ({ session, onRestart, onBack }: GameProps) => {
	const [rng] = useState(() => createRng(session.seed));
	const [phase, setPhase] = useState<Phase>("ready");
	const [pattern, setPattern] = useState<number[]>([]);
	const [answered, setAnswered] = useState(0);
	const [lit, setLit] = useState<number | null>(null);

	// Rounds finished: the one being answered doesn't count until it's done.
	const score = Math.max(0, pattern.length - 1);

	const nextRound = () => {
		setPattern((prev) => [...prev, randomInt(rng, PADS.length)]);
		setAnswered(0);
		setPhase("listening");
	};

	// The drum's turn: play the pattern through, then hand over.
	useEffect(() => {
		if (phase !== "listening") return;
		const beat = beatFor(pattern.length);
		const timers = pattern.flatMap((pad, i) => [
			window.setTimeout(
				() => {
					setLit(pad);
					sfx.drum(pad);
				},
				700 + i * beat,
			),
			window.setTimeout(() => setLit(null), 700 + (i + 0.7) * beat),
		]);
		timers.push(
			window.setTimeout(
				() => setPhase("answering"),
				700 + pattern.length * beat,
			),
		);
		return () => timers.forEach(clearTimeout);
	}, [phase, pattern]);

	// A pad the player hit goes dark again on its own.
	useEffect(() => {
		if (phase !== "answering" || lit === null) return;
		const timer = window.setTimeout(() => setLit(null), 160);
		return () => window.clearTimeout(timer);
	}, [phase, lit, answered]);

	const hit = (pad: number) => {
		if (phase !== "answering") return;
		sfx.drum(pad);
		if (pad !== pattern[answered]) {
			setPhase("over");
			return;
		}
		if (answered + 1 === pattern.length) {
			setLit(null);
			nextRound();
			return;
		}
		setLit(pad);
		setAnswered(answered + 1);
	};

	return (
		<GameShell
			title="Talking Drum"
			hint="Watch and listen, then play it back in the same order."
			onRestart={onRestart}
			onBack={onBack}
			status={
				<span className={`${gameChip} bg-slate-700`}>Rounds: {score}</span>
			}
			footer={
				<p
					aria-live="polite"
					className="text-center font-fraunces text-lg italic text-orange-700">
					{phase === "listening"
						? "Listen…"
						: phase === "answering"
							? `Your turn: ${answered} of ${pattern.length}`
							: " "}
				</p>
			}
			overlay={
				phase === "over" ? (
					<GameOverCard
						session={session}
						score={score}
						won={false}
						icon="🪘"
						title="Lost the beat!"
						message={`You kept up for ${score} ${score === 1 ? "round" : "rounds"}.`}
						onRestart={onRestart}
						onBack={onBack}
					/>
				) : null
			}>
			<div
				data-vaul-no-drag
				className={`${gameBoardSquare} relative grid touch-manipulation select-none grid-cols-2 grid-rows-2 gap-[3%] overflow-hidden rounded-full`}>
				{PADS.map((pad, i) => (
					<button
						key={pad.name}
						type="button"
						aria-label={`${pad.name} drum`}
						aria-disabled={phase !== "answering"}
						onPointerDown={() => hit(i)}
						// Keyboard only: a click from a pointer has already been counted.
						onClick={(event) => {
							if (event.detail === 0) hit(i);
						}}
						className={`transition duration-100 ${
							lit === i
								? `${pad.lit} scale-[1.02] brightness-125`
								: pad.idle
						} ${phase === "answering" ? "cursor-pointer" : "cursor-default"}`}
					/>
				))}
				<div className="absolute left-1/2 top-1/2 flex size-[34%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#f8ecf3] shadow-lg">
					{phase === "ready" ? (
						<button
							type="button"
							onClick={nextRound}
							className="size-full rounded-full font-fraunces text-xl italic text-[#fc045c] transition hover:bg-white md:text-3xl">
							Start
						</button>
					) : (
						<span className="text-[clamp(2rem,14cqmin,4.5rem)]">🪘</span>
					)}
				</div>
			</div>
		</GameShell>
	);
};

export default TalkingDrum;
