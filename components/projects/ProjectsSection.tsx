import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectGallery } from "./Projects";
import { ProjectStats } from "./ProjectStats";

export function ProjectsSection() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative border-t border-line py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="projects-title"
            index="03"
            label="Selected work"
            title="Projects"
            intro="Products I'm designing and building, from a weather app to healthcare tools to game worlds. Open any project for the full case study."
          />
        </div>
        <div className="mt-12">
          <ProjectStats />
        </div>
        <div className="mt-14">
          <ProjectGallery />
        </div>
      </div>
    </section>
  );
}
