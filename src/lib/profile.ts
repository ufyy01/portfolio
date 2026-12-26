/**
 * The career facts behind the plain portfolio page, as they stand on the CV in
 * public/. Change one and the other needs the same change.
 */
export const PORTFOLIO_PAGE = {
	path: "portfolio",
	label: "Portfolio",
	title: "Ufuoma Ohwo | Software Developer Portfolio, Lagos, Nigeria",
	description:
		"The portfolio of Ufuoma Ohwo, a frontend and mobile software engineer in Lagos, Nigeria: apps, games, 3D work, experience, skills and contact details.",
};

export const CV = "/Ufuoma_Ohworakpo_Software_Engineer_CV.pdf";

export const ABOUT = [
	"I started out studying accounting, found code somewhere along the way, and never looked back. I've been building with JavaScript and TypeScript since 2021, mostly on the frontend and on mobile.",
	"I've built websites, ordering flows and dashboards for product teams. I also make things of my own, from a Bible journal to a platformer set in Lagos, and take them all the way to the App Store and Google Play.",
];

/** One line on what each kind of work means, by path in lib/workPages. */
export const SERVICES: Record<string, string> = {
	"web-developer":
		"Fast, responsive sites, storefronts and dashboards in React, Next.js, Vue and Nuxt.",
	"mobile-app-developer":
		"iOS and Android apps from one React Native codebase, through to store release.",
	"3d-web-developer":
		"Interactive scenes for the browser in Three.js and React Three Fiber.",
	"game-developer":
		"Mobile games in Godot, and small ones you can play in a browser tab.",
};

export const EXPERIENCE = [
	{
		company: "Mactavis Digital",
		role: "Front-End Engineer",
		dates: "Mar 2025 to Sep 2026",
		text: "Websites, ordering flows and internal dashboards in Vue, Nuxt and TypeScript. Remote.",
	},
	{
		company: "Weeshr",
		role: "JavaScript/TypeScript Engineer",
		dates: "Feb 2024 to Feb 2025",
		text: "Internal dashboards and responsive interfaces in Vue, Pinia and TypeScript. Remote.",
	},
	{
		company: "Taojaa",
		role: "JavaScript/TypeScript Engineer",
		dates: "Jan 2023 to Jan 2024",
		text: "Vendor landing pages and storefronts in Next.js and React, with Node.js and Express APIs for reviews and newsletter sign-ups.",
	},
	{
		company: "KiaKiaprint",
		role: "Front-End Developer",
		dates: "Apr 2021 to Nov 2022",
		text: "The print-ordering interface in React, with order management and tracking on Redux and Firebase.",
	},
];

export const SKILLS = [
	{ name: "Languages", items: ["JavaScript", "TypeScript", "HTML", "CSS"] },
	{
		name: "Frontend",
		items: ["React", "Next.js", "Vue", "Nuxt", "Redux", "Pinia"],
	},
	{ name: "Mobile", items: ["React Native", "Expo"] },
	{
		name: "3D, motion and games",
		items: ["Three.js", "React Three Fiber", "GSAP", "Godot"],
	},
	{
		name: "Backend and data",
		items: ["Node.js", "Express", "MongoDB", "MySQL", "Supabase", "Firebase"],
	},
];

export const EDUCATION = [
	{
		name: "Diploma in Software Development",
		place: "Skill Development Council Canada",
		year: "2024",
	},
	{ name: "BSc Accounting", place: "University of Ilorin", year: "2017" },
];
