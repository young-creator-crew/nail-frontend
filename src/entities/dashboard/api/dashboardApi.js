import { api } from "../../../shared/api/apiClient"
import { API_ENDPOINTS } from "../../../shared/api/endpoints"
import { getSessionUser } from "../../../shared/auth/session"

function toDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function getDefaultPeriod() {
  const endDate = new Date()
  const startDate = new Date(endDate)
  startDate.setDate(endDate.getDate() - 30)

  return {
    startDate: toDateString(startDate),
    endDate: toDateString(endDate),
  }
}

export function getAdminDashboard(config = {}) {
  const defaultPeriod = getDefaultPeriod()
  const sessionUser = getSessionUser()
  const userId = sessionUser?.id ?? sessionUser?.idNailUser ?? sessionUser?.idUser
  const headers = userId ? { ...config.headers, "X-User-Id": userId } : config.headers

  return api.get(API_ENDPOINTS.adminDashboard, {
    ...config,
    headers,
    params: {
      startDate: config.params?.startDate ?? defaultPeriod.startDate,
      endDate: config.params?.endDate ?? defaultPeriod.endDate,
      ...config.params,
    },
  })
}
