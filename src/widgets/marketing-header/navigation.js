export const adminNavigationLinks = [
  { label: "Dashboard", href: "/admin/dashboard" },
  { label: "Financeiro", href: "/admin/financeiro" },
  { label: "Catálogo", href: "/admin/servicos" },
  { label: "Minha agenda", href: "/admin/agenda" },
  { label: "Meus serviços", href: "/admin/meus-servicos" },
]

const servicesLink = { label: "Serviços", href: "/servicos" }

export const clientNavigationLinks = [
  servicesLink,
  { label: "Minha agenda", href: "/agenda" },
]

export const publicNavigationLinks = [
  servicesLink,
  { label: "Inspirações", href: "/#inspiration" },
  { label: "Como funciona", href: "/#how-it-works" },
  { label: "Dúvidas", href: "/#faq" },
]
