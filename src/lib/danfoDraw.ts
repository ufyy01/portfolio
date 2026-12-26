import { COIN, Road, type Scenery, type Side } from "./danfo";

/** Everything Danfo Dash paints. The road's rules are in lib/danfo. */

/** The road and its verges, in drawing units. They always fit across the view. */
export const SIZE = 300;
/** How much is on show, in those units. The road is centred in it. */
export type View = { width: number; height: number };
export const LANES = [90, 150, 210];
/** How far the van drives from the bottom edge. */
const VAN_FROM_BOTTOM = 72;
/** The middle of each verge, where the stalls and bus stops are. */
const VERGE: Record<Side, number> = { left: 23, right: 277 };

const AWNINGS = [
	["#fc045c", "#fff1f2"],
	["#0d9488", "#fef3c7"],
	["#ea580c", "#fff7ed"],
];
const PRODUCE = ["#ef4444", "#facc15", "#65a30d"];

/** "+25" rising off whatever was just collected. */
export type Pop = { text: string; x: number; age: number };
export const POP_SECONDS = 0.7;

function box(
	ctx: CanvasRenderingContext2D,
	colour: string,
	x: number,
	y: number,
	width: number,
	height: number,
	radius = 2,
) {
	ctx.fillStyle = colour;
	ctx.beginPath();
	ctx.roundRect(x, y, width, height, radius);
	ctx.fill();
}

function drawVan(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	lean: number,
) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(lean);
	ctx.fillStyle = "rgba(15,23,42,0.25)";
	ctx.beginPath();
	ctx.roundRect(-17, -25, 38, 56, 8);
	ctx.fill();
	ctx.fillStyle = "#facc15";
	ctx.beginPath();
	ctx.roundRect(-19, -28, 38, 56, 8);
	ctx.fill();
	// The two black stripes that make it a danfo.
	ctx.fillStyle = "#1e293b";
	ctx.fillRect(-9, -28, 4, 56);
	ctx.fillRect(5, -28, 4, 56);
	ctx.fillStyle = "#bae6fd";
	ctx.beginPath();
	ctx.roundRect(-15, -20, 30, 11, 3);
	ctx.fill();
	ctx.beginPath();
	ctx.roundRect(-14, 18, 28, 6, 2);
	ctx.fill();
	ctx.fillStyle = "#fff7ed";
	ctx.fillRect(-16, -29, 7, 3);
	ctx.fillRect(9, -29, 7, 3);
	ctx.restore();
}

function drawScenery(
	ctx: CanvasRenderingContext2D,
	{ kind, look, side }: Scenery,
	y: number,
	x = VERGE[side],
) {
	if (kind === "palm") {
		ctx.font = "38px sans-serif";
		ctx.fillStyle = "#000";
		ctx.fillText("🌴", x, y);
		return;
	}
	if (kind === "crates") {
		for (const [dx, dy, i] of [
			[-15, -13, 0],
			[1, -13, 1],
			[-7, 3, 2],
		]) {
			box(ctx, "#92400e", x + dx, y + dy, 14, 14);
			ctx.fillStyle = PRODUCE[(i + look) % 3];
			for (const [cx, cy] of [
				[4, 4],
				[10, 4],
				[4, 10],
				[10, 10],
			]) {
				ctx.beginPath();
				ctx.arc(x + dx + cx, y + dy + cy, 2.6, 0, Math.PI * 2);
				ctx.fill();
			}
		}
		return;
	}

	// A market stall: a table of produce under a striped awning.
	const [stripe, cloth] = AWNINGS[look];
	box(ctx, "rgba(67,20,7,0.25)", x - 17, y - 16, 38, 38, 3);
	box(ctx, "#a16207", x - 18, y + 4, 36, 14);
	for (let i = 0; i < 5; i++) {
		ctx.fillStyle = PRODUCE[(i + look) % 3];
		ctx.beginPath();
		ctx.arc(x - 13 + i * 6.5, y + 12, 3, 0, Math.PI * 2);
		ctx.fill();
	}
	box(ctx, cloth, x - 20, y - 20, 40, 26, 3);
	ctx.fillStyle = stripe;
	for (let i = 0; i < 3; i++) ctx.fillRect(x - 20 + i * 16, y - 20, 8, 26);
}

function drawStop(
	ctx: CanvasRenderingContext2D,
	side: Side,
	waiting: boolean,
	y: number,
) {
	const x = VERGE[side];
	box(ctx, "#cbd5e1", x - 21, y - 24, 42, 48, 4);
	box(ctx, "#1d4ed8", x - 19, y - 22, 38, 12);
	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 7px sans-serif";
	ctx.fillText("BUS STOP", x, y - 15.5);
	if (waiting) {
		ctx.font = "26px sans-serif";
		ctx.fillStyle = "#000";
		ctx.fillText("🙋🏾", x, y + 8);
	}
}

export function drawRoad(
	ctx: CanvasRenderingContext2D,
	view: View,
	road: Road,
	distance: number,
	x: number,
	lean: number,
	pops: Pop[] = [],
) {
	const { width, height } = view;
	const vanY = height - VAN_FROM_BOTTOM;
	const screenY = (at: number) => vanY - (at - distance);
	const visible = (y: number) => y > -45 && y < height + 45;
	/** What is left over on each side of the road and its verges. */
	const spare = (width - SIZE) / 2;

	// Laterite verges, tarmac, and a kerb striped in danfo colours.
	ctx.fillStyle = "#d6a172";
	ctx.fillRect(0, 0, width, height);
	ctx.save();
	ctx.translate(spare, 0);
	ctx.fillStyle = "#475569";
	ctx.fillRect(56, 0, 188, height);
	const scroll = distance % 40;
	for (let y = -40; y < height + 40; y += 20) {
		ctx.fillStyle = (y / 20) % 2 === 0 ? "#facc15" : "#1e293b";
		ctx.fillRect(50, y + scroll, 6, 20);
		ctx.fillRect(244, y + scroll, 6, 20);
	}
	ctx.fillStyle = "rgba(255,255,255,0.55)";
	for (let y = -40; y < height; y += 40) {
		ctx.fillRect(118.5, y + scroll, 3, 20);
		ctx.fillRect(178.5, y + scroll, 3, 20);
	}

	ctx.textAlign = "center";
	ctx.textBaseline = "middle";

	for (const item of road.scenery) {
		const y = screenY(item.at);
		if (!visible(y)) continue;
		// A bus stop needs the space more.
		const crowded = road.rows.some(
			(row) => row.stop?.side === item.side && Math.abs(row.at - item.at) < 48,
		);
		if (!crowded) drawScenery(ctx, item, y);
		// On a wide screen the market carries on behind the front row.
		const outwards = item.side === "left" ? -1 : 1;
		for (let back = 1; back * 58 - 25 < spare; back++) {
			const kind = (["palm", "stall", "crates"] as const)[(item.look + back) % 3];
			drawScenery(
				ctx,
				{ ...item, kind, look: (item.look + back) % 3 },
				y + (back % 2) * 34,
				VERGE[item.side] + outwards * back * 58,
			);
		}
	}

	for (const row of road.rows) {
		const y = screenY(row.at);
		if (!visible(y)) continue;
		if (row.stop) drawStop(ctx, row.stop.side, !row.stop.pickedUp, y);
		row.lanes.forEach((item, lane) => {
			if (!item) return;
			if (item !== COIN) {
				ctx.font = "36px sans-serif";
				ctx.fillStyle = "#000";
				ctx.fillText(item, LANES[lane], y);
			} else if (!row.taken) {
				ctx.fillStyle = "#fbbf24";
				ctx.beginPath();
				ctx.arc(LANES[lane], y, 12, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = "#78350f";
				ctx.font = "bold 14px sans-serif";
				ctx.fillText("₦", LANES[lane], y + 1);
			}
		});
	}

	drawVan(ctx, x, vanY, lean);

	for (const pop of pops) {
		const progress = pop.age / POP_SECONDS;
		ctx.globalAlpha = 1 - progress;
		ctx.font = "bold 18px sans-serif";
		ctx.lineWidth = 4;
		ctx.strokeStyle = "#1e293b";
		ctx.fillStyle = "#fde047";
		ctx.strokeText(pop.text, pop.x, vanY - 42 - progress * 34);
		ctx.fillText(pop.text, pop.x, vanY - 42 - progress * 34);
	}
	ctx.globalAlpha = 1;
	ctx.restore();
}
