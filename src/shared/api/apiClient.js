import axios from "axios"
import { getSessionUser } from "../auth/session"
import { API_ENDPOINTS } from "./endpoints"

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
  headers: {
    Accept: "application/json",
  },
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 10000,
})

const useLocalMock = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API === "true"
let mockApiOrigin

if (useLocalMock) {
  const mockUrl = new URL(apiClient.defaults.baseURL)
  if (mockUrl.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(mockUrl.hostname)) {
    throw new Error("A API fictícia só pode ser usada com um endereço HTTP local.")
  }
  mockApiOrigin = mockUrl.origin
}

if (apiClient.defaults?.headers) {
  delete apiClient.defaults.headers.post?.["Content-Type"]
  delete apiClient.defaults.headers.put?.["Content-Type"]
  delete apiClient.defaults.headers.patch?.["Content-Type"]
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
)

function getErrorMessage(error) {
  if (error?.response?.status === 401) {
    return error?.response?.data?.message
      || "Sua sessão expirou ou não é válida. Entre novamente."
  }

  return error?.response?.data?.message
    || error?.message
    || "Não foi possível comunicar com a API."
}

export async function request(method, url, options = {}) {
  if (!url) {
    throw new Error("O endpoint da API não foi configurado.")
  }

  try {
    const mockSession = useLocalMock && url === API_ENDPOINTS.profileMe
      ? getSessionUser()?.mockSession
      : null
    if (mockSession && (
      new URL(options.baseURL ?? apiClient.defaults.baseURL).origin !== mockApiOrigin
      || (options.url && options.url !== url)
    )) {
      throw new Error("A sessão fictícia só pode ser enviada à API local configurada.")
    }
    const response = await apiClient.request({
      method,
      url,
      ...options,
      ...(mockSession ? { headers: { ...options.headers, "X-Mock-Session": mockSession } } : {}),
    })
    return response.data
  } catch (error) {
    const normalizedError = new Error(getErrorMessage(error))
    normalizedError.cause = error
    normalizedError.status = error?.response?.status
    throw normalizedError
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
