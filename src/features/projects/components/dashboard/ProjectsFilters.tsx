import Link from "next/link";

type ProjectsFiltersProps = {
  search: string;
  status: string;
};

const statusOptions = [
  { label: "All projects", value: "all" },
  { label: "Published", value: "published" },
  { label: "Drafts", value: "draft" },
];

export default function ProjectsFilters({
  search,
  status,
}: ProjectsFiltersProps) {
  return (
    <form
      action="/dashboard/projects"
      method="GET"
      className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 sm:w-80">
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search projects..."
            aria-label="Search projects"
            className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent"
          />
        </div>

        <button
          type="submit"
          className="h-11 rounded-xl bg-foreground px-5 text-sm font-medium text-background transition hover:opacity-85 cursor-pointer"
        >
          Search
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {statusOptions.map((option) => {
          const isActive = status === option.value;

          return (
            <Link
              key={option.value}
              href={{
                pathname: "/dashboard/projects",
                query: {
                  ...(search ? { search } : {}),
                  ...(option.value !== "all" ? { status: option.value } : {}),
                },
              }}
              aria-current={isActive ? "page" : undefined}
              className={[
                "rounded-xl px-4 py-2.5 text-xs font-medium transition",
                isActive
                  ? "bg-accent/10 text-accent"
                  : "border border-border text-muted hover:bg-surface-hover hover:text-foreground",
              ].join(" ")}
            >
              {option.label}
            </Link>
          );
        })}
      </div>
    </form>
  );
}
