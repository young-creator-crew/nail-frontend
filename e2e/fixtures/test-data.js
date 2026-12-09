export const BASE_CLIENT = {
  email: process.env.E2E_CLIENT_EMAIL || "gleisonfreitas11@gmail.com",
  password: process.env.E2E_CLIENT_PASSWORD || "Z-V5ui.wVNCXg@c",
}

export const BASE_ADMIN = {
  email: process.env.E2E_ADMIN_EMAIL || "admin@example.com",
  password: process.env.E2E_ADMIN_PASSWORD || "231504Ng!",
}

// Massa de dados complementar de insert-ycc.sql
export const SEED_SERVICES = {
  fibra: {
    name: "Alongamento em Fibra de Vidro",
    priceFormatted: "R$ 190,00",
  },
  banhoDeGel: {
    name: "Banho de Gel Natural",
    priceFormatted: "R$ 120,00",
  },
  esmaltacaoEmGel: {
    name: "Esmaltação em Gel",
    priceFormatted: "R$ 85,00",
  },
}

export function buildUniqueClient() {
  const stamp = Date.now()
  const lastFour = String(stamp).slice(-4)
  return {
    name: `Cliente E2E ${lastFour}`,
    email: `cliente.e2e.${stamp}@teste.com`,
    phone: `+55 (11) 99123-${lastFour}`,
    password: "Cliente123!",
  }
}

export function buildUniqueService() {
  const stamp = Date.now()
  const shortId = String(stamp).slice(-4)
  return {
    name: `Blindagem Premium E2E ${shortId}`,
    description: "Reforço estrutural em gel com acabamento natural e brilho duradouro.",
    priceDigits: "16500",
    priceFormatted: "R$ 165,00",
    durationMinutes: "90",
  }
}
