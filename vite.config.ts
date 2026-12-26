import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { BOARD_ROUTES, type BoardRoute } from "./src/lib/boardRoutes";
import { PORTFOLIO_PAGE } from "./src/lib/profile";
import {
	boardData,
	boardOutline,
	renderNotFound,
	renderPortfolio,
	renderRobots,
	renderSitemap,
	renderWorkPage,
} from "./src/lib/seoPages";
import { renderHead } from "./src/lib/siteMeta";
import { WORK_PAGES } from "./src/lib/workPages";

const HEAD_SLOT = "<!--page-meta-->";
const TEXT_SLOT = "<!--page-text-->";

const boardHead = (route?: BoardRoute) =>
	`${renderHead(route)}\n\t\t${boardData(route)}`;

/** Files that aren't the board, by the address they are served at. */
const plainFiles = (): Record<string, { type: string; body: string }> => ({
	"/robots.txt": { type: "text/plain", body: renderRobots() },
	"/sitemap.xml": { type: "application/xml", body: renderSitemap() },
	[`/${PORTFOLIO_PAGE.path}`]: { type: "text/html", body: renderPortfolio() },
	"/404.html": { type: "text/html", body: renderNotFound() },
	...Object.fromEntries(
		WORK_PAGES.map((page) => [
			`/${page.path}`,
			{ type: "text/html", body: renderWorkPage(page) },
		]),
	),
});

/**
 * Writes the page metadata and a text version into the HTML, and gives every
 * board route an HTML file of its own. Link previews on WhatsApp, LinkedIn,
 * Slack and the like are built without running any script, so tags added by
 * React are never seen. The plain work pages, sitemap and robots.txt are
 * written here too.
 */
function pageHtml(): Plugin {
	let outDir = "";
	return {
		name: "page-html",
		configResolved(config) {
			outDir = path.resolve(config.root, config.build.outDir);
		},
		configureServer(server) {
			server.middlewares.use((request, response, next) => {
				const file = plainFiles()[(request.url ?? "").split("?")[0]];
				if (!file) return next();
				response.setHeader("Content-Type", `${file.type}; charset=utf-8`);
				response.end(file.body);
			});
		},
		transformIndexHtml: {
			order: "pre",
			handler: (html) =>
				html
					.replace(HEAD_SLOT, () => boardHead())
					.replace(TEXT_SLOT, () => boardOutline()),
		},
		writeBundle() {
			const html = readFileSync(path.join(outDir, "index.html"), "utf8");
			const head = boardHead();
			const text = boardOutline();
			if (!html.includes(head) || !html.includes(text)) {
				throw new Error("page-html: page metadata missing from index.html");
			}
			const write = (file: string, body: string) => {
				const target = path.join(outDir, file);
				mkdirSync(path.dirname(target), { recursive: true });
				writeFileSync(target, body);
			};
			for (const route of BOARD_ROUTES) {
				write(
					`${route.path}/index.html`,
					html
						.replace(head, () => boardHead(route))
						.replace(text, () => boardOutline(route)),
				);
			}
			for (const [address, { body }] of Object.entries(plainFiles())) {
				write(path.extname(address) ? address : `${address}/index.html`, body);
			}
		},
	};
}

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss(), pageHtml()],
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
});
