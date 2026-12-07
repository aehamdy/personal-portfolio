import type { SerializedProject } from "@/features/projects/types/project.types";
import {
  fieldLabelClassName,
  inputClassName,
  sectionClassName,
  sectionDescriptionClassName,
  sectionTitleClassName,
} from "./project-form.styles";

type ProjectPublishingFieldsProps = {
  initialData?: SerializedProject;
};

export default function ProjectPublishingFields({
  initialData,
}: ProjectPublishingFieldsProps) {
  return (
    <section className={sectionClassName}>
      <div className="mb-6">
        <h2 className={sectionTitleClassName}>Publishing and organization</h2>
        <p className={sectionDescriptionClassName}>
          Control the project&apos;s visibility and position in your portfolio.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={fieldLabelClassName}>
          Display order
          <input
            name="order"
            type="number"
            min={0}
            step={1}
            defaultValue={initialData?.order ?? 0}
            required
            className={inputClassName}
          />
          <span className="mt-1 block font-normal text-muted">
            Projects with lower numbers appear first.
          </span>
        </label>

        <label className={fieldLabelClassName}>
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

      {initialData?.publishedAt && (
        <p className="mt-5 border-t border-border pt-4 text-xs text-muted">
          Published on{" "}
          {new Date(initialData.publishedAt).toLocaleDateString(undefined, {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          . The original publication date is preserved when editing.
        </p>
      )}
    </section>
  );
}
