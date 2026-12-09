import { useEffect, useMemo, useState } from "react"
import { getAdminServices, getServices } from "../../../entities/service/api/serviceApi"
import { ServiceCatalogFilter } from "../../../features/service-catalog-filter/ui/ServiceCatalogFilter"
import { filterServices } from "../../../features/service-catalog-filter/model/filter-services"
import { resolveProfileUserId } from "../../../features/profile/model/client-profile"
import { ServiceCard } from "../../../entities/service/ui/ServiceCard"
import { getSessionUser } from "../../../shared/auth/session"
import { createUserError, getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { ButtonBack } from "../../../shared/ui/button-back/ButtonBack"
import { Carousel } from "../../../shared/ui/carousel/Carousel"
import { ServiceCardsSkeleton } from "../../../shared/ui/skeleton/Skeleton"
import styles from "./ServicesPage.module.css"

export function ServicesPage({ isAdmin = false }) {
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const canAccess = !isAdmin || Boolean(userId && session?.userType === "ADMIN")
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [searchTerm, setSearchTerm] = useState("")
  const [services, setServices] = useState([])
  const [isLoading, setIsLoading] = useState(canAccess)
  const [errorMessage, setErrorMessage] = useState("")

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
    if (!canAccess) return undefined
    let isMounted = true
    const load = isAdmin ? getAdminServices : getServices
    load()
      .then((response) => {
        if (!Array.isArray(response)) throw createUserError(USER_ERROR_MESSAGES.loadFailed)
        if (isMounted) setServices(response)
      })
      .catch((error) => {
        if (isMounted) setErrorMessage(getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed))
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })
    return () => {
      isMounted = false
    }
  }, [isAdmin, canAccess])

  const filteredServices = useMemo(() => {
    const byStatus = !isAdmin || selectedCategory === "Todos"
      ? services
      : services.filter((service) => (selectedCategory === "Inativos" ? service.active === false : service.active !== false))
    return filterServices(byStatus, searchTerm)
  }, [isAdmin, searchTerm, selectedCategory, services])

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        {!isAdmin && (
          <ButtonBack className={styles.backLink} href="/">
            Voltar ao início
          </ButtonBack>
        )}
        <header>
          <p className={styles.eyebrow}>Escolha seu próximo cuidado</p>
          <h1 className={styles.title}>Serviços e inspirações</h1>
          <p className={styles.description}>
            Um estilo para cada momento. Qual combina com o seu?
          </p>
        </header>

        {!canAccess ? (
          <div className={styles.toolbar}>
            <p className={styles.emptyState} role="alert">
              Entre com uma conta administrativa para consultar o catálogo completo de gestão.
            </p>
            <ButtonAction href="/entrar">Entrar na minha conta</ButtonAction>
          </div>
        ) : (
          <>
            <div className={styles.toolbar}>
              <ServiceCatalogFilter
                categories={isAdmin ? ["Todos", "Ativos", "Inativos"] : ["Todos"]}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
              />
            </div>

            {isLoading ? <ServiceCardsSkeleton /> : errorMessage ? (
              <p role="alert">{errorMessage}</p>
            ) : filteredServices.length > 0 ? (
              <Carousel className={styles.services} label="Catálogo de serviços" key={`${selectedCategory}:${searchTerm}`}>
                {filteredServices.map((service) => (
                  <ServiceCard
                    category={isAdmin && service.active === false ? "Inativo" : undefined}
                    description={service.serviceDescription}
                    href={`${isAdmin ? "/admin" : ""}/servicos/${service.idNailService}`}
                    image={service.photoUrl}
                    imageAlt={service.serviceName}
                    key={service.idNailService}
                    name={service.serviceName}
                    options={service.options}
                  />
                ))}
              </Carousel>
            ) : (
              <p className={styles.emptyState} role="status">
                Nenhum serviço encontrado. Tente outra busca ou categoria.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  )
}
