import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { BOARD_ROUTES } from "./src/lib/boardRoutes";
import { renderHead } from "./src/lib/siteMeta";

const HEAD_SLOT = "<!--page-meta-->";

/**
 * Writes the page metadata into the HTML, and gives every board route an HTML
 * file of its own. Link previews on WhatsApp, LinkedIn, Slack and the like are
 * built without running any script, so tags added by React are never seen.
 */
function pageHtml(): Plugin {
	let outDir = "";
	return {
		name: "page-html",
		configResolved(config) {
			outDir = path.resolve(config.root, config.build.outDir);
		},
		transformIndexHtml: {
			order: "pre",
			handler: (html) => html.replace(HEAD_SLOT, () => renderHead()),
		},
		writeBundle() {
			const html = readFileSync(path.join(outDir, "index.html"), "utf8");
			const home = renderHead();
			if (!html.includes(home)) {
				throw new Error("page-html: page metadata missing from index.html");
			}
			for (const route of BOARD_ROUTES) {
				const dir = path.join(outDir, route.path);
				mkdirSync(dir, { recursive: true });
				writeFileSync(
					path.join(dir, "index.html"),
					html.replace(home, () => renderHead(route))
				);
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
