import { ProjectImage } from "@/features/projects/types/project.types";
import Image from "next/image";
import { Dispatch, SetStateAction } from "react";

type ProjectDetailsImageLightboxProps = {
  gallery: ProjectImage[];
  setSelectedImage: Dispatch<SetStateAction<number | null>>;
  selectedImage: number | null;
};

function ProjectDetailsImageLightbox({
  gallery,
  setSelectedImage,
  selectedImage,
}: ProjectDetailsImageLightboxProps) {
  return (
    <>
      {selectedImage !== null && gallery[selectedImage] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project screenshot preview"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111016]/95 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-2xl text-white transition-colors hover:bg-white/10"
          >
            ×
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedImage(
                (selectedImage - 1 + gallery.length) % gallery.length,
              );
            }}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-xl text-white transition-colors hover:bg-white/10 sm:left-8"
          >
            ←
          </button>

          <div
            className="relative h-[75vh] w-full max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={gallery[selectedImage].url}
              alt={gallery[selectedImage].alt}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedImage((selectedImage + 1) % gallery.length);
            }}
            aria-label="Next image"
            className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-xl text-white transition-colors hover:bg-white/10 sm:right-8"
          >
            →
          </button>

          <div className="absolute bottom-5 left-0 right-0 text-center text-xs text-white/65">
            {String(selectedImage + 1).padStart(2, "0")} /{" "}
            {String(gallery.length).padStart(2, "0")}
            <span className="mx-3">·</span>
            {gallery[selectedImage].alt}
          </div>
        </div>
      )}
    </>
  );
}

export default ProjectDetailsImageLightbox;
