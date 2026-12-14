/** ABOUT, WHAT I DO, INTERESTS & BLOGS */

export const about = {
  heading: "Hello, I'm Sayan.",
  paragraphs: [
    "I'm a technology enthusiast who enjoys building things at the intersection of software, design and creativity.",
    "I enjoy transforming ideas into functional products, exploring modern technologies, solving problems and experimenting with interactive digital experiences.",
  ],
  professionalInterests: ["Full-stack web development", "UI/UX & interaction design", "AI/ML applications", "Game development"],
  personalInterests: ["Drawing", "Gaming", "Photography"],
};

export const whatIDo: { title: string; description: string; icon: string }[] = [
  { title: "Software Development", description: "Solving problems with clean, structured code in C, JavaScript and Python, and learning Java.", icon: "code" },
  { title: "Full-Stack Web Development", description: "Building with HTML, CSS and JavaScript, and learning React, Node.js and MongoDB.", icon: "layers" },
  { title: "UI/UX Design", description: "Designing interfaces that are clear, usable and expressive.", icon: "pen" },
  { title: "Creative Development", description: "Motion, illustration and interaction that make products feel alive.", icon: "atom" },
  { title: "Game Development", description: "Building worlds and mechanics in Roblox Studio with Luau.", icon: "gamepad" },
  { title: "AI/ML Exploration", description: "Learning how to put AI to work in real products. Still exploring.", icon: "brain" },
];

export const interests: { title: string; detail: string; icon: string }[] = [
  { title: "Drawing", detail: "Sketchbooks and digital drawing", icon: "pen" },
  { title: "Gaming", detail: "Valorant: strategy, aim and teamwork", icon: "valorant" },
  { title: "Photography", detail: "Framing everyday moments", icon: "camera" },
];

/**
 * BLOGS — only real, published articles. While `published` is false a card
 * shows as a clearly-labelled planned topic with no fake date.
 */
export interface BlogPost {
  title: string;
  excerpt: string;
  category: string;
  published: boolean;
  date?: string; // ISO, e.g. "2026-01-15"
  readingTime?: string; // e.g. "6 min read"
  url?: string;
}

export const blogPosts: BlogPost[] = [
  {
    title: "Building EUTOPIA: notes from a weather app",
    excerpt: "What went into taking a weather app from idea to public release: the data, the interface and the mistakes.",
    category: "Project Journey",
    published: false,
  },
  {
    title: "Explaining medical reports in plain language",
    excerpt: "Lessons from HEALIX on simplifying complex information without losing accuracy.",
    category: "Technical Learning",
    published: false,
  },
  {
    title: "Designing difficulty in The 1% Challenge",
    excerpt: "Progression, checkpoints and fairness: what I learned about game feel in Roblox Studio.",
    category: "Development Experiment",
    published: false,
  },
];
