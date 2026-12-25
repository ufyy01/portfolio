import type { readJourney } from "./journey";
import { getSkyPhase, type SkyPhase } from "./sky";
import { takeSnapshot } from "./sceneSnapshot";

/** The picture a visitor gets for finishing the board, drawn on the spot. */

const WIDTH = 1080;
const HEIGHT = 1350;

const SKY: Record<SkyPhase, [string, string]> = {
	sunrise: ["#fed7aa", "#93c5fd"],
	day: ["#60a5fa", "#bfdbfe"],
	dusk: ["#f9a8d4", "#2563eb"],
	night: ["#60a5fa", "#111827"],
};

type Journey = ReturnType<typeof readJourney>;

const times = (count: number) =>
	count === 1 ? "once" : count === 2 ? "twice" : `${count} times`;

export const headline = ({ rolls }: Journey) =>
	rolls > 0
		? `in ${rolls} ${rolls === 1 ? "roll" : "rolls"}`
		: "without a single roll";

const footnote = ({ setbacks }: Journey) =>
	setbacks > 0
		? `Sent back to Start ${times(setbacks)}. Kept going.`
		: "Never once sent back to Start.";

export async function drawFinishCard(journey: Journey): Promise<File | null> {
	const canvas = document.createElement("canvas");
	canvas.width = WIDTH;
	canvas.height = HEIGHT;
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;

	// First, while the character is still celebrating: the font can wait.
	const photo = takeSnapshot(WIDTH, HEIGHT);

	// Falls back to a plain serif if it won't load.
	await document.fonts.load("italic 600 80px Fraunces").catch(() => []);

	const [top, bottom] = SKY[getSkyPhase()];
	const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
	sky.addColorStop(0, top);
	sky.addColorStop(1, bottom);
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, WIDTH, HEIGHT);
	if (photo) ctx.drawImage(photo, 0, 0);

	const write = (text: string, y: number, size: number, colour: string) => {
		ctx.font = `italic 600 ${size}px Fraunces, Georgia, serif`;
		ctx.fillStyle = colour;
		ctx.fillText(text, WIDTH / 2, y, WIDTH - 120);
	};
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";

	ctx.shadowColor = "rgba(15,23,42,0.35)";
	ctx.shadowBlur = 16;
	write("I finished Ufy's board", 130, 84, "#ffffff");
	write(headline(journey), 225, 68, "#ffffff");
	ctx.shadowBlur = 0;

	ctx.fillStyle = "#f8ecf3";
	ctx.beginPath();
	ctx.roundRect(60, 1010, WIDTH - 120, 270, 40);
	ctx.fill();
	write(footnote(journey), 1100, 46, "#c2410c");
	write("Your turn. Roll the dice:", 1170, 40, "#475569");
	write(window.location.host.replace(/^www\./, ""), 1240, 52, "#fc045c");

	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, "image/png"),
	);
	return blob && new File([blob], "ufy-board-finish.png", { type: "image/png" });
}
