export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function capitalizeWords(str: string): string {
  return str.split(/[\s_-]/).map(capitalize).join(' ');
}

export function formatScore(score: number): string {
  return `${Math.round(score * 100)}%`;
}

export function formatCount(count: number, singular: string, plural?: string): string {
  const pluralForm = plural ?? `${singular}s`;
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getColorHex(colorName: string): string {
  const colorMap: Record<string, string> = {
    white: '#FFFFFF', black: '#1A1A1A', gray: '#9E9E9E',
    navy: '#1A237E', blue: '#2196F3', red: '#F44336',
    green: '#4CAF50', olive: '#827717', brown: '#795548',
    beige: '#F5F5DC', yellow: '#FFC107', orange: '#FF9800',
    pink: '#E91E63', purple: '#9C27B0', burgundy: '#880E4F',
    cream: '#FFFDE7', teal: '#009688', camel: '#C19A6B',
    multi: '#FF4081',
  };
  return colorMap[colorName.toLowerCase()] ?? '#9E9E9E';
}

export function buildQueryString(params: Record<string, unknown>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (!entries.length) return '';
  return '?' + entries.map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');
}
