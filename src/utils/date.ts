import { format, formatDistanceToNow, isToday, isYesterday, startOfWeek, endOfWeek, parseISO } from 'date-fns';

export function formatDate(dateString: string, pattern = 'MMM dd, yyyy'): string {
  try {
    return format(parseISO(dateString), pattern);
  } catch {
    return dateString;
  }
}

export function formatRelative(dateString: string): string {
  try {
    const date = parseISO(dateString);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return dateString;
  }
}

export function formatShortDate(dateString: string): string {
  return formatDate(dateString, 'MMM dd');
}

export function getWeekRange(): { start: string; end: string } {
  const now = new Date();
  const start = startOfWeek(now, { weekStartsOn: 1 });
  const end = endOfWeek(now, { weekStartsOn: 1 });
  return {
    start: format(start, 'MMM dd'),
    end: format(end, 'MMM dd, yyyy'),
  };
}

export function formatDayDate(dateString: string): string {
  return formatDate(dateString, 'EEE, MMM dd');
}

export function isDateToday(dateString: string): boolean {
  try {
    return isToday(parseISO(dateString));
  } catch {
    return false;
  }
}

export function formatTime(dateString: string): string {
  return formatDate(dateString, 'hh:mm a');
}
