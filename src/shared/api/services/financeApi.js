import { api } from "../apiClient"
import { API_ENDPOINTS } from "../endpoints"
import { createUserError, USER_ERROR_MESSAGES } from "../../errors/userMessages"

export async function getFinance(userId, month, year, signal) {
  const config = { params: { month, year }, headers: { "X-User-Id": userId }, signal }
  const [summary, revenues] = await Promise.all([
    api.get(API_ENDPOINTS.financeSummary, config),
    api.get(API_ENDPOINTS.financeRevenues, config),
  ])

  if (!summary || summary.month !== month || summary.year !== year
    || !Number.isFinite(summary.totalRevenue) || summary.totalRevenue < 0
    || !Number.isSafeInteger(summary.completedAppointments) || summary.completedAppointments < 0) {
    throw createUserError(USER_ERROR_MESSAGES.loadFailed)
  }
  if (!Array.isArray(revenues) || revenues.some((revenue) => {
    if (!revenue || !Number.isSafeInteger(revenue.id) || revenue.id <= 0
      || typeof revenue.serviceName !== "string" || !revenue.serviceName.trim()
      || typeof revenue.completedAt !== "string"
      || !Number.isFinite(revenue.finalValue) || revenue.finalValue < 0) return true
    const date = /^(\d{4})-(\d{2})-(\d{2})T/.exec(revenue.completedAt)
    if (!date) return true
    const parsed = new Date(`${date[1]}-${date[2]}-${date[3]}T12:00:00`)
    return Number(date[1]) !== year || Number(date[2]) !== month
      || Number.isNaN(parsed.getTime()) || parsed.getDate() !== Number(date[3])
  })) {
    throw createUserError(USER_ERROR_MESSAGES.loadFailed)
  }
  return { summary, revenues }
}
