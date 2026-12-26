/**
 * The tiles worth linking to directly.
 *
 * The board is the whole site, which meant the whole site lived at "/" — so a
 * link in a job application dropped a recruiter at the intro, and the resume was
 * several dice rolls away. These give each section an address that lands the
 * character on its tile, with the game still running underneath.
 *
 * `position` is the tile index from `meshPosition` in model.tsx, and `boardName`
 * is the name that tile reports — the layout sets both, so the character starts
 * standing there and the panel is already open.
 */

export type BoardRoute = {
	/** Path without a leading slash, as react-router wants it. */
	path: string;
	/** Short name, for the returning visitor's jump menu. */
	label: string;
	position: number;
	boardName: string;
	title: string;
	description: string;
};

export const BOARD_ROUTES: BoardRoute[] = [
	{
		path: "resume",
		label: "Resume",
		position: 11,
		boardName: "resume",
		title: "Resume | Ufuoma Ohwo, Frontend & Mobile Software Engineer",
		description:
			"Resume of Ufuoma Ohwo, a software engineer specialising in frontend and mobile development with React, Next.js, Vue, React Native and TypeScript since 2021.",
	},
	{
		path: "projects",
		label: "Projects",
		position: 5,
		boardName: "projects",
		title: "Projects | Mobile Apps, Games & 3D Web by Ufuoma Ohwo",
		description:
			"FaithLog, a React Native Bible journal. Oya RUN!, a Lagos platformer made in Godot. A 3D portfolio in React Three Fiber. See how they were built.",
	},
	{
		path: "skills",
		label: "Skills",
		position: 4,
		boardName: "skills",
		title: "Skills | React, React Native, Three.js & Node.js | Ufuoma Ohwo",
		description:
			"The tools Ufuoma Ohwo builds with: React, Next.js, Vue, Nuxt, React Native, Expo, TypeScript, Node.js, Three.js, React Three Fiber and GSAP.",
	},
	{
		path: "contact",
		label: "Contact",
		position: 8,
		boardName: "contact",
		title: "Contact Ufuoma Ohwo | Web, Mobile & 3D Developer",
		description: "Get in touch with Ufuoma Ohwo in Lagos, Nigeria, about web development, mobile apps, 3D websites or games.",
	},
	{
		path: "games",
		label: "Games",
		position: 10,
		boardName: "controller",
		title: "Free Browser Mini-Games & a Daily Word Puzzle | Ufuoma Ohwo",
		description:
			"Play Danfo Dash, Jollof Merge, Talking Drum and three more free browser games, with a new word puzzle every day and links to challenge a friend.",
	},
];

/** The route for a pathname, ignoring case and any trailing slash. */
export const routeForPath = (pathname: string): BoardRoute | undefined => {
	const path = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
	if (!path) return undefined;
	return BOARD_ROUTES.find((route) => route.path === path);
};
