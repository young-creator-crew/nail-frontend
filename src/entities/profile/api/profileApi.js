import { api } from "../../../shared/api/apiClient"
import { API_ENDPOINTS } from "../../../shared/api/endpoints"

export function getProfile(config = {}) {
  return api.get(API_ENDPOINTS.profileMe, config)
}

export function updateProfile(payload, config = {}) {
  return api.patch(API_ENDPOINTS.profileMe, payload, config)
}

export function deactivateProfile(config = {}) {
  return api.delete(API_ENDPOINTS.profileMe, config)
}
