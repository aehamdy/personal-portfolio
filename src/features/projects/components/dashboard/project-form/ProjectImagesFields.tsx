"use client";

import { type Dispatch, type SetStateAction } from "react";

import type { SerializedProject } from "@/features/projects/types/project.types";
import type {
  GalleryImageDraft,
  ProjectImageDraft,
} from "./project-form.types";

import {
  fieldLabelClassName,
  inputClassName,
  sectionClassName,
  sectionDescriptionClassName,
  sectionTitleClassName,
} from "./project-form.styles";

type ProjectImagesFieldsProps = {
  initialData?: SerializedProject;
  thumbnail: ProjectImageDraft;
  setThumbnail: Dispatch<SetStateAction<ProjectImageDraft>>;
  thumbnailEnabled: boolean;
  setThumbnailEnabled: Dispatch<SetStateAction<boolean>>;
  galleryImages: GalleryImageDraft[];
  setGalleryImages: Dispatch<SetStateAction<GalleryImageDraft[]>>;
};

type ImageFieldProps = {
  image: ProjectImageDraft;
  onChange: (field: keyof ProjectImageDraft, value: string) => void;
  required?: boolean;
};

function ImageFields({ image, onChange, required = false }: ImageFieldProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={`${fieldLabelClassName} sm:col-span-2`}>
        Image URL
        <input
          type="url"
          value={image.url}
          onChange={(event) => onChange("url", event.target.value)}
          required={required}
          placeholder="https://res.cloudinary.com/..."
          className={inputClassName}
        />
      </label>

      <label className={`${fieldLabelClassName} sm:col-span-2`}>
        Alternative text
        <input
          type="text"
          value={image.alt}
          onChange={(event) => onChange("alt", event.target.value)}
          required={Boolean(image.url.trim())}
          maxLength={300}
          placeholder="Describe this image"
          className={inputClassName}
        />
      </label>

      <label className={fieldLabelClassName}>
        Cloudinary public ID
        <input
          type="text"
          value={image.publicId}
          onChange={(event) => onChange("publicId", event.target.value)}
          placeholder="personal-portfolio/projects/..."
          className={inputClassName}
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className={fieldLabelClassName}>
          Width
          <input
            type="number"
            min={1}
            step={1}
            value={image.width}
            onChange={(event) => onChange("width", event.target.value)}
            placeholder="1800"
            className={inputClassName}
          />
        </label>

        <label className={fieldLabelClassName}>
          Height
          <input
            type="number"
            min={1}
            step={1}
            value={image.height}
            onChange={(event) => onChange("height", event.target.value)}
            placeholder="1300"
            className={inputClassName}
          />
        </label>
      </div>
    </div>
  );
}

export default function ProjectImagesFields({
  initialData,
  thumbnail,
  setThumbnail,
  thumbnailEnabled,
  setThumbnailEnabled,
  galleryImages,
  setGalleryImages,
}: ProjectImagesFieldsProps) {
  function updateThumbnail(field: keyof ProjectImageDraft, value: string) {
    setThumbnail((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateGalleryImage(
    id: string,
    field: keyof ProjectImageDraft,
    value: string,
  ) {
    setGalleryImages((current) =>
      current.map((image) =>
        image.id === id ? { ...image, [field]: value } : image,
      ),
    );
  }

  function addGalleryImage() {
    setGalleryImages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        url: "",
        publicId: "",
        alt: "",
        width: "",
        height: "",
      },
    ]);
  }

  function removeGalleryImage(id: string) {
    setGalleryImages((current) => current.filter((image) => image.id !== id));
  }

  return (
    <section className={sectionClassName}>
      <div className="mb-6">
        <h2 className={sectionTitleClassName}>Project images</h2>
        <p className={sectionDescriptionClassName}>
          Manage the thumbnail and gallery images, including their Cloudinary
          metadata.
        </p>
      </div>

      <div className="space-y-8">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-foreground">Thumbnail</h3>
              <p className="mt-1 text-xs text-muted">
                The main image used in project cards and previews.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={thumbnailEnabled}
                onChange={(event) => setThumbnailEnabled(event.target.checked)}
                className="size-4 accent-accent"
              />
              Include thumbnail
            </label>
          </div>

          {thumbnailEnabled && (
            <div className="mt-4 rounded-xl border border-border bg-background p-4">
              <ImageFields
                image={thumbnail}
                onChange={updateThumbnail}
                required
              />
            </div>
          )}

          {!thumbnailEnabled && initialData?.thumbnail && (
            <p className="mt-3 text-xs text-muted">
              The existing thumbnail will be removed when you save.
            </p>
          )}
        </div>

        <div className="border-t border-border" />

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-foreground">
                Gallery images
              </h3>
              <p className="mt-1 text-xs text-muted">
                Add screenshots and other project visuals.
              </p>
            </div>

            <button
              type="button"
              onClick={addGalleryImage}
              className="h-9 rounded-lg border border-border px-3 text-xs font-medium text-foreground transition hover:bg-surface-hover cursor-pointer"
            >
              + Add image
            </button>
          </div>

          {galleryImages.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted">
              No gallery images added yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {galleryImages.map((image, index) => (
                <div
                  key={image.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-foreground">
                      Image {index + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeGalleryImage(image.id)}
                      className="text-xs text-red-500 transition hover:text-red-400 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <ImageFields
                    image={image}
                    onChange={(field, value) =>
                      updateGalleryImage(image.id, field, value)
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
