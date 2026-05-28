const formatter = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatZAR(amount: number) {
  return formatter.format(amount);
}

export function formatZARCompact(amount: number) {
  return compactFormatter.format(amount);
}
