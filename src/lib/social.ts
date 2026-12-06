export function normalizeUsername(value: string): string {
  return String(value || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
}

export function isValidUsername(value: string): boolean {
  return /^[a-z0-9_](?:[a-z0-9_-]{1,22}[a-z0-9_])$/.test(value);
}

export function validatePostText(value: string): string {
  const text = String(value || '').trim();
  if (!text) throw new Error('Write something before posting.');
  if (text.length > 5000) throw new Error('Posts must be 5000 characters or fewer.');
  return text;
}
