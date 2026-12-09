import { useEffect, useState } from "react"
import { getServiceById } from "../../../entities/service/api/serviceApi"
import { getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { ButtonBack } from "../../../shared/ui/button-back/ButtonBack"
import { CalendarIcon } from "../../../shared/ui/icons/Icons"
import { ServiceDetailSkeleton } from "../../../shared/ui/skeleton/Skeleton"
import styles from "./ServiceDetailsPage.module.css"

export function ServiceDetailsPage({ serviceId, isAdmin = false }) {
  const [service, setService] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    getServiceById(serviceId)
      .then(setService)
      .catch((error) => setErrorMessage(getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed)))
      .finally(() => setIsLoading(false))
  }, [serviceId])

  if (isLoading) {
    return (
      <main className={styles.page}>
        <div className={styles.content}>
          <ServiceDetailSkeleton />
        </div>
      </main>
    )
  }

  if (errorMessage || !service) {
    return (
      <main className={styles.page}>
        <div className={styles.notFound}>
          <h1 className={styles.notFoundTitle}>Serviço não encontrado</h1>
          <p>{errorMessage || "Confira o endereço ou volte para a lista de serviços."}</p>
          <ButtonBack href={isAdmin ? "/admin/servicos" : "/servicos"}>
            Voltar aos serviços
          </ButtonBack>
        </div>
      </main>
    )
  }

  const options = service.options ?? []
  const durations = [...new Set(options.map((option) => option.durationMinutes))]
  const lowestPrice = options.length ? Math.min(...options.map((option) => option.price)) : null
  const formattedPrice = lowestPrice === null ? "Consulte as opções" : new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(lowestPrice)

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <ButtonBack
          className={styles.backLink}
          href={isAdmin ? "/admin/servicos" : "/servicos"}
        >
          Voltar aos serviços
        </ButtonBack>

        <article className={styles.service}>
          {service.photoUrl ? (
            <img className={styles.image} src={service.photoUrl} alt={service.serviceName} />
          ) : (
            <div className={styles.image} aria-hidden="true" />
          )}

          <div className={styles.details}>
            <p className={styles.category}>{service.active ? "Serviço disponível" : "Serviço inativo"}</p>
            <h1 className={styles.name}>{service.serviceName}</h1>
            <p className={styles.description}>{service.serviceDescription}</p>
            {durations.length > 0 && (
              <ul className={styles.durations} aria-label="Durações do serviço">
                {durations.map((duration) => (
                  <li className={styles.durationBadge} key={duration}>{duration} min</li>
                ))}
              </ul>
            )}

            <div className={styles.booking}>
              <p className={styles.priceLabel}>Valor do serviço</p>
              <p className={styles.price}>{formattedPrice}</p>
              <p className={styles.bookingDescription}>
                {isAdmin
                  ? "Atualize os dados deste serviço no painel administrativo."
                  : !service.active
                    ? "Este serviço não está disponível para agendamento."
                    : "Escolha uma data e veja os horários disponíveis para o seu atendimento."}
              </p>
              <ButtonAction
                className={styles.bookingButton}
                href={isAdmin
                  ? `/admin/meus-servicos/editar?id=${encodeURIComponent(service.idNailService ?? service.id)}&from=${encodeURIComponent(`/admin/servicos/${service.idNailService ?? service.id}`)}`
                  : service.active
                    ? `/agendamento?serviceId=${encodeURIComponent(service.idNailService ?? service.id)}`
                    : undefined}
                disabled={!isAdmin && !service.active}
                icon={isAdmin ? "✎" : <CalendarIcon />}
              >
                {isAdmin ? "Editar serviço" : "Agendar este serviço"}
              </ButtonAction>
            </div>
          </div>
        </article>
      </div>
    </main>
  )
}
