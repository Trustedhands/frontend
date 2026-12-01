/** Keeps the last four characters: "1199780012345678" → "•••• •••• 5678". */
export function maskId(value: string): string {
  const v = value.replace(/\s/g, '');
  return v.length <= 4 ? '••••' : `•••• •••• ${v.slice(-4)}`;
}
