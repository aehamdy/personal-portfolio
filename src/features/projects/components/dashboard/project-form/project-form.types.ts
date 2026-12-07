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
