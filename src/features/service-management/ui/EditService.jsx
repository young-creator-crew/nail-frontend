import { useEffect, useState } from "react"
import {
  deactivateService,
  getServiceById,
  updateService,
} from "../../../entities/service/api/serviceApi"
import { getSessionUser } from "../../../shared/auth/session"
import { getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { redirectWithToast } from "../../../shared/ui/toast/toast"
import { resolveProfileUserId } from "../../profile/model/client-profile"
import { ServiceForm } from "./ServiceForm"
import styles from "./ServiceForm.module.css"

export function EditService() {
  const serviceId = new URLSearchParams(window.location.search).get("id")
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const isAdmin = Boolean(userId && session?.userType === "ADMIN")
  const [service, setService] = useState(null)
  const [isLoading, setIsLoading] = useState(Boolean(serviceId && isAdmin))
  const [loadError, setLoadError] = useState(
    serviceId ? "" : USER_ERROR_MESSAGES.notFound,
  )

  useEffect(() => {
    const restoreSession = () => setSession(getSessionUser())
    window.addEventListener("nail-session-change", restoreSession)
    window.addEventListener("storage", restoreSession)
    return () => {
      window.removeEventListener("nail-session-change", restoreSession)
      window.removeEventListener("storage", restoreSession)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    if (!serviceId || !isAdmin) {
      return undefined
    }

    getServiceById(serviceId)
      .then((result) => {
        if (isMounted) {
          setService(result)
        }
      })
      .catch((error) => {
        if (isMounted) {
          setLoadError(getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed))
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [serviceId, isAdmin])

  if (!isAdmin) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>ESPAÇO DA PROFISSIONAL</p>
            <h1 className={styles.title}>Editar serviço</h1>
            <p className={styles.description} role="alert">
              Entre com uma conta administrativa para editar os serviços do portfólio.
            </p>
          </header>
          <div>
            <ButtonAction href="/entrar">Entrar na minha conta</ButtonAction>
          </div>
        </div>
      </main>
    )
  }

  const handleSubmit = async (updatedService) => {
    const currentOption = service?.options?.[0]

    await updateService(serviceId, {
      serviceName: updatedService.name,
      serviceDescription: updatedService.description,
      options: [{
        ...(currentOption?.idNailServiceOption
          ? { idNailServiceOption: currentOption.idNailServiceOption }
          : {}),
        price: updatedService.price,
        durationMinutes: updatedService.estimatedDurationMinutes,
      }],
      addons: [],
    }, updatedService.image)
    redirectWithToast("/admin/meus-servicos", "Serviço atualizado com sucesso.")
  }

  const handleDelete = async () => {
    await deactivateService(serviceId)
    redirectWithToast("/admin/meus-servicos", "Serviço desativado com sucesso.")
  }

  return (
    <ServiceForm
      key={service?.idNailService ?? "loading"}
      initialService={service}
      isEditing
      isLoading={isLoading}
      loadError={loadError}
      onDelete={handleDelete}
      onSubmit={handleSubmit}
    />
  )
}
