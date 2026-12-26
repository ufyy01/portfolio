/**
 * One plain, quick page for each kind of work, for people (and search engines)
 * who would rather read than roll a dice. Written into HTML by the build; see
 * lib/seoPages. Kept to what is true and can be seen elsewhere on the site.
 */
export type WorkPage = {
	path: string;
	/** Short name for links. */
	label: string;
	/** The kind of work, in a few words. */
	service: string;
	title: string;
	description: string;
	heading: string;
	intro: string[];
	sections: { heading: string; text?: string; list?: string[] }[];
	/** Names from lib/projects, most relevant first. */
	projects: string[];
	tools: string[];
	questions: { question: string; answer: string }[];
};

export const WORK_PAGES: WorkPage[] = [
	{
		path: "web-developer",
		label: "Web",
		service: "Web development",
		title: "React & Next.js Web Developer in Lagos, Nigeria | Ufuoma Ohwo",
		description:
			"Ufuoma Ohwo is a frontend web developer in Lagos, Nigeria, building ordering sites, storefronts and dashboards in React, Next.js, Vue and Nuxt.",
		heading: "Web developer working in React, Next.js, Vue and Nuxt",
		intro: [
			"I'm Ufuoma Ohwo, a software engineer in Lagos, Nigeria, and I specialise in the frontend. I've been building for the web with JavaScript and TypeScript since 2021: high-traffic ordering sites, vendor storefronts, and the internal dashboards teams run their day on.",
			"I care about the numbers as much as the pixels. A page should look right, load quickly on an ordinary phone, and make the next step obvious.",
		],
		sections: [
			{
				heading: "What I build",
				list: [
					"Landing pages and storefronts in Next.js and Nuxt",
					"Online ordering flows, from menu to checkout",
					"Internal dashboards and operations screens in React and Vue",
					"Node.js and Express APIs behind them, with MongoDB or MySQL",
				],
			},
			{
				heading: "How I work",
				text: "Mobile first, typed throughout, and measured. On this site, for example, the first screen paints before any of the 3D code is loaded, so a heavy scene doesn't mean a slow start.",
			},
		],
		projects: ["This portfolio", "FaithLog"],
		tools: [
			"JavaScript",
			"TypeScript",
			"React",
			"Next.js",
			"Vue.js",
			"Nuxt",
			"Redux",
			"Pinia",
			"Tailwind CSS",
			"Node.js",
			"Express",
			"MongoDB",
			"MySQL",
		],
		questions: [
			{
				question: "Where are you based?",
				answer:
					"Lagos, Nigeria. I've worked remotely too, so distance isn't a problem.",
			},
			{
				question: "Do you work with React or Vue?",
				answer:
					"Both. I've shipped production work in React and Next.js, and in Vue and Nuxt.",
			},
			{
				question: "Can you build the backend too?",
				answer:
					"Yes, when the work calls for it. I build REST APIs with Node.js and Express, on MongoDB, MySQL, Supabase or Firebase. The frontend is where I specialise.",
			},
		],
	},
	{
		path: "mobile-app-developer",
		label: "Mobile",
		service: "Mobile apps",
		title: "React Native App Developer in Lagos, Nigeria | Ufuoma Ohwo",
		description:
			"Ufuoma Ohwo is a mobile app developer in Lagos, Nigeria, building iOS and Android apps with React Native and Expo. See FaithLog and Oya RUN!",
		heading: "Mobile app developer for iOS and Android",
		intro: [
			"I'm Ufuoma Ohwo, a mobile app developer in Lagos, Nigeria. I build with React Native and Expo: one TypeScript codebase, released on both the App Store and Google Play.",
			"I take my own apps the whole way, from the first sketch to store release, so I know the parts that come after the code: store listings, in-app purchases, updates, and the phones people actually own.",
		],
		sections: [
			{
				heading: "What I've built into real apps",
				list: [
					"Offline-first reading and writing, with no account needed",
					"Handwriting and sketching on an open canvas, using Skia",
					"Photo and voice capture, and home-screen widgets",
					"Cloud sync, device linking and an end-to-end encrypted vault",
					"In-app purchases",
				],
			},
			{
				heading: "React Native, and when I reach for something else",
				text: "React Native suits most apps: it feels native, shares one codebase, and sits comfortably beside a React website. For a game I use Godot instead, which is how Oya RUN! was made.",
			},
		],
		projects: ["FaithLog", "Page Theory", "Oya RUN!"],
		tools: [
			"React Native",
			"Expo",
			"TypeScript",
			"Skia",
			"Reanimated",
			"Zustand",
			"SQLite",
			"Node.js",
			"MongoDB",
			"Firebase",
			"Supabase",
		],
		questions: [
			{
				question: "Do you build for both iPhone and Android?",
				answer:
					"Yes. FaithLog and Oya RUN! are both live on the App Store and Google Play.",
			},
			{
				question: "Can an app and a website share code?",
				answer:
					"Often, yes. React Native and React share a language and a way of working, so types, logic and API code can serve both.",
			},
		],
	},
	{
		path: "3d-web-developer",
		label: "3D",
		service: "3D on the web",
		title: "3D Web Developer: Three.js & React Three Fiber | Ufuoma Ohwo",
		description:
			"Ufuoma Ohwo builds interactive 3D websites with Three.js, React Three Fiber and GSAP, including this playable 3D board game portfolio.",
		heading: "3D web developer working in Three.js and React Three Fiber",
		intro: [
			"I'm Ufuoma Ohwo, and from Lagos, Nigeria, I make interactive 3D for the browser: scenes you can play with, on a phone or a laptop, with nothing to install.",
			"This portfolio is the example. It's a 3D board game with an animated character who walks from tile to tile, a dice you can shake your phone to roll, and a floating object on each tile that wakes up when you land on it.",
		],
		sections: [
			{
				heading: "What goes into a scene",
				list: [
					"Characters with blended animations: walking, waving, dancing",
					"Lighting and shadows that follow the time of day",
					"Camera moves that follow the action, built with GSAP",
					"Objects modelled in code, so there is less to download",
				],
			},
			{
				heading: "Keeping 3D fast",
				text: "The scene here loads only after the first screen has painted. Models and animations are compressed, the fixed parts of each object are merged so there is less to draw, and the resolution steps down on a device that can't keep up. Visitors who ask for reduced motion get a calmer version.",
			},
		],
		projects: ["This portfolio", "Oya RUN!"],
		tools: [
			"Three.js",
			"React Three Fiber",
			"drei",
			"WebGL",
			"GSAP",
			"React Spring",
			"glTF",
			"React",
			"TypeScript",
			"Vite",
		],
		questions: [
			{
				question: "Does a 3D website work on a phone?",
				answer:
					"Yes, if it's built for one. This site has its own layout, touch controls and shake-to-roll on phones, and lowers its resolution when a device struggles.",
			},
			{
				question: "Can 3D be added to a site I already have?",
				answer:
					"Usually. A scene can live in one section of an existing page and load only when it's needed, so the rest of the site stays quick.",
			},
		],
	},
	{
		path: "game-developer",
		label: "Games",
		service: "Games",
		title: "Game Developer: Godot & Browser Games | Ufuoma Ohwo",
		description:
			"Ufuoma Ohwo makes mobile and browser games, including Oya RUN!, a Lagos platformer built in Godot and live on the App Store and Google Play.",
		heading: "Game developer making mobile and browser games",
		intro: [
			"I'm Ufuoma Ohwo, I live in Lagos, and I make games with a lot of home in them: danfos, market stalls, go-slow traffic and party jollof.",
			"Oya RUN! is the big one, a story-led platformer set in a playful Lagos. The small ones live on this site, and you can play them in your browser right now.",
		],
		sections: [
			{
				heading: "Playable here, free",
				list: [
					"Danfo Dash: three lanes, no brakes, and everything Lagos throws at you",
					"Jollof Merge: match ingredients and cook up to party jollof",
					"Talking Drum: the drum speaks, you answer",
					"Word Shuffle, with a new daily puzzle that's the same for everyone",
					"Flip the Card and Alphabet Sudoku",
				],
			},
			{
				heading: "Made to be shared",
				text: "Every game here can be passed on as a challenge link that gives a friend exactly the same start. Oya RUN! has a weekly challenge leaderboard, with its own TypeScript and PostgreSQL backend.",
			},
		],
		projects: ["Oya RUN!", "This portfolio"],
		tools: [
			"Godot",
			"GDScript",
			"TypeScript",
			"Canvas",
			"Three.js",
			"Node.js",
			"Fastify",
			"PostgreSQL",
		],
		questions: [
			{
				question: "What do you make games with?",
				answer:
					"Godot for Oya RUN!, and TypeScript with canvas or Three.js for games that run in the browser.",
			},
			{
				question: "Where can I play Oya RUN!?",
				answer:
					"It's live on the App Store for iPhone and on Google Play for Android.",
			},
		],
	},
];
