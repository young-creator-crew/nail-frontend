const env = import.meta.env

function envOrDefault(name, fallback) {
  return env[name] || fallback
}

const servicePath = envOrDefault("VITE_API_SERVICES_PATH", "/services")
const dashboardPath = envOrDefault("VITE_API_DASHBOARD_PATH", "/dashboard/summary")
const appointmentsPath = envOrDefault("VITE_API_APPOINTMENTS_PATH", "/appointments")
const financePath = envOrDefault("VITE_API_FINANCE_PATH", "/finance")
const profilePath = envOrDefault("VITE_API_PROFILE_PATH", "/api/v1/users/me")

export const API_ENDPOINTS = {
  services: servicePath,
  serviceById: (serviceId) => `${servicePath}/${serviceId}`,
  adminServices: `${servicePath}/admin`,
  deactivateService: (serviceId) => `${servicePath}/${serviceId}/deactivate`,
  profileMe: profilePath,
  adminDashboard: dashboardPath,
  appointments: appointmentsPath,
  appointmentAvailability: `${appointmentsPath}/availability`,
  appointmentCancel: (id) => `${appointmentsPath}/${encodeURIComponent(id)}/cancel`,
  appointmentReschedule: (id) => `${appointmentsPath}/${encodeURIComponent(id)}/reschedule`,
  appointmentStatus: (id) => `${appointmentsPath}/${encodeURIComponent(id)}/status`,
  financeSummary: `${financePath}/summary`,
  financeRevenues: `${financePath}/revenues`,
  register: envOrDefault("VITE_API_REGISTER_PATH", "/auth/register"),
  login: envOrDefault("VITE_API_LOGIN_PATH", "/auth/login"),
}
