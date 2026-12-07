import type { SerializedProject } from "@/features/projects/types/project.types";
import {
  fieldLabelClassName,
  inputClassName,
  sectionClassName,
  sectionDescriptionClassName,
  sectionTitleClassName,
  textareaClassName,
} from "./project-form.styles";

type ProjectBasicFieldsProps = {
  initialData?: SerializedProject;
};

export default function ProjectBasicFields({
  initialData,
}: ProjectBasicFieldsProps) {
  return (
    <section className={sectionClassName}>
      <div className="mb-6">
        <h2 className={sectionTitleClassName}>Basic information</h2>
        <p className={sectionDescriptionClassName}>
          The project&apos;s identity and public-facing content.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={fieldLabelClassName}>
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

        <label className={`${fieldLabelClassName} sm:col-span-2`}>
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

        <label className={`${fieldLabelClassName} sm:col-span-2`}>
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

        <label className={fieldLabelClassName}>
          Project type
          <input
            name="type"
            required
            defaultValue={initialData?.type ?? ""}
            placeholder="Full-Stack Productivity Application"
            className={inputClassName}
          />
        </label>

        <label className={fieldLabelClassName}>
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

        <label className={fieldLabelClassName}>
          Duration
          <input
            name="duration"
            maxLength={100}
            defaultValue={initialData?.duration ?? ""}
            placeholder="2 weeks"
            className={inputClassName}
          />
        </label>
      </div>
    </section>
  );
}
