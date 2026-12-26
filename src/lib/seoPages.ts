import { BOARD_ROUTES, type BoardRoute } from "./boardRoutes";
import { GAMES } from "./games";
import {
	ABOUT,
	CV,
	EDUCATION,
	EXPERIENCE,
	PORTFOLIO_PAGE,
	SERVICES,
	SKILLS,
} from "./profile";
import { PROJECTS, type Project } from "./projects";
import { escapeHtml, renderHead, SITE } from "./siteMeta";
import { WORK_PAGES, type WorkPage } from "./workPages";

/**
 * Everything search engines and screen readers get as text. The board is a
 * canvas, so on its own it says nothing to either. Run by the build only.
 *
 * Imports stay relative; see the note in lib/siteMeta.
 */

const EMAIL = "amazingufy@gmail.com";
const GITHUB = "https://github.com/ufyy01";
const LINKEDIN = "https://www.linkedin.com/in/ufuoma-ohworakpo-1b4466a4";
const PERSON_ID = `${SITE}/#ufuoma`;

const e = escapeHtml;
const list = (items: string[]) =>
	`<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
const link = (href: string, text: string) =>
	`<a href="${e(href)}">${e(text)}</a>`;

/** Fits inside a script tag whatever the text contains. */
const jsonLd = (data: object[]) =>
	`<script type="application/ld+json">${JSON.stringify({
		"@context": "https://schema.org",
		"@graph": data,
	}).replace(/</g, "\\u003c")}</script>`;

const person = {
	"@type": "Person",
	"@id": PERSON_ID,
	name: "Ufuoma Ohwo",
	url: `${SITE}/`,
	email: `mailto:${EMAIL}`,
	jobTitle: "Software Engineer",
	address: {
		"@type": "PostalAddress",
		addressLocality: "Lagos",
		addressCountry: "NG",
	},
	description:
		"Software engineer building websites, mobile apps, 3D web experiences and games.",
	knowsAbout: [
		"Web development",
		"Frontend development",
		"Mobile app development",
		"3D web development",
		"Game development",
		"React",
		"Next.js",
		"Vue.js",
		"React Native",
		"TypeScript",
		"Three.js",
		"React Three Fiber",
		"Godot",
		"Node.js",
	],
	sameAs: [GITHUB, LINKEDIN],
};

const website = {
	"@type": "WebSite",
	"@id": `${SITE}/#website`,
	name: "Ufuoma Ohwo",
	url: `${SITE}/`,
	inLanguage: "en",
	publisher: { "@id": PERSON_ID },
};

/** The released apps, described the way schema.org has it. */
function appData(project: Project) {
	const stores = (project.links ?? []).filter(({ label }) =>
		["App Store", "Google Play"].includes(label),
	);
	if (stores.length === 0) return [];
	const isGame = project.stack.includes("Godot");
	return [
		{
			"@type": isGame ? ["VideoGame", "MobileApplication"] : "MobileApplication",
			name: project.name,
			description: project.description,
			image: `${SITE}${project.image}`,
			operatingSystem: "iOS, Android",
			applicationCategory: isGame ? "GameApplication" : "LifestyleApplication",
			author: { "@id": PERSON_ID },
			sameAs: stores.map(({ href }) => href),
		},
	];
}

const breadcrumbs = (path: string, name: string) => ({
	"@type": "BreadcrumbList",
	itemListElement: [
		{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
		{ "@type": "ListItem", position: 2, name, item: `${SITE}/${path}` },
	],
});

/** Structured data for the board's own pages. */
export function boardData(route?: BoardRoute) {
	if (!route) {
		return jsonLd([
			website,
			person,
			{
				"@type": "ProfilePage",
				url: `${SITE}/`,
				mainEntity: { "@id": PERSON_ID },
				isPartOf: { "@id": website["@id"] },
			},
		]);
	}
	return jsonLd([
		website,
		person,
		breadcrumbs(route.path, route.label),
		...(route.path === "projects" ? PROJECTS.flatMap(appData) : []),
	]);
}

/** What each board page holds, in words. The same things its tile opens. */
function boardText(route?: BoardRoute) {
	switch (route?.path) {
		case "projects":
			return PROJECTS.map(
				(project) =>
					`<h3>${e(project.name)}</h3><p>${e(project.description)}</p><p>Built with ${e(project.stack.join(", "))}.</p>${
						project.links
							? list(
									project.links.map(({ href, label }) =>
										link(href, `${project.name}: ${label}`),
									),
								)
							: ""
					}`,
			).join("");
		case "skills":
			return WORK_PAGES.map(
				(page) => `<h3>${e(page.label)}</h3><p>${e(page.tools.join(", "))}</p>`,
			).join("");
		case "games":
			return list(GAMES.map(({ name, blurb }) => `${e(name)}: ${e(blurb)}`));
		case "contact":
			return `<p>Email ${link(`mailto:${EMAIL}`, EMAIL)}, connect on ${link(LINKEDIN, "LinkedIn")}, or find my code on ${link(GITHUB, "GitHub")}.</p>`;
		case "resume":
			return `<p>${link(CV, "Read the resume as a PDF")}</p>`;
		default:
			return "<p>This portfolio is a 3D board game. Roll the dice and each tile opens a part of my work.</p>";
	}
}

/**
 * The text version that sits beside the board: out of sight, read by screen
 * readers, and shown to anyone who tabs into it.
 */
export const boardOutline = (route?: BoardRoute) => `<section class="text-version" aria-label="Text version">
			<h2>${e(route ? `${route.label}: Ufuoma Ohwo` : "Ufuoma Ohwo, web, mobile and 3D software developer")}</h2>
			<p>${e(route?.description ?? "I'm a software developer in Lagos, Nigeria, building websites with React and Next.js, mobile apps with React Native, interactive 3D with Three.js, and games.")}</p>
			${boardText(route)}
			<nav aria-label="Text pages">${list([
				link(`/${PORTFOLIO_PAGE.path}`, "My portfolio on one page"),
				...WORK_PAGES.map((page) => link(`/${page.path}`, page.heading)),
				...BOARD_ROUTES.map((other) => link(`/${other.path}`, other.label)),
			])}</nav>
		</section>`;

const STYLE = `
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;font:1.0625rem/1.65 "DM Sans",system-ui,sans-serif;color:#334155;background:#f8ecf3}
a{color:#a3033c}
header,main,footer{max-width:62rem;margin:0 auto;padding:0 1.25rem}
header{display:flex;flex-wrap:wrap;gap:.5rem 1.25rem;align-items:center;justify-content:space-between;padding-block:1.25rem}
header nav{display:flex;flex-wrap:wrap;gap:.25rem 1rem}
header a{text-decoration:none;font-weight:600}
header a[aria-current]{text-decoration:underline;text-underline-offset:.3em}
.name{font:italic 600 1.4rem Fraunces,Georgia,serif;color:#c2410c}
h1,h2,h3{font-family:Fraunces,Georgia,serif;font-style:italic;line-height:1.2;color:#c2410c;text-wrap:balance}
h1{font-size:clamp(2rem,6vw,3.25rem);margin:1.5rem 0 1rem}
h2{font-size:1.75rem;margin:2.75rem 0 .75rem}
h3{font-size:1.4rem;margin:0;color:#d0034c}
p,ul{max-width:42rem}
.lead{font-size:1.2rem}
.actions{display:flex;flex-wrap:wrap;gap:.75rem;margin:1.75rem 0;padding:0;max-width:none}
.button{display:inline-block;padding:.6rem 1.25rem;border-radius:.6rem;background:#d0034c;color:#fff;font:italic 600 1.1rem Fraunces,Georgia,serif;text-decoration:none}
.button.quiet{background:#fff;color:#a3033c;box-shadow:inset 0 0 0 2px #fc045c55}
.project{display:grid;gap:1.25rem;background:#fff;border-radius:1rem;padding:1.25rem;margin:1rem 0;box-shadow:0 8px 24px #48114514}
.project img{width:100%;height:auto;max-height:16rem;object-fit:contain;border-radius:.6rem;background:#fdf2f8}
.project p{margin:.5rem 0}
@media(min-width:46rem){.project{grid-template-columns:18rem 1fr;align-items:center}}
.tags{display:flex;flex-wrap:wrap;gap:.4rem;padding:0;list-style:none}
.tags li{background:#fff;border:1px solid #fc045c33;border-radius:99px;padding:.15rem .75rem;font-size:.95rem;color:#a3033c}
.hero{display:grid;gap:2rem;align-items:center;padding-block:1.5rem 1rem}
.hero h1{font-size:clamp(2.6rem,8vw,4.5rem);line-height:1.05;margin:0 0 1rem}
.hero img{display:block;width:100%;height:auto;border-radius:1rem;box-shadow:0 16px 40px #48114533}
.hero .play{display:block;text-align:center;font-weight:600}
.hero .play span{display:block;margin-top:.75rem}
section{scroll-margin-top:1rem}
.services{display:grid;gap:1.5rem 2.5rem;max-width:none;margin:1.25rem 0 0}
.services p{margin:.35rem 0 0}
.jobs{list-style:none;padding:0;max-width:none;margin:1.25rem 0 0}
.jobs li{display:grid;gap:.15rem 2rem;padding:1.25rem 0;border-top:1px solid #4811451f}
.jobs p{margin:.25rem 0 0}
.when{color:#64748b}
.skills{display:grid;gap:.75rem 2rem;margin:1.25rem 0 0}
.skills dt{font-weight:600;color:#a3033c}
.skills dd{margin:0}
.contact{background:#fff;border-radius:1rem;padding:1.5rem;margin-top:3rem;box-shadow:0 8px 24px #48114514}
.contact h2{margin-top:0}
@media(min-width:46rem){.hero{grid-template-columns:1.1fr 1fr;gap:3rem;padding-block:2.5rem 1rem}.services{grid-template-columns:1fr 1fr}.jobs li,.skills{grid-template-columns:13rem 1fr}.contact{padding:2.5rem}}
.contact .actions{margin-bottom:0}
footer p{max-width:none}
footer{margin-top:3rem;padding-block:1.5rem 2.5rem;border-top:1px solid #4811451f}
`.trim();

const FONTS =
	"https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600&family=Fraunces:ital,wght@1,600&display=swap";

const shell = (head: string, body: string, current?: string) => `<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<link rel="icon" type="image/svg+xml" href="/images/ufy-portfolio.svg" />
		${head}
		<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
		<link rel="stylesheet" href="${e(FONTS)}" media="print" onload="this.media='all'" />
		<style>${STYLE}</style>
	</head>
	<body>
		<header>
			<a class="name" href="/${PORTFOLIO_PAGE.path}">Ufuoma Ohwo</a>
			<nav aria-label="Pages">${WORK_PAGES.map(
				(page) =>
					`<a href="/${page.path}"${page.path === current ? ' aria-current="page"' : ""}>${e(page.label)}</a>`,
			).join("")}${link(CV, "Resume")}${link(`/${PORTFOLIO_PAGE.path}#contact`, "Contact")}</nav>
		</header>
		<main>${body}</main>
		<footer>
			<p>Lagos, Nigeria · ${link(`mailto:${EMAIL}`, EMAIL)} · ${link(LINKEDIN, "LinkedIn")} · ${link(GITHUB, "GitHub")} · ${link(`/${PORTFOLIO_PAGE.path}#projects`, "All projects")} · ${link("/games", "Play the games")} · ${link("/", "Play the 3D board")}</p>
		</footer>
	</body>
</html>
`;

const projectCard = (project: Project) => `<article class="project">
	<img src="${e(project.image)}" alt="${e(project.alt)}" loading="lazy" />
	<div>
		<h3>${e(project.name)}</h3>
		<p><strong>${e(project.tagline)}</strong></p>
		<p>${e(project.description)}</p>
		<p>Built with ${e(project.stack.join(", "))}.</p>
		${
			project.links
				? `<p>${project.links.map(({ href, label }) => link(href, `${project.name}: ${label}`)).join(" · ")}</p>`
				: project.status === "building"
					? "<p>In the works.</p>"
					: ""
		}
	</div>
</article>`;

export function renderWorkPage(page: WorkPage) {
	const projects = page.projects.map((name) => {
		const project = PROJECTS.find((entry) => entry.name === name);
		if (!project) throw new Error(`workPages: no project called "${name}"`);
		return project;
	});
	const head = [
		renderHead(page),
		jsonLd([
			website,
			person,
			{
				"@type": "WebPage",
				url: `${SITE}/${page.path}`,
				name: page.title,
				description: page.description,
				about: { "@id": PERSON_ID },
				isPartOf: { "@id": website["@id"] },
			},
			breadcrumbs(page.path, page.heading),
			...projects.flatMap(appData),
		]),
	].join("\n\t\t");

	const body = `
			<h1>${e(page.heading)}</h1>
			${page.intro.map((text, i) => `<p${i === 0 ? ' class="lead"' : ""}>${e(text)}</p>`).join("")}
			<p class="actions"><a class="button" href="mailto:${EMAIL}">Work with me</a><a class="button quiet" href="/">Explore the 3D board</a></p>
			${page.sections
				.map(
					(section) =>
						`<h2>${e(section.heading)}</h2>${section.text ? `<p>${e(section.text)}</p>` : ""}${section.list ? list(section.list.map(e)) : ""}`,
				)
				.join("")}
			<h2>Things I've made</h2>
			${projects.map(projectCard).join("")}
			<h2>What I use</h2>
			<ul class="tags">${page.tools.map((tool) => `<li>${e(tool)}</li>`).join("")}</ul>
			<h2>Questions</h2>
			${page.questions.map(({ question, answer }) => `<h3>${e(question)}</h3><p>${e(answer)}</p>`).join("")}
			<h2>What else I do</h2>
			${list(WORK_PAGES.filter((other) => other !== page).map((other) => link(`/${other.path}`, other.heading)))}
		`;
	return shell(head, body, page.path);
}

/** The whole portfolio as one ordinary page, for anyone who'd rather not play. */
export function renderPortfolio() {
	const head = [
		renderHead(PORTFOLIO_PAGE),
		jsonLd([
			website,
			person,
			{
				"@type": "ProfilePage",
				url: `${SITE}/${PORTFOLIO_PAGE.path}`,
				name: PORTFOLIO_PAGE.title,
				mainEntity: { "@id": PERSON_ID },
				isPartOf: { "@id": website["@id"] },
			},
			breadcrumbs(PORTFOLIO_PAGE.path, PORTFOLIO_PAGE.label),
			...PROJECTS.flatMap(appData),
		]),
	].join("\n\t\t");

	const body = `
			<section class="hero">
				<div>
					<h1>Ufuoma Ohwo</h1>
					<p class="lead">I'm a software engineer in Lagos, Nigeria. I build websites, mobile apps, 3D for the browser, and the occasional game.</p>
					<p><strong>Open to new roles and freelance work.</strong></p>
					<p class="actions"><a class="button" href="mailto:${EMAIL}">Work with me</a><a class="button quiet" href="${e(CV)}">Read my resume</a></p>
				</div>
				<a class="play" href="/"><img src="/images/board.jpg" width="1200" height="630" alt="My portfolio as a 3D board game, with a dice and a character standing on the board" /><span>Play this portfolio as a 3D board game</span></a>
			</section>
			<section id="about">
				<h2>About me</h2>
				${ABOUT.map((text) => `<p>${e(text)}</p>`).join("")}
			</section>
			<section id="projects">
				<h2>Projects</h2>
				${PROJECTS.map(projectCard).join("")}
			</section>
			<section id="services">
				<h2>What I do</h2>
				<div class="services">${WORK_PAGES.map((page) => `<div><h3>${link(`/${page.path}`, page.service)}</h3><p>${e(SERVICES[page.path])}</p></div>`).join("")}</div>
			</section>
			<section id="experience">
				<h2>Experience</h2>
				<ul class="jobs">${EXPERIENCE.map(({ company, role, dates, text }) => `<li><span class="when">${e(dates)}</span><div><h3>${e(company)}</h3><strong>${e(role)}</strong><p>${e(text)}</p></div></li>`).join("")}</ul>
			</section>
			<section id="skills">
				<h2>Skills</h2>
				<dl class="skills">${SKILLS.map(({ name, items }) => `<dt>${e(name)}</dt><dd>${e(items.join(", "))}</dd>`).join("")}</dl>
			</section>
			<section id="education">
				<h2>Education</h2>
				<ul class="jobs">${EDUCATION.map(({ name, place, year }) => `<li><span class="when">${e(year)}</span><div><h3>${e(name)}</h3>${e(place)}</div></li>`).join("")}</ul>
			</section>
			<section id="contact" class="contact">
				<h2>Let's talk</h2>
				<p>Tell me about the project you're working on, or just say hi.</p>
				<p class="actions"><a class="button" href="mailto:${EMAIL}">${EMAIL}</a><a class="button quiet" href="${LINKEDIN}">LinkedIn</a><a class="button quiet" href="${GITHUB}">GitHub</a></p>
			</section>
		`;
	return shell(head, body);
}

export const renderNotFound = () =>
	shell(
		`<title>Page not found | Ufuoma Ohwo</title>
		<meta name="robots" content="noindex" />`,
		`
			<h1>You've rolled off the board</h1>
			<p class="lead">There's nothing at this address. Let's get you back to somewhere there is.</p>
			<p class="actions"><a class="button" href="/">Back to Start</a><a class="button quiet" href="/${PORTFOLIO_PAGE.path}">See my portfolio</a></p>
		`,
	);

export const renderRobots = () =>
	`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

export function renderSitemap() {
	const image = (src: string) =>
		`<image:image><image:loc>${e(SITE + src)}</image:loc></image:image>`;
	const entry = (path: string, images: string[]) =>
		`\t<url><loc>${e(`${SITE}/${path}`)}</loc>${images.map(image).join("")}</url>`;
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[
	entry("", ["/images/board.jpg"]),
	entry(
		PORTFOLIO_PAGE.path,
		PROJECTS.map((project) => project.image),
	),
	...WORK_PAGES.map((page) =>
		entry(
			page.path,
			PROJECTS.filter(({ name }) => page.projects.includes(name)).map(
				(project) => project.image,
			),
		),
	),
	...BOARD_ROUTES.map((route) =>
		entry(
			route.path,
			route.path === "projects" ? PROJECTS.map((project) => project.image) : [],
		),
	),
].join("\n")}
</urlset>
`;
}
