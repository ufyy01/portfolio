/** Where each tile sits in the scene, and the name it reports on landing. */
export function meshPosition(boardPosition: number) {
	switch (boardPosition) {
		case 0:
			return { position: { x: -3.5, y: 0.1, z: 3.5 }, name: "start" };
		case 1:
			return { position: { x: -1, y: 0.1, z: 3.5 }, name: "rollAgain" };
		case 2:
			return { position: { x: 1, y: 0.1, z: 3.5 }, name: "about" };
		case 3:
			return { position: { x: 3.2, y: 0.1, z: 3.5 }, name: "laptop" };
		case 4:
			return { position: { x: 3, y: 0.1, z: 1 }, name: "skills" };
		case 5:
			return { position: { x: 3, y: 0.1, z: -1 }, name: "projects" };
		case 6:
			return { position: { x: 3, y: 0.1, z: -3 }, name: "backToStart" };
		case 7:
			return { position: { x: 1, y: 0.1, z: -3 }, name: "headset" };
		case 8:
			return { position: { x: -1, y: 0.1, z: -3 }, name: "contact" };
		case 9:
			return { position: { x: -3.5, y: 0.1, z: -3 }, name: "jumpAhead" };
		case 10:
			return { position: { x: -3.5, y: 0.1, z: -1 }, name: "controller" };
		case 11:
			return { position: { x: -3.5, y: 0.1, z: 1.5 }, name: "resume" };
		case 12:
			return { position: { x: -3.5, y: 0.1, z: 3.5 }, name: "gameOver" };
		case 13:
			return { position: { x: 0, y: 0.1, z: 0 }, name: "special" };
		default:
			return { position: { x: -3.5, y: 0.1, z: 3.5 }, name: "default" };
	}
}

/** Clockwise from one tile to another, both included. 13 counts as standing on 0. */
export function buildClockwisePath(from: number, to: number) {
	const ring = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
	const path: number[] = [from === 13 ? 0 : from];
	while (true) {
		const next =
			ring[(ring.indexOf(path[path.length - 1]) + 1) % ring.length];
		path.push(next);
		if (next === to) break;
		// safety guard
		if (path.length > 30) break;
	}
	return path;
}
