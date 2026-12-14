import Image from "next/image";
import type { Project } from "@/data/projects";
import { ProjectArt } from "./ProjectArt";

export function ProjectMedia({ project, className = "", sizes }: { project: Project; className?: string; sizes: string }) {
  if (project.thumbnail.kind === "image") {
    return (
      <Image
        src={project.thumbnail.src}
        alt={project.thumbnail.alt}
        fill
        sizes={sizes}
        className={`object-cover ${className}`}
      />
    );
  }
  return <ProjectArt art={project.thumbnail.art} className={`h-full w-full ${className}`} />;
}
