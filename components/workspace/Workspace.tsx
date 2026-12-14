import { SectionHeading } from "@/components/ui/SectionHeading";
import { SceneBackground } from "./SceneBackground";
import { SceneForeground } from "./SceneForeground";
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
            Code, sketches, coffee and a lot of iteration. This is where projects like EUTOPIA and HEALIX take shape,
            somewhere between a design file, a code editor and a drawing tablet.
          </p>
        </div>
        <div className="mt-12 sm:mt-16" data-reveal>
          <WorkspaceStage background={<SceneBackground />} foreground={<SceneForeground />} />
        </div>
      </div>
    </section>
  );
}
