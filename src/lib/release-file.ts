export const PART_SIZE = 900 * 1024;
export const MAX_PARTS = 40;

export function parseReleaseHeader(head: string) {
  const m = /^FGREL (\d{1,4}(?:\.\d{1,4}){1,3}) (\d{1,9}) (\d{1,9})\n/.exec(head);
  if (!m) return null;
  const codeFrom = m[0].length;
  const jarFrom = codeFrom + Number(m[2]);
  return { version: m[1], codeFrom, jarFrom, size: jarFrom + Number(m[3]) };
}
