export { cn } from "cn";

type FormattedDate = {
  day: string;
  month: string;
  year: string;
};

export function formatDate(
  date: Date | string | null | undefined,
): FormattedDate | null {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).formatToParts(parsedDate);

  return {
    day: parts.find((part) => part.type === "day")!.value,
    month: parts.find((part) => part.type === "month")!.value,
    year: parts.find((part) => part.type === "year")!.value,
  };
}
