import { useEffect, useMemo, useState } from "react"
import { getSessionUser } from "../../../shared/auth/session"
import { createUserError, getUserErrorMessage, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { ButtonAction } from "../../../shared/ui/button-action/ButtonAction"
import { Carousel } from "../../../shared/ui/carousel/Carousel"
import { ServiceCardsSkeleton } from "../../../shared/ui/skeleton/Skeleton"
import { ServiceCard } from "../../../entities/service/ui/ServiceCard"
import { getAdminServices } from "../../../entities/service/api/serviceApi"
import { resolveProfileUserId } from "../../profile/model/client-profile"
import { filterServices } from "../../service-catalog-filter/model/filter-services"
import { ServiceCatalogFilter } from "../../service-catalog-filter/ui/ServiceCatalogFilter"
import styles from "./MyServices.module.css"

export function MyServices() {
  const [session, setSession] = useState(getSessionUser)
  const userId = resolveProfileUserId(session)
  const isAdmin = Boolean(userId && session?.userType === "ADMIN")
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [searchTerm, setSearchTerm] = useState("")
  const [services, setServices] = useState([])
  const [isLoading, setIsLoading] = useState(isAdmin)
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
    if (!isAdmin) return undefined
    let isMounted = true

    getAdminServices()
      .then((response) => {
        if (!Array.isArray(response)) {
          throw createUserError(USER_ERROR_MESSAGES.loadFailed)
        }
        if (isMounted) {
          setServices(response)
        }
      })
      .catch((error) => {
        if (isMounted) {
          setErrorMessage(getUserErrorMessage(error, USER_ERROR_MESSAGES.loadFailed))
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
  }, [isAdmin])

  const filteredServices = useMemo(() => {
    const byStatus = selectedCategory === "Todos"
      ? services
      : services.filter((service) => (selectedCategory === "Inativos" ? service.active === false : service.active !== false))
    return filterServices(byStatus, searchTerm)
  }, [searchTerm, selectedCategory, services])

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <p className={styles.eyebrow}>SEU PORTFÓLIO, DO SEU JEITO</p>
        <h1 className={styles.title}>Meus serviços</h1>
        <p className={styles.description}>Organize os serviços que fazem parte do seu portfólio.</p>

        {!isAdmin ? (
          <div className={styles.toolbar}>
            <p className={styles.message} role="alert">
              Entre com uma conta administrativa para gerenciar seus serviços.
            </p>
            <ButtonAction className={styles.createButton} href="/entrar">
              Entrar na minha conta
            </ButtonAction>
          </div>
        ) : (
          <>
            <div className={styles.toolbar}>
              <ServiceCatalogFilter
                categories={["Todos", "Ativos", "Inativos"]}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
              />
              <ButtonAction className={styles.createButton} href="/admin/meus-servicos/adicionar">
                Novo serviço
              </ButtonAction>
            </div>

            {isLoading && <ServiceCardsSkeleton />}

            {!isLoading && errorMessage && (
              <p className={styles.error} role="alert">{errorMessage}</p>
            )}

            {!isLoading && !errorMessage && services.length === 0 && (
              <p className={styles.message}>Nenhum serviço cadastrado.</p>
            )}

            {!isLoading && !errorMessage && services.length > 0 && filteredServices.length === 0 && (
              <p className={styles.message} role="status">Nenhum serviço encontrado. Tente outra busca.</p>
            )}

            {!isLoading && !errorMessage && filteredServices.length > 0 && (
              <Carousel className={styles.services} label="Serviços cadastrados" key={`${selectedCategory}:${searchTerm}`}>
                {filteredServices.map((service) => (
                  <ServiceCard
                    category={service.active === false ? "Inativo" : undefined}
                    description={service.serviceDescription}
                    href={`/admin/meus-servicos/editar?id=${service.idNailService}`}
                    image={service.photoUrl}
                    isAdmin
                    key={service.idNailService}
                    name={service.serviceName}
                    options={service.options}
                  />
                ))}
              </Carousel>
            )}
          </>
        )}
      </div>
    </main>
  )
}
