import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { routeForPath } from "@/lib/boardRoutes";
import { pageMeta } from "@/lib/siteMeta";

/**
 * Keeps the head in step with the address after load. The tags themselves are
 * already in the HTML — vite.config.ts writes them per route — so this updates
 * them in place rather than rendering a second set beside them.
 */
export default function Seo() {
	const { pathname } = useLocation();

	useEffect(() => {
		const { title, url, tags } = pageMeta(routeForPath(pathname));

		document.title = title;
		document
			.querySelector('link[rel="canonical"]')
			?.setAttribute("href", url);
		for (const { attr, key, content } of tags) {
			document
				.querySelector(`meta[${attr}="${key}"]`)
				?.setAttribute("content", content);
		}
	}, [pathname]);

	return null;
}
