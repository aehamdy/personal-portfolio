import type { SerializedProject } from "@/features/projects/types/project.types";
import {
  fieldLabelClassName,
  inputClassName,
  sectionClassName,
  sectionDescriptionClassName,
  sectionTitleClassName,
} from "./project-form.styles";

type ProjectLinksFieldsProps = {
  initialData?: SerializedProject;
};

export default function ProjectLinksFields({
  initialData,
}: ProjectLinksFieldsProps) {
  return (
    <section className={sectionClassName}>
      <div className="mb-6">
        <h2 className={sectionTitleClassName}>Project links</h2>
        <p className={sectionDescriptionClassName}>
          Add the public links associated with this project. All are optional.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={fieldLabelClassName}>
          Live demo
          <input
            name="liveDemo"
            type="url"
            defaultValue={initialData?.links.liveDemo ?? ""}
            placeholder="https://example.com"
            className={inputClassName}
          />
        </label>

        <label className={fieldLabelClassName}>
          Source code
          <input
            name="sourceCode"
            type="url"
            defaultValue={initialData?.links.sourceCode ?? ""}
            placeholder="https://github.com/..."
            className={inputClassName}
          />
        </label>

        <label className={fieldLabelClassName}>
          Design
          <input
            name="design"
            type="url"
            defaultValue={initialData?.links.design ?? ""}
            placeholder="https://figma.com/..."
            className={inputClassName}
          />
        </label>

        <label className={fieldLabelClassName}>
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
  );
}
