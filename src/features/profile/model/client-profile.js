import { getProfile, updateProfile } from "../../../shared/api/services/profileApi"
import { getSessionUser, setSessionUser } from "../../../shared/auth/session"
import { createUserError, USER_ERROR_MESSAGES } from "../../../shared/errors/userMessages"
import { isValidE164Phone, normalizePhoneInput } from "./phone-number"

export function resolveProfileUserId(user) {
  return user?.id ?? user?.idNailUser ?? user?.idUser ?? null
}

export function validateProfileResponse(profile) {
  if (!profile || typeof profile.name !== "string" || typeof profile.email !== "string"
    || (profile.phone != null && typeof profile.phone !== "string")) {
    throw createUserError(USER_ERROR_MESSAGES.loadFailed)
  }
  return profile
}

function updateProfileSession(userId, profile) {
  const currentSession = getSessionUser()
  if (resolveProfileUserId(currentSession) !== userId) {
    throw createUserError(USER_ERROR_MESSAGES.sessionChanged)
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
  if (config.signal?.aborted) throw createUserError(USER_ERROR_MESSAGES.loadFailed)
  updateProfileSession(userId, profile)
  return profile
}

export async function saveClientProfile(userId, draft) {
  const name = draft.name.trim()
  if (!name) throw createUserError("Informe seu nome para continuar.")
  const session = getSessionUser()
  if (!userId || resolveProfileUserId(session) !== userId) {
    throw createUserError(USER_ERROR_MESSAGES.sessionExpired)
  }

  const phone = normalizePhoneInput(draft.phone)
  if (phone && !isValidE164Phone(phone)) {
    throw createUserError(USER_ERROR_MESSAGES.invalidPhone)
  }
  if (!phone && session.phone) {
    throw createUserError(USER_ERROR_MESSAGES.phoneRequired)
  }

  const payload = { name }
  if (phone) payload.phone = phone

  const result = validateProfileResponse(await updateProfile(payload))
  updateProfileSession(userId, result)
  return result
}
