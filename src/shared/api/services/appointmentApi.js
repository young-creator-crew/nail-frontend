import { api } from "../apiClient"
import { API_ENDPOINTS } from "../endpoints"

function validateAppointment(item) {
  if (!item || !item.id || !item.serviceId || typeof item.service !== "string"
    || !/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)
    || !Number.isFinite(item.price) || typeof item.status !== "string"
    || !Number.isFinite(new Date(`${item.date}T12:00:00`).getTime())) {
    throw new Error("A API retornou um agendamento inválido.")
  }
  return item
}

async function fetchAppointments(params, signal, userId) {
  const headers = userId ? { "X-User-Id": userId } : undefined
  const result = await api.get(API_ENDPOINTS.appointments, { params, signal, headers })
  if (!Array.isArray(result)) throw new Error("A API retornou uma lista de agendamentos inválida.")
  return result.map(validateAppointment)
}

export function listAppointments(userId, view, signal) {
  return fetchAppointments({ userId, view }, signal)
}

export function listAllAppointments(userId, view, signal) {
  return fetchAppointments({ view }, signal, userId)
}

export async function getAvailableTimes(serviceId, date, signal) {
  const result = await api.get(API_ENDPOINTS.appointmentAvailability, { params: { serviceId, date }, signal })
  if (!Array.isArray(result) || result.some((time) => typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) {
    throw new Error("A API retornou horários inválidos.")
  }
  return result
}

export async function createAppointment(payload) {
  return validateAppointment(await api.post(API_ENDPOINTS.appointments, payload))
}

export async function cancelAppointment(id) {
  return validateAppointment(await api.patch(API_ENDPOINTS.appointmentCancel(id), {}))
}

export async function rescheduleAppointment(id, payload) {
  return validateAppointment(await api.patch(API_ENDPOINTS.appointmentReschedule(id), payload))
}

export async function completeAppointment(id, userId, finalValue) {
  const appointment = validateAppointment(await api.patch(
    API_ENDPOINTS.appointmentStatus(id),
    { status: "COMPLETED", finalValue },
    { headers: { "X-User-Id": userId } },
  ))
  if (appointment.statusCode !== "COMPLETED") {
    throw new Error("A API não confirmou a conclusão do atendimento. Consulte a agenda antes de tentar novamente.")
  }
  return appointment
}
