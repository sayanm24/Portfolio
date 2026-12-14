/**
 * PROJECTS — add a new project by appending an object to `projects`.
 *
 * IMPORTANT: the case-study text below is a DRAFT written from the project
 * briefs. Keep `caseStudyReviewed: false` until you have checked every line
 * against what you actually built — the site shows a small "Draft write-up"
 * label while it is false. Never add user counts, downloads or metrics you
 * can't back up.
 */

export type ProjectCategory = "web" | "fullstack" | "ai" | "uiux" | "game";

export const projectCategories: { id: "all" | ProjectCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "web", label: "Web Development" },
  { id: "fullstack", label: "Full Stack" },
  { id: "ai", label: "AI & ML" },
  { id: "uiux", label: "UI/UX" },
  { id: "game", label: "Game Development" },
];

export type ProjectStatus = "Completed" | "Almost Ready" | "In Development" | "Early Development" | "Prototype" | "Concept";

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  categories: ProjectCategory[];
  stack: string[];
  status: ProjectStatus;
  /** Leave undefined when there is no public link yet — the UI shows a disabled state instead of a broken link. */
  links: { github?: string; live?: string };
  /** "art" uses the built-in illustrated preview; switch to an image once you have real screenshots. */
  thumbnail: { kind: "art"; art: "eutopia" | "healix" | "one-percent" } | { kind: "image"; src: string; alt: string };
  accent: string;
  caseStudyReviewed: boolean;
  caseStudy: {
    overview: string;
    problem: string;
    solution: string;
    architecture: { summary: string; layers: { name: string; detail: string }[] };
    implementation: string[];
    contribution: string[];
    challenges: { challenge: string; solution: string }[];
    /** Put files in /public/images/projects/<slug>/ and list them here. */
    screenshots: { src: string; alt: string; width: number; height: number }[];
    future: string[];
  };
}

export const projects: Project[] = [
  {
    slug: "eutopia",
    title: "EUTOPIA",
    tagline: "A weather app",
    description:
      "A weather app built with React and JavaScript, pulling live weather data from REST APIs, with Firebase behind it. Almost ready for public release.",
    categories: ["web"],
    stack: ["React", "JavaScript", "Firebase", "REST APIs"],
    status: "Almost Ready",
    links: {}, // TODO: { github: "https://github.com/…", live: "https://…" }
    thumbnail: { kind: "art", art: "eutopia" },
    accent: "#d0743c",
    caseStudyReviewed: false,
    caseStudy: {
      // TODO(Sayan): this write-up is deliberately short. Add the features, the weather API you
      // use, what Firebase does in the app, real challenges and future plans.
      overview:
        "EUTOPIA is a weather app I designed and built on my own. It's in the final stretch before a public release.",
      problem: "Checking the weather should take seconds: the conditions and forecast you need, clearly presented.",
      solution:
        "A focused React app that fetches live weather data from REST APIs and presents it in a clean, readable interface, with Firebase services behind it.",
      architecture: {
        summary: "A React front end that requests weather data from external REST APIs, backed by Firebase services.",
        layers: [
          { name: "Interface", detail: "React and JavaScript UI for current conditions and forecasts" },
          { name: "Weather data", detail: "External REST APIs" },
          { name: "Backend services", detail: "Firebase" },
        ],
      },
      implementation: [
        "React components for the weather views.",
        "REST API requests for live weather data.",
        "Firebase integration.",
      ],
      contribution: ["Solo project: I came up with the idea and designed and built the whole app myself."],
      challenges: [],
      screenshots: [],
      future: [],
    },
  },
  {
    slug: "healix",
    title: "HEALIX",
    tagline: "A digital healthcare companion",
    description:
      "An early-stage healthcare companion designed to turn complex medical reports into plain language, support multiple languages and offer an interactive assistant, with care taken over how health data is handled.",
    categories: ["web", "fullstack", "ai"],
    stack: ["React", "Node.js", "MongoDB", "REST APIs"],
    status: "Early Development",
    links: {}, // TODO
    thumbnail: { kind: "art", art: "healix" },
    accent: "#5fa79a",
    caseStudyReviewed: false,
    caseStudy: {
      overview:
        "HEALIX is a digital healthcare companion, currently in its early stages, that aims to help people understand their health information: simplifying medical reports, working in multiple languages and offering an interactive assistant for follow-up questions.",
      problem:
        "Medical reports are full of jargon and reference ranges that many patients can't interpret, and the language barrier makes this worse for people who aren't comfortable reading English.",
      solution:
        "A full-stack web app where users manage their health information, see simplified explanations of their reports in their preferred language and ask an assistant follow-up questions. Sensitive data is handled through a secured API.",
      architecture: {
        summary: "React client, a Node.js REST API and MongoDB for persistence. The language and simplification steps sit behind the API.",
        layers: [
          { name: "Client", detail: "React app with report view, multilingual UI and assistant chat" },
          { name: "API", detail: "Node.js REST endpoints for auth, reports and assistant requests" },
          { name: "Processing", detail: "Report simplification and translation pipeline" },
          { name: "Data", detail: "MongoDB collections for users and health records" },
        ],
      },
      // Early stage: these describe the plan, not finished work. Update as pieces get built.
      implementation: [
        "Planned: a Node.js REST API with separate auth, report and assistant routes.",
        "Planned: MongoDB schemas for users and uploaded report data.",
        "Planned: a multilingual interface with language switching across the app.",
        "Planned: an assistant UI with a conversational flow for report questions.",
        "Planned: authenticated routes and input validation around health data.",
      ],
      contribution: ["Solo project: I'm designing and building the whole app myself."],
      challenges: [
        {
          challenge: "Explaining medical values simply without losing accuracy.",
          solution: "Keep the original values visible beside each plain-language explanation so nothing is hidden.",
        },
        {
          challenge: "Handling sensitive health information responsibly.",
          solution: "Authenticated API access, validation on every request and storing only what features need.",
        },
      ],
      screenshots: [],
      future: ["More regional languages", "Medication and appointment reminders", "Clinician-reviewed explanation library"],
    },
  },
  {
    slug: "the-1-percent-challenge",
    title: "THE 1% CHALLENGE",
    tagline: "A Roblox game development project",
    description:
      "A challenge game built in Roblox Studio, with progression systems, world design, NPC interactions and gameplay scripted in Luau.",
    categories: ["game"],
    stack: ["Roblox Studio", "Luau"],
    status: "In Development",
    links: {}, // TODO: add the Roblox experience URL as `live`
    thumbnail: { kind: "art", art: "one-percent" },
    accent: "#8f6fd0",
    caseStudyReviewed: false,
    caseStudy: {
      overview:
        "The 1% Challenge is a Roblox experience built around the idea that only a tiny fraction of players make it to the end, combining challenging mechanics with a progression system that rewards persistence.",
      problem:
        "Making a challenge game that is hard but fair: players need to feel their progress, understand the world and stay motivated after failing.",
      solution:
        "Stage-based progression, readable world design that teaches through layout, NPCs that guide and react to the player, and server-authoritative scripting for game state.",
      architecture: {
        summary: "Roblox client–server model, with game state and progression on the server and feedback/UI on the client.",
        layers: [
          { name: "World", detail: "Stage layouts, obstacles and checkpoints built in Roblox Studio" },
          { name: "Client scripts", detail: "Local UI, camera and player feedback (LocalScripts)" },
          { name: "Server scripts", detail: "Progression, checkpoints and NPC logic (Scripts / ModuleScripts)" },
          { name: "Persistence", detail: "Player progress saved between sessions" },
        ],
      },
      implementation: [
        "Luau scripting for mechanics, checkpoints and progression.",
        "NPC interactions with dialogue and triggers.",
        "World design that introduces each new mechanic before testing it.",
        "Client–server separation using RemoteEvents.",
      ],
      contribution: ["Solo project: I designed the stages, built the world in Roblox Studio and scripted all the gameplay in Luau."],
      challenges: [
        {
          challenge: "Balancing difficulty so the game is hard but not frustrating.",
          solution: "Frequent checkpoints and gradual introduction of each mechanic.",
        },
        {
          challenge: "Keeping game state trustworthy.",
          solution: "Progression handled on the server, with the client only sending inputs.",
        },
      ],
      screenshots: [],
      future: ["New stages and mechanics", "Leaderboards", "Cosmetic rewards for completion"],
    },
  },
];

/**
 * PROJECT IDEAS — ideas you've sketched or planned but haven't started building yet.
 * Add one short name per idea, e.g. "Hostel mess-menu app". The "ideas" counter on the
 * site is computed as these + every project above (each of those started as an idea),
 * so the number is always backed by a real list.
 */
export const projectIdeas: string[] = [
  "Seasight",
  "Leanflow — a plugin for Claude, Codex and other agentic coding tools",
  "Humanoid AI",
];

/** Numbers shown in the animated counter strip. All derived from the data above. */
export const projectStats = (() => {
  const building = projects.filter((p) => p.status !== "Completed").length;
  const shipped = projects.length - building;
  const almostReady = projects.filter((p) => p.status === "Almost Ready").length;
  const stack = [...new Set(projects.flatMap((p) => p.stack))];
  const technologies = stack.length;
  return [
    {
      id: "ideas",
      value: projects.length + projectIdeas.length,
      label: "Project ideas I've thought up",
      note: "including the ones I'm building",
      placeholder: projectIdeas.length === 0,
    },
    {
      id: "building",
      value: building,
      label: "Projects I've started building",
      note: shipped
        ? `${shipped} shipped so far`
        : almostReady
          ? `${almostReady} almost ready to launch`
          : "all currently in development",
      placeholder: false,
    },
    {
      id: "tech",
      value: technologies,
      label: "Technologies across those builds",
      note: technologies > 1 ? `from ${stack[0]} to ${stack[technologies - 1]}` : "",
      placeholder: false,
    },
  ];
})();
