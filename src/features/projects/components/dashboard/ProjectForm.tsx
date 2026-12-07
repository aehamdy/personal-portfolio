"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import type { SerializedProject } from "@/features/projects/types/project.types";
import ROUTES from "@/config/routes";

import ProjectBasicFields from "./project-form/ProjectBasicFields";
import ProjectPublishingFields from "./project-form/ProjectPublishingFields";
import ProjectLinksFields from "./project-form/ProjectLinksFields";
import ProjectImagesFields from "./project-form/ProjectImagesFields";

import type {
  CollaboratorDraft,
  GalleryImageDraft,
  ProjectImageDraft,
} from "./project-form/project-form.types";

import {
  fieldLabelClassName,
  inputClassName,
  sectionClassName,
  sectionDescriptionClassName,
  sectionTitleClassName,
} from "./project-form/project-form.styles";
import ProjectContentFields from "./project-form/ProjectContentFields";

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

function createImageDraft(
  image:
    | {
        url: string;
        publicId?: string;
        alt: string;
        width?: number;
        height?: number;
      }
    | null
    | undefined,
): ProjectImageDraft {
  return {
    url: image?.url ?? "",
    publicId: image?.publicId ?? "",
    alt: image?.alt ?? "",
    width: image?.width?.toString() ?? "",
    height: image?.height?.toString() ?? "",
  };
}

function parseDimension(value: string): number | undefined {
  if (!value.trim()) {
    return undefined;
  }

  const number = Number(value);

  return Number.isInteger(number) && number > 0 ? number : undefined;
}

export default function ProjectForm({
  mode = "create",
  initialData,
  submitLabel,
}: ProjectFormProps) {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [thumbnailEnabled, setThumbnailEnabled] = useState(
    Boolean(initialData?.thumbnail),
  );

  const [thumbnail, setThumbnail] = useState<ProjectImageDraft>(() =>
    createImageDraft(initialData?.thumbnail),
  );

  const [galleryImages, setGalleryImages] = useState<GalleryImageDraft[]>(
    () =>
      initialData?.gallery.map((image, index) => ({
        ...createImageDraft(image),
        id: `existing-${index}`,
      })) ?? [],
  );

  const [tags, setTags] = useState<string[]>(() => initialData?.tags ?? []);

  const [technologies, setTechnologies] = useState<string[]>(
    () => initialData?.technologies ?? [],
  );

  const [keyHighlights, setKeyHighlights] = useState<string[]>(
    () => initialData?.keyHighlights ?? [],
  );

  const [features, setFeatures] = useState(() => initialData?.features ?? []);

  const [challenges, setChallenges] = useState(
    () => initialData?.challenges ?? [],
  );

  const [collaborators, setCollaborators] = useState<CollaboratorDraft[]>(
    () =>
      initialData?.collaborators.map((collaborator) => ({
        name: collaborator.name,
        role: collaborator.role,
        url: collaborator.url ?? "",
      })) ?? [],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const getValue = (name: string) => String(formData.get(name) ?? "").trim();

    const toImagePayload = (image: ProjectImageDraft) => ({
      url: image.url.trim(),
      alt: image.alt.trim(),
      ...(image.publicId.trim() ? { publicId: image.publicId.trim() } : {}),
      ...(parseDimension(image.width)
        ? { width: parseDimension(image.width) }
        : {}),
      ...(parseDimension(image.height)
        ? { height: parseDimension(image.height) }
        : {}),
    });

    const payload = {
      title: getValue("title"),
      summary: getValue("summary"),
      overview: getValue("overview"),

      type: getValue("type"),
      role: getValue("role"),
      duration: getValue("duration") || null,

      order: Number(getValue("order") || 0),
      status: getValue("status"),
      isFeatured: formData.get("isFeatured") === "on",
      isCompleted: formData.get("isCompleted") === "on",

      links: {
        liveDemo: getValue("liveDemo") || null,
        sourceCode: getValue("sourceCode") || null,
        design: getValue("design") || null,
        other: getValue("other") || null,
      },

      thumbnail: thumbnailEnabled ? toImagePayload(thumbnail) : null,

      gallery: galleryImages
        .filter((image) => image.url.trim())
        .map(toImagePayload),

      colorTheme: {
        accent: getValue("accent"),
        background: getValue("background"),
        primaryForeground: getValue("primaryForeground"),
        secondaryForeground: getValue("secondaryForeground"),
        contrastForeground: getValue("contrastForeground"),
      },

      tags: tags.map((tag) => tag.trim()).filter(Boolean),

      technologies: technologies
        .map((technology) => technology.trim())
        .filter(Boolean),

      keyHighlights: keyHighlights
        .map((highlight) => highlight.trim())
        .filter(Boolean),

      features: features
        .filter((feature) => feature.title.trim() || feature.description.trim())
        .map((feature) => ({
          title: feature.title.trim(),
          description: feature.description.trim(),
        })),

      challenges: challenges
        .filter(
          (challenge) => challenge.problem.trim() || challenge.solution.trim(),
        )
        .map((challenge) => ({
          problem: challenge.problem.trim(),
          solution: challenge.solution.trim(),
        })),

      collaborators: collaborators
        .filter(
          (collaborator) =>
            collaborator.name.trim() ||
            collaborator.role.trim() ||
            collaborator.url.trim(),
        )
        .map((collaborator) => ({
          name: collaborator.name.trim(),
          role: collaborator.role.trim(),
          url: collaborator.url.trim() || null,
        })),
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
        console.log("Project creation validation response:", result);
        const fieldErrors = Object.values(
          result.errors?.fieldErrors ?? {},
        ).flat();

        setError(
          fieldErrors.length > 0
            ? fieldErrors.join(" ")
            : result.message ||
                `Something went wrong while ${
                  mode === "edit" ? "updating" : "creating"
                } the project.`,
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
      <ProjectBasicFields initialData={initialData} />

      <ProjectPublishingFields initialData={initialData} />

      <ProjectLinksFields initialData={initialData} />

      <ProjectImagesFields
        initialData={initialData}
        thumbnail={thumbnail}
        setThumbnail={setThumbnail}
        thumbnailEnabled={thumbnailEnabled}
        setThumbnailEnabled={setThumbnailEnabled}
        galleryImages={galleryImages}
        setGalleryImages={setGalleryImages}
      />

      <ProjectContentFields
        tags={tags}
        setTags={setTags}
        technologies={technologies}
        setTechnologies={setTechnologies}
        keyHighlights={keyHighlights}
        setKeyHighlights={setKeyHighlights}
        features={features}
        setFeatures={setFeatures}
        challenges={challenges}
        setChallenges={setChallenges}
        collaborators={collaborators}
        setCollaborators={setCollaborators}
      />

      <section className={sectionClassName}>
        <div className="mb-6">
          <h2 className={sectionTitleClassName}>Color theme</h2>
          <p className={sectionDescriptionClassName}>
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
  const [value, setValue] = useState(defaultValue);

  return (
    <label className={fieldLabelClassName}>
      {label}

      <div className="mt-2 flex h-11 items-center gap-3 rounded-xl border border-border bg-background px-3">
        <input
          type="color"
          name={name}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label={label}
          className="size-7 cursor-pointer rounded-md border-0 bg-transparent p-0"
        />

        <span className="text-xs text-muted">{value.toUpperCase()}</span>
      </div>
    </label>
  );
}
