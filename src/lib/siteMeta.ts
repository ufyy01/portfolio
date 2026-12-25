import type { BoardRoute } from "./boardRoutes";

/**
 * What each address says about itself. Shared by the build, which writes it into
 * every page's HTML for crawlers that never run a script, and by the Seo
 * component, which keeps it right as the address changes.
 *
 * Imports stay relative: vite.config.ts loads this, and the "@" alias does not
 * exist yet at that point.
 */

// The apex domain redirects here, and not every preview crawler follows that.
const SITE = "https://www.ufuomaohwo.online";

const DEFAULT_TITLE = "Ufuoma Ohwo Software Developer Portfolio";
const DEFAULT_DESCRIPTION =
	"Welcome to my portfolio! I am Ufuoma Ohwo, a software developer building web and mobile apps, and games.";

export type MetaTag = {
	attr: "name" | "property";
	key: string;
	content: string;
};

export function pageMeta(route?: BoardRoute) {
	const title = route?.title ?? DEFAULT_TITLE;
	const description = route?.description ?? DEFAULT_DESCRIPTION;
	const url = route ? `${SITE}/${route.path}` : `${SITE}/`;
	const image = `${SITE}/images/board.jpg`;

	const tags: MetaTag[] = [
		{ attr: "name", key: "description", content: description },
		{ attr: "property", key: "og:type", content: "website" },
		{ attr: "property", key: "og:title", content: title },
		{ attr: "property", key: "og:description", content: description },
		{ attr: "property", key: "og:url", content: url },
		{ attr: "property", key: "og:image", content: image },
		{ attr: "property", key: "og:image:width", content: "1209" },
		{ attr: "property", key: "og:image:height", content: "632" },
		{ attr: "name", key: "twitter:card", content: "summary_large_image" },
		{ attr: "name", key: "twitter:title", content: title },
		{ attr: "name", key: "twitter:description", content: description },
		{ attr: "name", key: "twitter:image", content: image },
	];

	return { title, url, tags };
}

const escapeHtml = (text: string) =>
	text
		.replace(/&/g, "&amp;")
		.replace(/"/g, "&quot;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");

/** The same metadata as markup, for the HTML files the build writes. */
export function renderHead(route?: BoardRoute): string {
	const { title, url, tags } = pageMeta(route);
	return [
		`<title>${escapeHtml(title)}</title>`,
		`<link rel="canonical" href="${escapeHtml(url)}" />`,
		...tags.map(
			({ attr, key, content }) =>
				`<meta ${attr}="${key}" content="${escapeHtml(content)}" />`
		),
	].join("\n\t\t");
}

