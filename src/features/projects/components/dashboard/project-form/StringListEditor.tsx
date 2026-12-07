"use client";

import {
  fieldLabelClassName,
  inputClassName,
  sectionDescriptionClassName,
} from "./project-form.styles";

type StringListEditorProps = {
  label: string;
  description: string;
  values: string[];
  setValues: (values: string[]) => void;
  placeholder: string;
  addLabel: string;
};

export default function StringListEditor({
  label,
  description,
  values,
  setValues,
  placeholder,
  addLabel,
}: StringListEditorProps) {
  function updateItem(index: number, value: string) {
    setValues(
      values.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
  }

  function removeItem(index: number) {
    setValues(values.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <div>
      <div className="mb-4">
        <h3 className={fieldLabelClassName}>{label}</h3>
        <p className={sectionDescriptionClassName}>{description}</p>
      </div>

      <div className="space-y-3">
        {values.map((value, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              value={value}
              onChange={(event) => updateItem(index, event.target.value)}
              placeholder={placeholder}
              maxLength={1000}
              className={inputClassName}
              aria-label={`${label} ${index + 1}`}
            />

            <button
              type="button"
              onClick={() => removeItem(index)}
              className="grid size-11 shrink-0 place-items-center rounded-xl border border-border text-muted transition hover:border-red-500/40 hover:text-red-500"
              aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setValues([...values, ""])}
        className="mt-3 text-xs font-medium text-accent transition hover:opacity-75"
      >
        + {addLabel}
      </button>
    </div>
  );
}
