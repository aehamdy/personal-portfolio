import type {
  ProjectChallenge,
  ProjectCollaborator,
  ProjectFeature,
} from "@/features/projects/types/project.types";

export type ProjectImageDraft = {
  url: string;
  publicId: string;
  alt: string;
  width: string;
  height: string;
};

export type GalleryImageDraft = ProjectImageDraft & {
  id: string;
};

export type CollaboratorDraft = Omit<ProjectCollaborator, "url"> & {
  url: string;
};

export type FeatureDraft = ProjectFeature;
export type ChallengeDraft = ProjectChallenge;
