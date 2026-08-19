export function parsePositiveEgpAmount(value: string): number | null {
  const normalized = value
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit).toString())
    .replace(/[٬,]/g, "")
    .replace(/[٫،]/g, ".")
    .trim();
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) / 100 : null;
}

export function isRecordedOnDate(recordedAt: string | undefined, date: Date): boolean {
  return Boolean(recordedAt) && new Date(recordedAt!).toDateString() === date.toDateString();
}
