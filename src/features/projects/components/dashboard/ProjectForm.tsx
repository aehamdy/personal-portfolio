"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { SerializedProject } from "@/features/projects/types/project.types";
import ROUTES from "@/config/routes";

type ProjectFormProps = {
  mode?: "create" | "edit";
  initialData?: SerializedProject;
  submitLabel?: string;
};

type ApiError = {
  success?: boolean;
  message?: string;
  errors?: {
    fieldErrors?: Record<string, string[] | undefined>;
  };
};

type GalleryImageDraft = {
  id: string;
  url: string;
  alt: string;
};

const inputClassName =
  "mt-2 h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent";

const textareaClassName =
  "mt-2 min-h-32 w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent";

export default function ProjectForm({
  mode = "create",
  initialData,
  submitLabel,
}: ProjectFormProps) {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialData?.thumbnail?.url ?? "",
  );
  const [thumbnailAlt, setThumbnailAlt] = useState(
    initialData?.thumbnail?.alt ?? "",
  );

  const [galleryImages, setGalleryImages] = useState<GalleryImageDraft[]>(
    () =>
      initialData?.gallery.map((image) => ({
        id: crypto.randomUUID(),
        url: image.url,
        alt: image.alt,
      })) ?? [],
  );

  function updateGalleryImage(id: string, field: "url" | "alt", value: string) {
    setGalleryImages((current) =>
      current.map((image) =>
        image.id === id ? { ...image, [field]: value } : image,
      ),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const getValue = (name: string) => String(formData.get(name) ?? "").trim();

    const payload = {
      title: getValue("title"),
      summary: getValue("summary"),
      overview: getValue("overview"),
      thumbnail: thumbnailUrl.trim()
        ? {
            url: thumbnailUrl.trim(),
            alt: thumbnailAlt.trim(),
          }
        : undefined,

      gallery: galleryImages
        .filter((image) => image.url.trim())
        .map((image) => ({
          url: image.url.trim(),
          alt: image.alt.trim(),
        })),
      type: getValue("type"),
      role: getValue("role"),
      duration: getValue("duration") || null,
      status: getValue("status"),
      isFeatured: formData.get("isFeatured") === "on",
      isCompleted: formData.get("isCompleted") === "on",
      links: {
        liveDemo: getValue("liveDemo") || null,
        sourceCode: getValue("sourceCode") || null,
        design: getValue("design") || null,
        other: getValue("other") || null,
      },
      colorTheme: {
        accent: getValue("accent"),
        background: getValue("background"),
        primaryForeground: getValue("primaryForeground"),
        secondaryForeground: getValue("secondaryForeground"),
        contrastForeground: getValue("contrastForeground"),
      },
    };

    try {
      const endpoint =
        mode === "edit"
          ? `/api/v1/admin/projects/${initialData?._id}`
          : "/api/v1/admin/projects";

      const response = await fetch(endpoint, {
        method: mode === "edit" ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as ApiError & {
        data?: { id: string; slug: string };
      };

      if (!response.ok) {
        setError(
          result.message ||
            `Something went wrong while ${mode === "edit" ? "updating" : "creating"} the project.`,
        );
        return;
      }

      router.push(ROUTES.dashboardProjects);
      router.refresh();
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-base font-semibold">Basic information</h2>
          <p className="mt-1 text-xs text-muted">
            The project&apos;s identity and public-facing content.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-xs font-medium text-foreground">
            Project title
            <input
              name="title"
              required
              maxLength={150}
              defaultValue={initialData?.title ?? ""}
              placeholder="My awesome project"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground sm:col-span-2">
            Summary
            <textarea
              name="summary"
              required
              maxLength={300}
              rows={2}
              defaultValue={initialData?.summary ?? ""}
              placeholder="A short introduction to the project..."
              className={textareaClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground sm:col-span-2">
            Overview
            <textarea
              name="overview"
              required
              maxLength={3000}
              rows={5}
              defaultValue={initialData?.overview ?? ""}
              placeholder="Describe the project, its purpose, and what you built..."
              className={textareaClassName}
            />
          </label>
        </div>
      </section>

      {/* Project Details */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-base font-semibold">Project details</h2>
          <p className="mt-1 text-xs text-muted">
            Define your contribution and the project&apos;s status.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-xs font-medium text-foreground">
            Project type
            <input
              name="type"
              required
              defaultValue={initialData?.type ?? ""}
              placeholder="Web Application"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Your role
            <input
              name="role"
              required
              maxLength={100}
              defaultValue={initialData?.role ?? ""}
              placeholder="Full-Stack Developer"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Duration
            <input
              name="duration"
              maxLength={100}
              defaultValue={initialData?.duration ?? ""}
              placeholder="2 weeks"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Publication status
            <select
              name="status"
              defaultValue={initialData?.status ?? "draft"}
              className={inputClassName}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>

        <div className="mt-6 flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              name="isFeatured"
              defaultChecked={initialData?.isFeatured ?? false}
              className="size-4 accent-accent"
            />
            Featured project
          </label>

          <label className="flex items-center gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              name="isCompleted"
              defaultChecked={initialData?.isCompleted ?? true}
              className="size-4 accent-accent"
            />
            Completed project
          </label>
        </div>
      </section>

      {/* Project Links */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-base font-semibold">Project links</h2>
          <p className="mt-1 text-xs text-muted">All links are optional.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-xs font-medium text-foreground">
            Live demo
            <input
              name="liveDemo"
              type="url"
              defaultValue={initialData?.links.liveDemo ?? ""}
              placeholder="https://example.com"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Source code
            <input
              name="sourceCode"
              type="url"
              defaultValue={initialData?.links.sourceCode ?? ""}
              placeholder="https://github.com/..."
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Design
            <input
              name="design"
              type="url"
              defaultValue={initialData?.links.design ?? ""}
              placeholder="https://figma.com/..."
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Other link
            <input
              name="other"
              type="url"
              defaultValue={initialData?.links.other ?? ""}
              placeholder="https://example.com"
              className={inputClassName}
            />
          </label>
        </div>
      </section>

      {/* Project Images */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-base font-semibold">Project images</h2>
          <p className="mt-1 text-xs text-muted">
            Add image URLs from Cloudinary or another image hosting provider.
          </p>
        </div>

        <div className="space-y-8">
          {/* Thumbnail */}
          <div>
            <h3 className="text-sm font-medium text-foreground">Thumbnail</h3>
            <p className="mt-1 text-xs text-muted">
              The main image used in project cards and previews.
            </p>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <label className="text-xs font-medium text-foreground sm:col-span-2">
                Image URL
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(event) => setThumbnailUrl(event.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                  className={inputClassName}
                />
              </label>

              <label className="text-xs font-medium text-foreground sm:col-span-2">
                Alternative text
                <input
                  type="text"
                  value={thumbnailAlt}
                  onChange={(event) => setThumbnailAlt(event.target.value)}
                  required={Boolean(thumbnailUrl.trim())}
                  maxLength={300}
                  placeholder="Describe the project thumbnail"
                  className={inputClassName}
                />
              </label>
            </div>
          </div>

          <div className="border-t border-border" />

          {/* Gallery */}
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
                onClick={() =>
                  setGalleryImages((current) => [
                    ...current,
                    {
                      id: crypto.randomUUID(),
                      url: "",
                      alt: "",
                    },
                  ])
                }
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
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-medium text-foreground">
                        Image {index + 1}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setGalleryImages((current) =>
                            current.filter((item) => item.id !== image.id),
                          )
                        }
                        className="text-xs text-red-500 transition hover:text-red-400 cursor-pointer"
                      >
                        - Remove
                      </button>
                    </div>

                    <div className="grid gap-4">
                      <label className="text-xs font-medium text-foreground">
                        Image URL
                        <input
                          type="url"
                          value={image.url}
                          onChange={(event) =>
                            updateGalleryImage(
                              image.id,
                              "url",
                              event.target.value,
                            )
                          }
                          placeholder="https://res.cloudinary.com/..."
                          className={inputClassName}
                        />
                      </label>

                      <label className="text-xs font-medium text-foreground">
                        Alternative text
                        <input
                          type="text"
                          value={image.alt}
                          onChange={(event) =>
                            updateGalleryImage(
                              image.id,
                              "alt",
                              event.target.value,
                            )
                          }
                          required={Boolean(image.url.trim())}
                          maxLength={300}
                          placeholder="Describe this image"
                          className={inputClassName}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Color Theme */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-base font-semibold">Color theme</h2>
          <p className="mt-1 text-xs text-muted">
            These colors are used by the public project details page.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ColorField
            name="accent"
            label="Accent"
            defaultValue={initialData?.colorTheme.accent ?? "#3f52c8"}
          />
          <ColorField
            name="background"
            label="Background"
            defaultValue={initialData?.colorTheme.background ?? "#111111"}
          />
          <ColorField
            name="primaryForeground"
            label="Primary foreground"
            defaultValue={
              initialData?.colorTheme.primaryForeground ?? "#ffffff"
            }
          />
          <ColorField
            name="secondaryForeground"
            label="Secondary foreground"
            defaultValue={
              initialData?.colorTheme.secondaryForeground ?? "#b0b0b0"
            }
          />
          <ColorField
            name="contrastForeground"
            label="Contrast foreground"
            defaultValue={
              initialData?.colorTheme.contrastForeground ?? "#111111"
            }
          />
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push(ROUTES.dashboardProjects)}
          disabled={isSubmitting}
          className="h-11 rounded-xl border border-border px-5 text-sm font-medium text-muted transition hover:bg-surface-hover hover:text-foreground disabled:opacity-50 cursor-pointer"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 rounded-xl bg-foreground px-6 text-sm font-medium text-background transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting
            ? mode === "edit"
              ? "Saving..."
              : "Creating..."
            : (submitLabel ??
              (mode === "edit" ? "Save changes" : "Create project"))}
        </button>
      </div>
    </form>
  );
}

function ColorField({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <label className="text-xs font-medium text-foreground">
      {label}
      <div className="mt-2 flex h-11 items-center gap-3 rounded-xl border border-border bg-background px-3">
        <input
          type="color"
          name={name}
          defaultValue={defaultValue}
          aria-label={label}
          className="size-7 cursor-pointer rounded-md border-0 bg-transparent p-0"
        />
        <span className="text-xs text-muted">{defaultValue}</span>
      </div>
    </label>
  );
}
