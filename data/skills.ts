/**
 * SKILLS — honest levels only. Edit `level` to match what you can demonstrate.
 * Levels: "Learning" | "Familiar" | "Comfortable" | "Experienced"
 * Levels confirmed by Sayan (2026-12-01).
 * `icon` keys map to components/ui/TechIcon.tsx.
 */

export type SkillLevel = "Learning" | "Familiar" | "Comfortable" | "Experienced";

export const skillLevels: { level: SkillLevel; description: string }[] = [
  { level: "Learning", description: "Actively studying, built small exercises" },
  { level: "Familiar", description: "Used in projects with documentation at hand" },
  { level: "Comfortable", description: "Build features independently" },
  { level: "Experienced", description: "Go-to tool, can guide others" },
];

export interface Skill {
  name: string;
  icon: string;
  level: SkillLevel;
}

export interface SkillGroup {
  id: string;
  title: string;
  summary: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Programming Languages",
    summary: "Fundamentals, problem-solving and application code.",
    skills: [
      { name: "C", icon: "c", level: "Comfortable" },
      { name: "JavaScript", icon: "javascript", level: "Comfortable" },
      { name: "Python", icon: "python", level: "Familiar" },
      { name: "Java", icon: "java", level: "Learning" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend Development",
    summary: "Interfaces that are responsive, accessible and expressive.",
    skills: [
      { name: "HTML", icon: "html", level: "Comfortable" },
      { name: "CSS", icon: "css", level: "Comfortable" },
      { name: "React.js", icon: "react", level: "Learning" },
      { name: "Next.js", icon: "next", level: "Learning" },
    ],
  },
  {
    id: "backend",
    title: "Backend Development",
    summary: "APIs and server logic behind the interface.",
    skills: [
      { name: "Node.js", icon: "node", level: "Learning" },
      { name: "REST APIs", icon: "api", level: "Familiar" },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    summary: "Modelling and storing application data.",
    skills: [
      { name: "MongoDB", icon: "mongodb", level: "Learning" },
      { name: "SQL", icon: "sql", level: "Learning" },
    ],
  },
  {
    id: "tools",
    title: "Development Tools",
    summary: "Everyday workflow and collaboration.",
    skills: [
      { name: "Git", icon: "git", level: "Learning" },
      { name: "GitHub", icon: "github", level: "Learning" },
    ],
  },
  {
    id: "design",
    title: "Design & Creative Tools",
    summary: "Where ideas get shape before they get code.",
    skills: [
      { name: "Blender", icon: "blender", level: "Learning" },
      { name: "Roblox Studio", icon: "roblox", level: "Familiar" },
    ],
  },
];

/** Spoken languages — edit freely. */
export const languages: { name: string; level: string }[] = [
  { name: "Bengali", level: "Native" },
  { name: "English", level: "Professional" },
  { name: "Hindi", level: "Conversational" },
];
