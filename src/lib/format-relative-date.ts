export function formatRelativeDate(
  value: string | Date,
  locale: string,
  now: Date,
) {
  const date = value instanceof Date ? value : new Date(value);
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const absoluteSeconds = Math.abs(seconds);
  const relativeTime = new Intl.RelativeTimeFormat(
    locale === "fa" ? "fa-IR" : "en",
    { numeric: "always" },
  );

  if (absoluteSeconds < 30) {
    return new Intl.RelativeTimeFormat(locale === "fa" ? "fa-IR" : "en", {
      numeric: "auto",
    }).format(0, "second");
  }

  if (absoluteSeconds < 60) {
    return relativeTime.format(seconds, "second");
  }

  if (absoluteSeconds < 60 * 60) {
    return relativeTime.format(Math.round(seconds / 60), "minute");
  }

  if (absoluteSeconds < 24 * 60 * 60) {
    return relativeTime.format(Math.round(seconds / (60 * 60)), "hour");
  }

  if (absoluteSeconds < 7 * 24 * 60 * 60) {
    return relativeTime.format(Math.round(seconds / (24 * 60 * 60)), "day");
  }

  if (absoluteSeconds < 30 * 24 * 60 * 60) {
    return relativeTime.format(Math.round(seconds / (7 * 24 * 60 * 60)), "week");
  }

  if (absoluteSeconds < 365 * 24 * 60 * 60) {
    return relativeTime.format(Math.round(seconds / (30 * 24 * 60 * 60)), "month");
  }

  return relativeTime.format(Math.round(seconds / (365 * 24 * 60 * 60)), "year");
}
