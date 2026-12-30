/** Reads what people type into number fields. Anything unclear is null, so that a form can ask instead of guess. */

/** Money and quantities, with or without separators: "1.500.000 đ", "50,000", "1500000". */
export function parseWholeNumber(input: string): number | null {
  const text = input.trim().replace(/\s*(đ|₫|vnd|vnđ)$/i, "")
  return /^(\d+|\d{1,3}([., ]\d{3})+)$/.test(text) ? Number(text.replace(/[., ]/g, "")) : null
}

/** Weights and temperatures, with a comma or a point: "4,5", "38.2". */
export function parseDecimal(input: string): number | null {
  const text = input.trim().replace(",", ".")
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null
}
