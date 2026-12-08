import { useEffect, useState } from "react"
import {
  deactivateService,
  getServiceById,
  updateService,
} from "../../../entities/service/api/serviceApi"
import { ServiceForm } from "./ServiceForm"
import { redirectWithToast } from "../../../shared/ui/toast/toast"

function getErrorMessage(error) {
  return error?.response?.data?.message
    || (error instanceof Error ? error.message : "Não foi possível carregar o serviço.")
}

export function EditService() {
  const serviceId = new URLSearchParams(window.location.search).get("id")
  const [service, setService] = useState(null)
  const [isLoading, setIsLoading] = useState(Boolean(serviceId))
  const [loadError, setLoadError] = useState(
    serviceId ? "" : "O identificador do serviço não foi informado.",
  )

  useEffect(() => {
    let isMounted = true

    if (!serviceId) {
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
          setLoadError(getErrorMessage(error))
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
  }, [serviceId])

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
