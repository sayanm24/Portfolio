/**
 * EXPERIENCE & ACHIEVEMENTS
 * Only add hackathons (e.g. SIH), internships or open-source work with the
 * real event name, date and result. Placeholders render with a "To fill" tag.
 */

export type TimelineKind = "education" | "project" | "hackathon" | "open-source" | "activity" | "leadership" | "internship";

export interface TimelineItem {
  kind: TimelineKind;
  title: string;
  org?: string;
  period?: string;
  description: string;
  tags?: string[];
  placeholder?: boolean;
}

export const timelineLabels: Record<TimelineKind, string> = {
  education: "Education",
  project: "Project",
  hackathon: "Hackathon",
  "open-source": "Open Source",
  activity: "Technical Activity",
  leadership: "Leadership & Collaboration",
  internship: "Internship",
};

/** Journey timeline (Experience section). Newest first. */
export const timeline: TimelineItem[] = [
  {
    kind: "internship",
    title: "Looking for my first internship",
    period: "Now",
    description:
      "Open to software engineering, front-end and UI/UX internships where I can learn from strong teams and ship real work.",
    tags: ["Software Engineering", "Frontend", "UI/UX"],
  },
  {
    kind: "activity",
    title: "MATLAB course",
    period: "In progress",
    description: "Currently working through a MATLAB course.",
    tags: ["MATLAB"],
  },
  {
    kind: "project",
    title: "EUTOPIA — Weather app",
    period: "Almost ready for public release",
    description: "A weather app designed and built solo with React, JavaScript, Firebase and REST APIs.",
    tags: ["React", "Firebase", "REST APIs"],
  },
  {
    kind: "project",
    title: "HEALIX — Digital healthcare companion",
    period: "Early development",
    description:
      "A solo build in its early stages: a healthcare companion planned around report simplification, multilingual support and an interactive assistant, using React, Node.js and MongoDB.",
    tags: ["React", "Node.js", "MongoDB"],
  },
  {
    kind: "project",
    title: "The 1% Challenge — Roblox game",
    period: "In development",
    description: "A solo-built Roblox game: progression systems, world design, NPC interactions and gameplay scripting in Luau.",
    tags: ["Roblox Studio", "Luau"],
  },
  {
    kind: "hackathon",
    title: "Hackathons, including Smart India Hackathon",
    org: "Smart India Hackathon (SIH) and others",
    description: "Took part in several hackathons, including Smart India Hackathon.",
    tags: ["SIH"],
  },
  {
    kind: "education",
    title: "B.Tech, CSE (AI & ML)",
    org: "Narula Institute of Technology, Kolkata",
    period: "2025 – 2029",
    description: "Computer Science & Engineering with a specialisation in AI and Machine Learning. Currently in 2nd year.",
  },
];

/** Resume section — experience column. */
export const resumeExperience: TimelineItem[] = [
  {
    kind: "internship",
    title: "Internships",
    period: "—",
    description: "No internships yet, and actively looking.",
  },
  {
    kind: "project",
    title: "Independent projects",
    period: "Ongoing",
    description:
      "Built solo, end to end: EUTOPIA (weather app, almost ready for release), HEALIX (healthcare companion, early development) and The 1% Challenge (Roblox game).",
    tags: ["Web Development", "Game Dev"],
  },
  {
    kind: "hackathon",
    title: "Hackathons",
    period: "Participant",
    description: "Took part in several hackathons, including Smart India Hackathon (SIH).",
  },
  {
    kind: "activity",
    title: "Courses",
    period: "In progress",
    description: "MATLAB course.",
  },
];

/** Collaboration & Contributions (shown instead of testimonials). */
export const collaboration: { title: string; description: string; placeholder?: boolean }[] = [
  {
    title: "Solo builds",
    description: "EUTOPIA, HEALIX and The 1% Challenge were each designed and built by me alone, end to end.",
  },
  {
    title: "Hackathons",
    description: "Took part in several hackathons, including Smart India Hackathon (SIH).",
  },
  {
    title: "Open source",
    description: "Not yet, but it's next on my list. Contributions will be linked here as they land.",
  },
];

/**
 * Testimonials — leave empty unless you have genuine, attributable feedback.
 * When this has entries, add a Testimonials section to app/page.tsx.
 */
export const testimonials: { quote: string; name: string; role: string }[] = [];
