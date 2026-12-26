/**
 * The projects, as told on the Projects tile. The build reads them too, for the
 * plain pages in lib/seoPages, so the two can never disagree.
 */
export type ProjectStatus = "live" | "building";

export type Project = {
	name: string;
	tagline: string;
	status: ProjectStatus;
	image: string;
	alt: string;
	description: string;
	stack: string[];
	links?: { href: string; label: string }[];
};

export const PROJECTS: Project[] = [
	{
		name: "FaithLog",
		tagline: "A quiet corner for scripture and thought.",
		status: "live",
		image: "/images/faithlog-welcome.webp",
		alt: "FaithLog welcome screen",
		description:
			"A Bible journal app built to help people sit with scripture instead of skim it. You can type, handwrite or sketch on an open canvas, keep a living prayer list, and read whole Bibles offline — with no account to create, and an optional end-to-end encrypted vault for the most personal entries.",
		stack: [
			"React Native",
			"Expo",
			"Skia",
			"Reanimated",
			"Zustand",
			"TypeScript",
			"Next.js",
			"MongoDB",
		],
		links: [
			{
				href: "https://apps.apple.com/app/id6790864759",
				label: "App Store",
			},
			{
				href: "https://play.google.com/store/apps/details?id=com.bynstudios.faithlog",
				label: "Google Play",
			},
			{ href: "https://www.faithlog.space/", label: "Website" },
		],
	},
	{
		name: "Oya RUN!",
		tagline: "One young man. One busy city. A day that keeps going wrong.",
		status: "live",
		image: "/images/oya-run-market.webp",
		alt: "Oya RUN! gameplay: Tunde running past market stalls on a Lagos street",
		description:
			"A 2D side-scrolling platformer with a story in every level, set in a heightened, playful Lagos. Tunde runs, jumps, slides and talks his way through go-slow traffic, markets and rooftops across ten levels, with mini-games that get in the way, hidden routes and a weekly challenge leaderboard.",
		stack: [
			"Godot",
			"GDScript",
			"TypeScript",
			"Node.js",
			"Fastify",
			"PostgreSQL",
		],
		links: [
			{
				href: "https://apps.apple.com/app/id6831596065",
				label: "App Store",
			},
			{
				href: "https://play.google.com/store/apps/details?id=com.bynstudios.oyarun",
				label: "Google Play",
			},
		],
	},
	{
		name: "Page Theory",
		tagline: "Read your way, then talk about it.",
		status: "building",
		image: "/images/page-theory.webp",
		alt: "Page Theory logo: an open book drawn in pink brush strokes",
		description:
			"An ebook reader for iPhone and iPad that you can make your own, from the type and the paper to the colour of the text. It works fully on its own with no account or network, and book clubs are built on top for reading together without spoilers.",
		stack: [
			"React Native",
			"Expo",
			"Reanimated",
			"SQLite",
			"Zustand",
			"TypeScript",
			"Next.js",
			"MongoDB",
		],
	},
	{
		name: "This portfolio",
		tagline: "A CV you can roll a dice on.",
		status: "live",
		image: "/images/board.jpg",
		alt: "The portfolio's 3D board, with a character standing on the Start tile",
		description:
			"The board you're standing on: a 3D game where each tile opens a part of my work, with an animated character, a dice you can shake your phone to roll, and six mini-games with a daily puzzle and challenge links. The 3D scene loads only after the intro has painted, so the first screen stays quick.",
		stack: [
			"React",
			"TypeScript",
			"Three.js",
			"React Three Fiber",
			"GSAP",
			"Tailwind CSS",
			"Vite",
		],
	},
];
