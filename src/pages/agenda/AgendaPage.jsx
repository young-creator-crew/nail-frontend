import { useEffect, useState } from "react"
import { resolveProfileUserId } from "../../features/profile/model/client-profile"
import { AppointmentSection } from "../../features/profile/ui/AppointmentSection"
import { getSessionUser } from "../../shared/auth/session"
import { ButtonAction } from "../../shared/ui/button-action/ButtonAction"
import { ButtonBack } from "../../shared/ui/button-back/ButtonBack"
import styles from "./AgendaPage.module.css"

export function AgendaPage({ isAdmin = false }) {
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const canAccessAgenda = Boolean(userId && (!isAdmin || session?.userType === "ADMIN"))

  useEffect(() => {
    const restoreSession = () => setSession(getSessionUser())
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)
    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <ButtonBack className={styles.backLink} href={isAdmin ? "/admin/perfil" : "/perfil"}>Voltar ao perfil</ButtonBack>
        <header>
          <p className={styles.eyebrow}>{isAdmin ? "ESPAÇO DA PROFISSIONAL" : "SEU ESPAÇO DE CUIDADO"}</p>
          <div className={styles.titleRow}>
            <h1>Minha agenda</h1>
            {isAdmin && canAccessAgenda && <ButtonAction className={styles.manageServices} href="/admin/meus-servicos">Gerenciar serviços</ButtonAction>}
          </div>
          <p className={styles.description}>{isAdmin
            ? "Acompanhe os próximos agendamentos e o histórico de atendimentos de todos os clientes."
            : "Acompanhe seus próximos agendamentos e o histórico de atendimentos concluídos e cancelados."}</p>
        </header>
        {!userId ? (
          <section className={styles.state} aria-label="Acesso à agenda">
            <h2>Entre para acessar sua agenda</h2>
            <p>Entre na sua conta para consultar seus agendamentos.</p>
            <ButtonAction href="/entrar">Entrar na minha conta</ButtonAction>
          </section>
        ) : !canAccessAgenda ? (
          <section className={styles.state} aria-label="Acesso restrito">
            <h2>Agenda exclusiva para administradores</h2>
            <p role="alert">Entre com uma conta administrativa para consultar os agendamentos dos clientes.</p>
            <ButtonAction href="/agenda">Ir para minha agenda</ButtonAction>
          </section>
        ) : (
          <AppointmentSection key={`${isAdmin}:${userId}`} userId={userId} isAdmin={isAdmin} includeHistory />
        )}
      </div>
    </main>
  )
}
