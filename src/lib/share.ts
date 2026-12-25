export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

/** A phone or tablet, where the system share sheet is what people expect. */
export const prefersShareSheet = () =>
	typeof navigator.share === "function" &&
	window.matchMedia("(pointer: coarse)").matches;

/**
 * The share sheet on touch devices, the clipboard everywhere else. Call it
 * straight from a click: both need one, and lose it across a long await.
 */
export async function share({
	text,
	url,
	file,
}: {
	text: string;
	url: string;
	file?: File | null;
}): Promise<ShareOutcome> {
	const message = `${text}\n${url}`;

	if (prefersShareSheet()) {
		try {
			// With a picture attached, several apps drop `url`, so it goes in the text.
			await navigator.share(
				file && navigator.canShare?.({ files: [file] })
					? { text: message, files: [file] }
					: { text: message }
			);
			return "shared";
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError") {
				return "cancelled";
			}
		}
	}

	try {
		await navigator.clipboard.writeText(message);
		return "copied";
	} catch {
		return "failed";
	}
}
