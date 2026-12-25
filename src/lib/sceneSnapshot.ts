/**
 * Lets the finish card, which lives in the page, ask the 3D scene for a picture.
 * The scene sets this up while it is mounted; importing three from here would
 * pull it into chunks that are kept clear of it.
 */
type Snapshot = (width: number, height: number) => HTMLCanvasElement | null;

let taker: Snapshot | null = null;

export const setSnapshotTaker = (next: Snapshot | null) => {
	taker = next;
};
export const takeSnapshot: Snapshot = (width, height) =>
	taker?.(width, height) ?? null;
