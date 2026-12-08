export function filterServices(services, searchTerm) {
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase("pt-BR")

  return services.filter((service) =>
    `${service.serviceName ?? ""} ${service.serviceDescription ?? ""}`
      .toLocaleLowerCase("pt-BR")
      .includes(normalizedSearch),
  )
}
