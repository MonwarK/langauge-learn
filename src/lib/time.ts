/** "just now", "12 min ago", "2 hours ago", "3 days ago" */
export function formatTimeAgo(isoDate: string): string {
  const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;

  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

/** "Today", "Yesterday", "3 days ago" */
export function formatDayLabel(isoDate: string): string {
  const day = new Date(isoDate);
  day.setHours(0, 0, 0, 0);
  const days = Math.round((startOfToday().getTime() - day.getTime()) / 86400000);

  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

/** Local midnight today. */
export function startOfToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

/** Local midnight on the most recent Monday. */
export function startOfWeek(): Date {
  const date = startOfToday();
  const daysSinceMonday = (date.getDay() + 6) % 7; // Sunday = 6
  date.setDate(date.getDate() - daysSinceMonday);
  return date;
}
