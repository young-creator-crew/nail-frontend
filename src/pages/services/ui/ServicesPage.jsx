import { useEffect, useMemo, useState } from "react"
import { getAdminServices, getServices } from "../../../entities/service/api/serviceApi"
import { ServiceCatalogFilter } from "../../../features/service-catalog-filter/ui/ServiceCatalogFilter"
import { filterServices } from "../../../features/service-catalog-filter/model/filter-services"
import { ServiceCard } from "../../../entities/service/ui/ServiceCard"
import { Carousel } from "../../../shared/ui/carousel/Carousel"
import styles from "./ServicesPage.module.css"

export function ServicesPage({ isAdmin = false }) {
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [searchTerm, setSearchTerm] = useState("")
  const [services, setServices] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    const load = isAdmin ? getAdminServices : getServices
    load()
      .then((response) => {
        if (!Array.isArray(response)) throw new Error("A API retornou uma lista de serviços inválida.")
        setServices(response)
      })
      .catch((error) => setErrorMessage(error instanceof Error ? error.message : "Não foi possível carregar os serviços."))
      .finally(() => setIsLoading(false))
  }, [isAdmin])

  const filteredServices = useMemo(
    () => filterServices(services, searchTerm),
    [searchTerm, services],
  )

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header>
          <p className={styles.eyebrow}>Escolha seu próximo cuidado</p>
          <h1 className={styles.title}>Serviços e inspirações</h1>
          <p className={styles.description}>
            Um estilo para cada momento. Qual combina com o seu?
          </p>
        </header>

        <div className={styles.toolbar}>
          <ServiceCatalogFilter
            categories={["Todos"]}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        </div>

        {isLoading ? <p role="status">Carregando serviços...</p> : errorMessage ? (
          <p role="alert">{errorMessage}</p>
        ) : filteredServices.length > 0 ? (
          <Carousel className={styles.services} label="Catálogo de serviços" key={searchTerm}>
            {filteredServices.map((service) => (
              <ServiceCard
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
      </div>
    </main>
  )
}
