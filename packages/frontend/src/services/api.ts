import axios, { AxiosInstance, AxiosResponse } from 'axios'
import { refreshAccessToken } from './auth'

const API_BASE_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:3001')

export const createApi = (basePath: string): AxiosInstance => {
  const api = axios.create({
    baseURL: `${API_BASE_URL}${basePath}`,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
  })

  api.interceptors.request.use((config) => config)

  api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error) => {
      const originalRequest = error.config
      if ((error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry) {
        originalRequest._retry = true
        try {
          await refreshAccessToken()
          return api(originalRequest)
        } catch (refreshError) {
          return Promise.reject(refreshError)
        }
      }
      return Promise.reject(error)
    }
  )

  return api
}
