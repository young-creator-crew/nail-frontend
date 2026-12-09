import React from "react"
import { AppointmentPage } from "../pages/appointment/ui/AppointmentPage"
import { AdminAgenda } from "../pages/admin-agenda/AdminAgenda"
import { AdminDashboard } from "../pages/admin-dashboard/AdminDashboard"
import { AgendaPage } from "../pages/agenda/AgendaPage"
import { FinancePage } from "../pages/finance/FinancePage"
import { Cadastro } from "../pages/cadastro/Cadastro"
import { AddService } from "../pages/my-services/AddService"
import { EditService } from "../pages/my-services/EditService"
import { MyServices } from "../pages/my-services/MyServices"
import { ClientProfile } from "../pages/Perfil/ClientProfile"
import { Home } from "../pages/home/Home"
import { Login } from "../pages/login/Login"
import { ServiceDetailsPage } from "../pages/service-details/ui/ServiceDetailsPage"
import { ServicesPage } from "../pages/services/ui/ServicesPage"

function AdminServicesPage() {
  return <ServicesPage isAdmin />
}

function AdminPerfilPage() {
  return <ClientProfile isAdmin />
}

export function getRoute(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/"

  if (path === "/") {
    return { Page: Home, role: "visitor", shell: "standalone" }
  }
  if (path === "/servicos") return { Page: ServicesPage, role: "visitor", shell: "marketing" }
  if (path === "/agendamento") return { Page: AppointmentPage, role: "client", shell: "marketing" }
  if (path === "/agenda") return { Page: AgendaPage, role: "client", shell: "marketing" }
  if (path === "/cadastro") {
    return { Page: Cadastro, role: "visitor", shell: "standalone" }
  }
  if (path === "/entrar") {
    return { Page: Login, role: "visitor", shell: "standalone" }
  }
  if (path === "/perfil") {
    return { Page: ClientProfile, role: "client", shell: "standalone" }
  }
  if (path === "/admin") return { Page: AdminAgenda, role: "admin", shell: "marketing" }
  if (path === "/admin/dashboard") return { Page: AdminDashboard, role: "admin", shell: "marketing" }
  if (path === "/admin/financeiro") return { Page: FinancePage, role: "admin", shell: "marketing" }
  if (path === "/admin/agenda") return { Page: AdminAgenda, role: "admin", shell: "marketing" }
  if (path === "/admin/servicos") {
    return { Page: AdminServicesPage, role: "admin", shell: "marketing" }
  }
  if (path === "/admin/perfil") {
    return { Page: AdminPerfilPage, role: "admin", shell: "standalone" }
  }
  if (path === "/admin/meus-servicos") return { Page: MyServices, role: "admin", shell: "marketing" }
  if (path === "/admin/meus-servicos/adicionar") {
    return { Page: AddService, role: "admin", shell: "marketing" }
  }
  if (path === "/admin/meus-servicos/editar") {
    return { Page: EditService, role: "admin", shell: "marketing" }
  }

  if (path.startsWith("/servicos/")) {
    const serviceId = path.slice("/servicos/".length)
    return {
      Page: () => (
        <ServiceDetailsPage
          serviceId={serviceId}
        />
      ),
      role: "visitor",
      shell: "marketing",
    }
  }

  if (path.startsWith("/admin/servicos/")) {
    const serviceId = path.slice("/admin/servicos/".length)
    return {
      Page: () => (
        <ServiceDetailsPage
          isAdmin
          serviceId={serviceId}
        />
      ),
      role: "admin",
      shell: "marketing",
    }
  }

  return { Page: Home, role: "visitor", shell: "standalone" }
}
