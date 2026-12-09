import axios from "axios"
import { clearSessionUser, getSessionUser } from "../auth/session"
import { createUserError, resolveHttpErrorMessage, USER_ERROR_MESSAGES } from "../errors/userMessages"

function resolveSessionUserId() {
  const user = getSessionUser()
  return user?.id ?? user?.idNailUser ?? user?.idUser ?? null
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
  headers: {
    Accept: "application/json",
  },
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 10000,
})

if (apiClient.defaults?.headers) {
  delete apiClient.defaults.headers.post?.["Content-Type"]
  delete apiClient.defaults.headers.put?.["Content-Type"]
  delete apiClient.defaults.headers.patch?.["Content-Type"]
}

apiClient.interceptors.request.use((config) => {
  const userId = resolveSessionUserId()
  if (userId != null) {
    const headers = config.headers ?? {}
    const hasHeader = typeof headers.has === "function"
      ? headers.has("X-User-Id")
      : Object.keys(headers).some((key) => key.toLowerCase() === "x-user-id")
    if (!hasHeader) {
      if (typeof headers.set === "function") {
        headers.set("X-User-Id", String(userId))
      } else {
        headers["X-User-Id"] = String(userId)
      }
      config.headers = headers
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 404 && error?.response?.data?.message === "Active user not found.") {
      clearSessionUser()
    }
    return Promise.reject(error)
  },
)

export async function request(method, url, options = {}) {
  if (!url) {
    throw createUserError(USER_ERROR_MESSAGES.generic)
  }

  try {
    const response = await apiClient.request({
      method,
      url,
      ...options,
    })
    return response.data
  } catch (error) {
    throw createUserError(resolveHttpErrorMessage(error), {
      cause: error,
      status: error?.response?.status,
    })
  }
}

export const api = {
  request,
  get: (url, config) => request("GET", url, { ...config }),
  post: (url, data, config) => request("POST", url, { ...config, data }),
  put: (url, data, config) => request("PUT", url, { ...config, data }),
  patch: (url, data, config) => request("PATCH", url, { ...config, data }),
  delete: (url, config) => request("DELETE", url, { ...config }),
}
