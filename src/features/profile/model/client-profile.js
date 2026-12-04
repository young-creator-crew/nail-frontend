import { getProfile, updateProfile } from "../../../shared/api/services/profileApi"
import { getSessionUser, setSessionUser } from "../../../shared/auth/session"
import { isValidE164Phone } from "./phone-number"

export function resolveProfileUserId(user) {
  return user?.id ?? user?.idNailUser ?? user?.idUser ?? null
}

export function validateProfileResponse(profile) {
  if (!profile || typeof profile.name !== "string" || typeof profile.email !== "string"
    || (profile.phone != null && typeof profile.phone !== "string")) {
    throw new Error("A API retornou dados de perfil inválidos.")
  }
  return profile
}

function updateProfileSession(userId, profile) {
  const currentSession = getSessionUser()
  if (resolveProfileUserId(currentSession) !== userId) {
    throw new Error("A sessão mudou durante a operação. Entre novamente.")
  }
  setSessionUser({
    ...currentSession,
    ...profile,
    id: resolveProfileUserId(currentSession) ?? userId,
    userType: currentSession.userType ?? profile.userType,
  })
}

export async function loadClientProfile(userId, config = {}) {
  const profile = validateProfileResponse(await getProfile(config))
  if (config.signal?.aborted) throw new Error("Carregamento de perfil cancelado.")
  updateProfileSession(userId, profile)
  return profile
}

export async function saveClientProfile(userId, draft) {
  const name = draft.name.trim()
  if (!name) throw new Error("Informe seu nome.")
  const session = getSessionUser()
  if (!userId || resolveProfileUserId(session) !== userId) {
    throw new Error("Não foi possível identificar o usuário da sessão. Entre novamente.")
  }

  const phone = draft.phone.trim()
  if (phone && !isValidE164Phone(phone)) {
    throw new Error("Informe o telefone no formato internacional E.164, por exemplo +5511999999999.")
  }
  if (!phone && session.phone) {
    throw new Error("A API ainda não permite remover o telefone do perfil.")
  }

  const payload = { name }
  if (phone) payload.phone = phone

  const result = validateProfileResponse(await updateProfile(payload))
  updateProfileSession(userId, result)
  return result
}
