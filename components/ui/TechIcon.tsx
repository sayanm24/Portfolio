import type { IconType } from "react-icons";
import {
  SiC,
  SiCplusplus,
  SiJavascript,
  SiPython,
  SiHtml5,
  SiCss,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiFirebase,
  SiGit,
  SiGithub,
  SiFigma,
  SiBlender,
  SiRobloxstudio,
  SiValorant,
} from "react-icons/si";
import { FaJava } from "react-icons/fa6";
import { VscVscode } from "react-icons/vsc";
import { TbApi, TbSql } from "react-icons/tb";
import {
  Atom,
  Brain,
  Brush,
  Camera,
  Code,
  Cpu,
  Film,
  Gamepad,
  Layers,
  Music,
  PenNib,
  Sofa,
  Sparkle,
  type Icon,
} from "@/components/ui/icons";

const tech: Record<string, IconType> = {
  c: SiC,
  cpp: SiCplusplus,
  java: FaJava,
  javascript: SiJavascript,
  python: SiPython,
  html: SiHtml5,
  css: SiCss,
  react: SiReact,
  next: SiNextdotjs,
  node: SiNodedotjs,
  api: TbApi,
  mongodb: SiMongodb,
  firebase: SiFirebase,
  sql: TbSql,
  git: SiGit,
  github: SiGithub,
  vscode: VscVscode,
  figma: SiFigma,
  blender: SiBlender,
  roblox: SiRobloxstudio,
  valorant: SiValorant,
};

const general: Record<string, Icon> = {
  code: Code,
  layers: Layers,
  pen: PenNib,
  sparkles: Sparkle,
  atom: Atom,
  gamepad: Gamepad,
  brain: Brain,
  brush: Brush,
  film: Film,
  music: Music,
  sofa: Sofa,
  cpu: Cpu,
  camera: Camera,
};

export function TechIcon({ name, className }: { name: string; className?: string }) {
  const Brand = tech[name];
  if (Brand) return <Brand className={className} aria-hidden="true" />;
  const General = general[name] ?? Sparkle;
  return <General className={className} aria-hidden="true" />;
}
