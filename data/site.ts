/**
 * SITE CONFIG — the single place for personal details.
 * Anything marked TODO is a placeholder: replace it before deploying.
 */

export const site = {
  name: "Sayan Mahata",
  firstName: "Sayan",
  lastName: "Mahata",
  initials: "SM",
  roles: ["Software Developer", "UI/UX Designer", "Creative Technologist"],
  headline: "Software Developer | UI/UX Designer",
  location: "Tollygunge, Kolkata, West Bengal",
  availability: "Open to internship opportunities",

  // Public URL of the deployed site (used for SEO / Open Graph). Set NEXT_PUBLIC_SITE_URL in production.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  email: "sayanm103526@gmail.com",

  socials: {
    github: "https://github.com/sayanm24",
    linkedin: "https://www.linkedin.com/in/sayanm24/",
    // Set to an empty string to hide Instagram everywhere.
    instagram: "https://www.instagram.com/sayanm.24/",
  },

  // TODO: drop your real PDF at public/resume/Sayan-Mahata-Resume.pdf (same file name).
  resumeUrl: "/resume/Sayan-Mahata-Resume.pdf",

  portrait: {
    // Transparent PNG cut-out. Replace with a higher-resolution version for sharper results.
    src: "/images/sayan-portrait.png",
    width: 570,
    height: 727,
    alt: "Portrait of Sayan Mahata wearing dark sunglasses, earphones and a brown checked shirt",
  },

  hero: {
    categories: ["UI / UX", "Web Development", "Software Engineering", "Creative Technology"],
    statement: "I build digital experiences that combine technology, creativity and problem-solving.",
    quote: "Building ideas. Engineering experiences. Creating beyond boundaries.",
    intro:
      "I'm a developer, designer and creative thinker who enjoys transforming ideas into meaningful digital products. I explore web technologies, AI, interactive experiences and creative development.",
  },

  tagline: "Creativity in design. Precision in engineering. Curiosity in everything.",
  description:
    "Portfolio of Sayan Mahata — B.Tech CSE (AI & ML) student at Narula Institute of Technology, Kolkata. Projects in web development, AI exploration and game development.",
} as const;

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "resume", label: "Resume" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "blogs", label: "Blogs" },
  { id: "contact", label: "Contact" },
] as const;

export type NavId = (typeof navItems)[number]["id"];
