import { useEffect, useState } from "react"
import { clearSessionUser, getSessionUser } from "../shared/auth/session"
import { ToastViewport } from "../shared/ui/toast/ToastViewport"
import { redirectWithToast } from "../shared/ui/toast/toast"
import { Footer } from "../widgets/Footer/Footer"
import { Navbar } from "../widgets/Navbar/Navbar"
import { MarketingFooter } from "../widgets/marketing-footer/MarketingFooter"
import { MarketingHeader } from "../widgets/marketing-header/MarketingHeader"
import { adminNavigationLinks, clientNavigationLinks, publicNavigationLinks } from "../widgets/marketing-header/navigation"
import { getRoute } from "./routes"
import "./styles/index.css"

function App() {
  const { Page, role, shell } = getRoute(window.location.pathname)
  const [sessionUser, setSessionUser] = useState(getSessionUser)

  useEffect(() => {
    const restoreSession = () => setSessionUser(getSessionUser())
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)

    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  const sessionRole = sessionUser?.userType === "ADMIN"
    ? "admin"
    : sessionUser
      ? "client"
      : "visitor"
  const isAuthRoute = window.location.pathname === "/entrar"
    || window.location.pathname === "/cadastro"
  const effectiveRole = isAuthRoute ? role : sessionUser ? sessionRole : role
  const usesGlobalShell = !shell
  const usesMarketingShell = shell === "marketing"
  const isAdmin = role === "admin" || effectiveRole === "admin"
  const accountHref = isAdmin ? "/admin/perfil" : sessionUser ? "/perfil" : "/entrar"
  const accountLabel = isAdmin ? "Minha conta" : sessionUser ? "Meu perfil" : "Entrar"
  const navigationLinks = isAdmin ? adminNavigationLinks : sessionUser ? clientNavigationLinks : publicNavigationLinks
  const footerNavigation = isAdmin
    ? [
        { title: "Gestão", links: adminNavigationLinks },
        { title: "Sua conta", links: [{ label: "Meu perfil", href: "/admin/perfil" }] },
      ]
    : [
        { title: "Explore", links: [
          { label: "Serviços", href: "/servicos" },
          ...(sessionUser ? [{ label: "Minha agenda", href: "/agenda" }] : []),
          { label: "Agendar horário", href: "/agendamento" },
        ] },
        { title: "Sua conta", links: [{ label: accountLabel, href: accountHref }] },
      ]
  const logout = () => {
    clearSessionUser()
    redirectWithToast("/entrar", "Você saiu da conta.")
  }

  return (
    <>
      <ToastViewport />
      {usesMarketingShell && (
        <MarketingHeader
          brandHref={isAdmin ? "/admin" : "/"}
          navigationLinks={navigationLinks}
          loginHref={accountHref}
          loginLabel={accountLabel}
          actionHref={isAdmin ? "/admin/meus-servicos/adicionar" : "/cadastro"}
          actionLabel={isAdmin ? "Novo serviço" : "Criar conta"}
          onLogout={sessionUser ? logout : undefined}
          showMobileAccount
        />
      )}
      {usesGlobalShell && (
        <Navbar role={effectiveRole} userName={sessionUser?.name ?? ""} />
      )}
      <Page />
      {usesGlobalShell && <Footer />}
      {usesMarketingShell && (
        <MarketingFooter
          brandHref={isAdmin ? "/admin" : "/"}
          navigationGroups={footerNavigation}
          notice="Seu momento, do seu jeito."
          compact={Boolean(sessionUser || isAdmin)}
        />
      )}
    </>
  )
}

export default App
