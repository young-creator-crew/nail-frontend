import { useEffect, useState } from "react"
import { createService } from "../../../entities/service/api/serviceApi"
import { getSessionUser } from "../../../shared/auth/session"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { redirectWithToast } from "../../../shared/ui/toast/toast"
import { resolveProfileUserId } from "../../profile/model/client-profile"
import { ServiceForm } from "./ServiceForm"
import styles from "./ServiceForm.module.css"

export function AddService() {
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const isAdmin = Boolean(userId && session?.userType === "ADMIN")

  useEffect(() => {
    const restoreSession = () => setSession(getSessionUser())
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)
    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  if (!isAdmin) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>ESPAÇO DA PROFISSIONAL</p>
            <h1 className={styles.title}>Novo serviço</h1>
            <p className={styles.description} role="alert">
              Entre com uma conta administrativa para cadastrar serviços no portfólio.
            </p>
          </header>
          <div>
            <ButtonAction href="/entrar">Entrar na minha conta</ButtonAction>
          </div>
        </div>
      </main>
    )
  }

  const handleSubmit = async (service) => {
    await createService({
      serviceName: service.name,
      serviceDescription: service.description,
      options: [{
        price: service.price,
        durationMinutes: service.estimatedDurationMinutes,
      }],
      addons: [],
    }, service.image)
    redirectWithToast("/admin/meus-servicos", "Serviço cadastrado com sucesso.")
  }

  return <ServiceForm onSubmit={handleSubmit} />
}
