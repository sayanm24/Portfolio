import { SectionHeading } from "@/components/ui/SectionHeading";
import { WorkspaceStage } from "./WorkspaceStage";

export function Workspace() {
  return (
    <section id="studio" aria-labelledby="studio-title" className="relative py-24 sm:py-32">
      <div className="container-x">
        <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_1fr]">
          <SectionHeading
            id="studio-title"
            index="00"
            label="Inside the studio"
            title="Where ideas become interfaces"
          />
          <p className="max-w-md text-base leading-relaxed text-muted lg:justify-self-end lg:pb-3" data-reveal>
            Late nights, rain on the window and a lot of iteration. This is where projects like EUTOPIA and HEALIX take shape,
            somewhere between a code editor and a live preview.
          </p>
        </div>
        <div className="mt-12 sm:mt-16" data-reveal>
          <WorkspaceStage />
        </div>
      </div>
    </section>
  );
}
