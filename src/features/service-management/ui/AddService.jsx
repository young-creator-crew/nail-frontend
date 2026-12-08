import { createService } from "../../../entities/service/api/serviceApi"
import { redirectWithToast } from "../../../shared/ui/toast/toast"
import { ServiceForm } from "./ServiceForm"

export function AddService() {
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
