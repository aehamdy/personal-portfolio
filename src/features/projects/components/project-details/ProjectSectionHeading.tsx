import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ProjectSectionHeadingProps = {
  variant?: "default" | "compact";
  supportText?: string;
  heading: ReactNode;
  className?: string;
  supportClassName?: string;
  headingClassName?: string;
};

const variants = {
  default: {
    support: "text-sm",
    heading: "text-6xl sm:text-8xl",
  },
  compact: {
    support: "text-xs",
    heading: "text-4xl sm:text-5xl",
  },
};

function ProjectSectionHeading({
  variant = "default",
  supportText,
  heading,
  className,
  supportClassName,
  headingClassName,
}: ProjectSectionHeadingProps) {
  const HeadingTag = variant === "default" ? "h2" : "h4";

  const styles = variants[variant];

  return (
    <div className={cn("flex flex-col mb-5", className)}>
      {supportText && (
        <p
          className={cn(
            "mb-2 font-semibold uppercase tracking-[0.2em]",
            styles.support,
            supportClassName,
          )}
        >
          {supportText}
        </p>
      )}

      <HeadingTag
        className={cn(
          "font-display font-semibold uppercase leading-[1.05] tracking-wide",
          styles.heading,
          headingClassName,
        )}
      >
        {heading}
      </HeadingTag>
    </div>
  );
}

export default ProjectSectionHeading;
