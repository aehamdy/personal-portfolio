"use client";

import type { Dispatch, SetStateAction } from "react";

import type {
  ProjectChallenge,
  ProjectFeature,
} from "@/features/projects/types/project.types";

import type { CollaboratorDraft } from "./project-form.types";

import {
  fieldLabelClassName,
  inputClassName,
  sectionClassName,
  sectionDescriptionClassName,
  sectionTitleClassName,
  textareaClassName,
} from "./project-form.styles";

import StringListEditor from "./StringListEditor";

type ProjectContentFieldsProps = {
  tags: string[];
  setTags: Dispatch<SetStateAction<string[]>>;

  technologies: string[];
  setTechnologies: Dispatch<SetStateAction<string[]>>;

  keyHighlights: string[];
  setKeyHighlights: Dispatch<SetStateAction<string[]>>;

  collaborators: CollaboratorDraft[];
  setCollaborators: Dispatch<SetStateAction<CollaboratorDraft[]>>;

  features: ProjectFeature[];
  setFeatures: Dispatch<SetStateAction<ProjectFeature[]>>;

  challenges: ProjectChallenge[];
  setChallenges: Dispatch<SetStateAction<ProjectChallenge[]>>;
};

export default function ProjectContentFields({
  tags,
  setTags,
  technologies,
  setTechnologies,
  keyHighlights,
  setKeyHighlights,
  collaborators,
  setCollaborators,
  features,
  setFeatures,
  challenges,
  setChallenges,
}: ProjectContentFieldsProps) {
  return (
    <section className={sectionClassName}>
      <div className="mb-7">
        <h2 className={sectionTitleClassName}>Project content</h2>
        <p className={sectionDescriptionClassName}>
          Add the technologies, highlights, features, challenges, and people
          involved in this project.
        </p>
      </div>

      <div className="space-y-8">
        <StringListEditor
          label="Tags"
          description="Short labels that categorize the project."
          values={tags}
          setValues={setTags}
          placeholder="e.g. E-commerce"
          addLabel="Add tag"
        />

        <StringListEditor
          label="Technologies"
          description="Frameworks, libraries, tools, and technologies used."
          values={technologies}
          setValues={setTechnologies}
          placeholder="e.g. Next.js"
          addLabel="Add technology"
        />

        <StringListEditor
          label="Key highlights"
          description="Important results, achievements, or project highlights."
          values={keyHighlights}
          setValues={setKeyHighlights}
          placeholder="Describe a project highlight..."
          addLabel="Add highlight"
        />

        <div>
          <div className="mb-4">
            <h3 className={fieldLabelClassName}>Features</h3>
            <p className={sectionDescriptionClassName}>
              Describe the main features and what each one does.
            </p>
          </div>

          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="rounded-xl border border-border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">
                    Feature {index + 1}
                  </span>

                  <RemoveButton
                    label={`Remove feature ${index + 1}`}
                    onClick={() =>
                      setFeatures((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  />
                </div>

                <label className={fieldLabelClassName}>
                  Title
                  <input
                    value={feature.title}
                    onChange={(event) =>
                      setFeatures((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, title: event.target.value }
                            : item,
                        ),
                      )
                    }
                    maxLength={150}
                    placeholder="e.g. Task management"
                    className={inputClassName}
                  />
                </label>

                <label className={`${fieldLabelClassName} mt-4 block`}>
                  Description
                  <textarea
                    value={feature.description}
                    onChange={(event) =>
                      setFeatures((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, description: event.target.value }
                            : item,
                        ),
                      )
                    }
                    maxLength={1000}
                    placeholder="Explain this feature..."
                    className={textareaClassName}
                  />
                </label>
              </div>
            ))}
          </div>

          <AddButton
            label="Add feature"
            onClick={() =>
              setFeatures((current) => [
                ...current,
                { title: "", description: "" },
              ])
            }
          />
        </div>

        <div>
          <div className="mb-4">
            <h3 className={fieldLabelClassName}>Challenges</h3>
            <p className={sectionDescriptionClassName}>
              Explain problems encountered during development and how they were
              solved.
            </p>
          </div>

          <div className="space-y-4">
            {challenges.map((challenge, index) => (
              <div key={index} className="rounded-xl border border-border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">
                    Challenge {index + 1}
                  </span>

                  <RemoveButton
                    label={`Remove challenge ${index + 1}`}
                    onClick={() =>
                      setChallenges((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  />
                </div>

                <label className={fieldLabelClassName}>
                  Problem
                  <textarea
                    value={challenge.problem}
                    onChange={(event) =>
                      setChallenges((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, problem: event.target.value }
                            : item,
                        ),
                      )
                    }
                    maxLength={2000}
                    placeholder="What was the problem?"
                    className={textareaClassName}
                  />
                </label>

                <label className={`${fieldLabelClassName} mt-4 block`}>
                  Solution
                  <textarea
                    value={challenge.solution}
                    onChange={(event) =>
                      setChallenges((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, solution: event.target.value }
                            : item,
                        ),
                      )
                    }
                    maxLength={2000}
                    placeholder="How did you solve it?"
                    className={textareaClassName}
                  />
                </label>
              </div>
            ))}
          </div>

          <AddButton
            label="Add challenge"
            onClick={() =>
              setChallenges((current) => [
                ...current,
                { problem: "", solution: "" },
              ])
            }
          />
        </div>

        <div>
          <div className="mb-4">
            <h3 className={fieldLabelClassName}>Collaborators</h3>
            <p className={sectionDescriptionClassName}>
              Add people who contributed to this project.
            </p>
          </div>

          <div className="space-y-4">
            {collaborators.map((collaborator, index) => (
              <div key={index} className="rounded-xl border border-border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">
                    Collaborator {index + 1}
                  </span>

                  <RemoveButton
                    label={`Remove collaborator ${index + 1}`}
                    onClick={() =>
                      setCollaborators((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={fieldLabelClassName}>
                    Name
                    <input
                      value={collaborator.name}
                      onChange={(event) =>
                        setCollaborators((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, name: event.target.value }
                              : item,
                          ),
                        )
                      }
                      maxLength={100}
                      placeholder="Collaborator name"
                      className={inputClassName}
                    />
                  </label>

                  <label className={fieldLabelClassName}>
                    Role
                    <input
                      value={collaborator.role}
                      onChange={(event) =>
                        setCollaborators((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, role: event.target.value }
                              : item,
                          ),
                        )
                      }
                      maxLength={100}
                      placeholder="e.g. UI Designer"
                      className={inputClassName}
                    />
                  </label>
                </div>

                <label className={`${fieldLabelClassName} mt-4 block`}>
                  URL
                  <input
                    type="url"
                    value={collaborator.url}
                    onChange={(event) =>
                      setCollaborators((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, url: event.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="https://example.com"
                    className={inputClassName}
                  />
                </label>
              </div>
            ))}
          </div>

          <AddButton
            label="Add collaborator"
            onClick={() =>
              setCollaborators((current) => [
                ...current,
                { name: "", role: "", url: "" },
              ])
            }
          />
        </div>
      </div>
    </section>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-3 text-xs font-medium text-accent transition hover:opacity-75"
    >
      + {label}
    </button>
  );
}

function RemoveButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="text-xs text-muted transition hover:text-red-500"
    >
      Remove
    </button>
  );
}
