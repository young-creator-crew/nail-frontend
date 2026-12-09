const MAX_CURRENCY_DIGITS = 10

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export function formatCurrencyFromNumber(value) {
  if (value === "" || value === null || value === undefined) return ""
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || numeric < 0) return ""
  const cents = Math.min(Math.round(numeric * 100), 9999999999)
  return brlFormatter.format(cents / 100)
}

export function formatCurrencyMask(value, previousValue = "") {
  const rawDigits = String(value ?? "").replace(/\D/g, "")
  if (!rawDigits) return ""
  if (/^0+$/.test(rawDigits) && /^R\$\s*0,00$/.test(previousValue)) {
    return ""
  }

  const normalizedDigits = String(Number(rawDigits))
  if (normalizedDigits.length > MAX_CURRENCY_DIGITS) {
    return previousValue || formatCurrencyMask(normalizedDigits.slice(0, MAX_CURRENCY_DIGITS))
  }

  return brlFormatter.format(Number(normalizedDigits) / 100)
}

export function parseCurrencyMask(value) {
  const rawDigits = String(value ?? "").replace(/\D/g, "")
  if (!rawDigits) return null
  const normalizedDigits = String(Number(rawDigits))
  if (normalizedDigits.length > MAX_CURRENCY_DIGITS) return null
  return Number(normalizedDigits) / 100
}
