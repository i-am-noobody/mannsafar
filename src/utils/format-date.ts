export function formatDate(date: string | Date): string {
  const parsedDate =
    date instanceof Date
      ? date
      : new Date(date.includes("T") ? date : `${date}T00:00:00Z`);

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);
}
