"use client";

import {
  ProjectNavigationItem,
  SerializedProject,
} from "@/features/projects/types/project.types";
import { type CSSProperties } from "react";
import ProjectDetailsHero from "./ProjectDetailsHero";
import ProjectDetailsNavigation from "./ProjectDetailsNavigation";
import ProjectDetailsOverview from "./ProjectDetailsOverview";
import ProjectDetailsFeatures from "./ProjectDetailsFeatures";
import ProjectDetailsEngineering from "./ProjectDetailsEngineering";
import ProjectDetailsClosing from "./ProjectDetailsClosing";
// import ProjectDetailsImageLightbox from "./ProjectDetailsImageLightbox";
import HomeScrollScene from "@/components/animations/HomeScrollScene";
import ProjectDetailsGallery from "./ProjectDetailsGallery";

type ProjectDetailsProps = {
  project: SerializedProject;
  previousProject?: ProjectNavigationItem | null;
  nextProject?: ProjectNavigationItem | null;
};

export default function ProjectDetails({
  project,
  previousProject,
  nextProject,
}: ProjectDetailsProps) {
  // const [selectedImage, setSelectedImage] = useState<number | null>(null);
  // const gallery = project.gallery ?? [];

  const projectStyle = {
    "--project-accent": project.colorTheme.accent,
    "--project-background": project.colorTheme.background,
    "--project-foreground": project.colorTheme.primaryForeground,
    "--project-secondary": project.colorTheme.secondaryForeground,
    "--project-contrast": project.colorTheme.contrastForeground,
  } as CSSProperties;

  return (
    <main
      className="min-h-screen text-[#211f2b] bg-[#faf9f7] overflow-hidden"
      style={projectStyle}
    >
      <HomeScrollScene
        hero={<ProjectDetailsHero project={project} />}
        content={
          <section className="mx-auto text-accent-contrast rounded-t-main overflow-hidden">
            <ProjectDetailsOverview project={project} />
            <ProjectDetailsGallery
              images={project.gallery}
              title={project.title}
            />
            <ProjectDetailsFeatures project={project} />
            <ProjectDetailsEngineering project={project} />

            {/* <ProjectDetailsImageLightbox
              gallery={gallery}
              setSelectedImage={setSelectedImage}
              selectedImage={selectedImage}
            /> */}

            <ProjectDetailsClosing project={project} />
            <ProjectDetailsNavigation
              previousProject={previousProject}
              nextProject={nextProject}
            />
          </section>
        }
      />
    </main>
  );
}
