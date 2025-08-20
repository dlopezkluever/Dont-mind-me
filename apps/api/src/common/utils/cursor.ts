export function encodeTimeCursor(d: Date | string | number): string {
  const iso = typeof d === 'string' ? new Date(d).toISOString() : new Date(d).toISOString();
  return Buffer.from(iso).toString('base64');
}

export function decodeTimeCursor(cursor?: string | null): Date | null {
  if (!cursor) return null;
  try {
    const s = Buffer.from(cursor, 'base64').toString();
    const dt = new Date(s);
    if (isNaN(dt.getTime())) return null;
    return dt;
  } catch {
    return null;
  }
}

