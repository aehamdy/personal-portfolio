"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type ProjectFormProps = {
  submitLabel?: string;
};

type ApiError = {
  success?: boolean;
  message?: string;
  errors?: {
    fieldErrors?: Record<string, string[] | undefined>;
  };
};

const inputClassName =
  "mt-2 h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent";

const textareaClassName =
  "mt-2 min-h-32 w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent";

export default function ProjectForm({
  submitLabel = "Create project",
}: ProjectFormProps) {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const getValue = (name: string) => String(formData.get(name) ?? "").trim();

    const payload = {
      title: getValue("title"),
      slug: getValue("slug").toLowerCase(),
      summary: getValue("summary"),
      overview: getValue("overview"),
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
      const response = await fetch("/api/v1/admin/projects", {
        method: "POST",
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
          result.message || "Something went wrong while creating the project.",
        );
        return;
      }

      router.push("/dashboard/projects");
      router.refresh();
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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
              placeholder="My awesome project"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            URL slug
            <input
              name="slug"
              required
              maxLength={180}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              placeholder="my-awesome-project"
              className={inputClassName}
            />
            <span className="mt-1 block text-[11px] font-normal text-muted">
              Lowercase letters, numbers, and hyphens only.
            </span>
          </label>

          <label className="text-xs font-medium text-foreground sm:col-span-2">
            Summary
            <textarea
              name="summary"
              required
              maxLength={300}
              rows={2}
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
              placeholder="Describe the project, its purpose, and what you built..."
              className={textareaClassName}
            />
          </label>
        </div>
      </section>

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
              placeholder="Full-Stack Developer"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Duration
            <input
              name="duration"
              maxLength={100}
              placeholder="2 weeks"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Publication status
            <select
              name="status"
              defaultValue="draft"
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
              className="size-4 accent-accent"
            />
            Featured project
          </label>

          <label className="flex items-center gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              name="isCompleted"
              defaultChecked
              className="size-4 accent-accent"
            />
            Completed project
          </label>
        </div>
      </section>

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
              placeholder="https://example.com"
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Source code
            <input
              name="sourceCode"
              type="url"
              placeholder="https://github.com/..."
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Design
            <input
              name="design"
              type="url"
              placeholder="https://figma.com/..."
              className={inputClassName}
            />
          </label>

          <label className="text-xs font-medium text-foreground">
            Other link
            <input
              name="other"
              type="url"
              placeholder="https://example.com"
              className={inputClassName}
            />
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-base font-semibold">Color theme</h2>
          <p className="mt-1 text-xs text-muted">
            These colors are used by the public project details page.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ColorField name="accent" label="Accent" defaultValue="#3f52c8" />
          <ColorField
            name="background"
            label="Background"
            defaultValue="#111111"
          />
          <ColorField
            name="primaryForeground"
            label="Primary foreground"
            defaultValue="#ffffff"
          />
          <ColorField
            name="secondaryForeground"
            label="Secondary foreground"
            defaultValue="#b0b0b0"
          />
          <ColorField
            name="contrastForeground"
            label="Contrast foreground"
            defaultValue="#111111"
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
          onClick={() => router.push("/dashboard/projects")}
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
          {isSubmitting ? "Creating..." : submitLabel}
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
