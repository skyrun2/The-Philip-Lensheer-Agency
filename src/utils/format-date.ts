export function formatEditorialDate(isoDateString: string): string {
  const parsedDate = new Date(isoDateString);

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}