const E164_MAX_DIGITS = 15
const E164_PATTERN = /^\+[1-9][0-9]{1,14}$/

export function normalizePhoneInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, E164_MAX_DIGITS)
  return digits ? `+${digits}` : ""
}

export function isValidE164Phone(value) {
  return E164_PATTERN.test(value)
}
