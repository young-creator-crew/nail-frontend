const E164_MAX_DIGITS = 15
const E164_PATTERN = /^\+[1-9][0-9]{7,14}$/

export const MASKED_PHONE_PATTERN = "\\+[1-9](?:[\\s()-]*[0-9]){7,14}"

export function normalizePhoneInput(value) {
  const digits = String(value ?? "").replace(/\D/g, "").slice(0, E164_MAX_DIGITS)
  return digits ? `+${digits}` : ""
}

export function formatPhoneMask(value) {
  const digits = String(value ?? "").replace(/\D/g, "").slice(0, E164_MAX_DIGITS)
  if (!digits) return ""

  if (digits.startsWith("55")) {
    if (digits.length <= 2) return `+${digits}`
    if (digits.length <= 4) return `+55 (${digits.slice(2)}`
    const ddd = digits.slice(2, 4)
    const local = digits.slice(4)
    if (local.length <= 4) return `+55 (${ddd}) ${local}`
    if (local.length <= 8) return `+55 (${ddd}) ${local.slice(0, 4)}-${local.slice(4)}`
    return `+55 (${ddd}) ${local.slice(0, 5)}-${local.slice(5)}`
  }

  if (digits.startsWith("1") && digits.length <= 11) {
    if (digits.length === 1) return "+1"
    if (digits.length <= 4) return `+1 (${digits.slice(1)}`
    const area = digits.slice(1, 4)
    const local = digits.slice(4)
    if (local.length <= 3) return `+1 (${area}) ${local}`
    return `+1 (${area}) ${local.slice(0, 3)}-${local.slice(3)}`
  }

  if (digits.length <= 3) return `+${digits}`
  const parts = [digits.slice(0, 3)]
  for (let index = 3; index < digits.length; index += 3) {
    parts.push(digits.slice(index, index + 3))
  }
  return `+${parts.join(" ")}`
}

export function isValidE164Phone(value) {
  return E164_PATTERN.test(normalizePhoneInput(value))
}
