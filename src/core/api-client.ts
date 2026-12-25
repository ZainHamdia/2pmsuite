/**
 * 2PM Suite — API client (BFF, brightwashing-style).
 *
 * The client NEVER calls the Laravel backend directly. It calls same-origin
 * Next.js route handlers under `/api/*` (baseURL = ''), which proxy to the
 * backend and inject the httpOnly auth cookie. Cookies are sent automatically
 * on same-origin requests.
 *
 * Envelope: { success, message, data } | { success, message, errors }.
 * On a non-2xx response the client throws an Error with the parsed envelope
 * attached as `error.response` ({ success, message, errors, status }), and
 * invokes the global `onUnauthorized` callback (if set) on 401.
 */

import type { ApiResponse, ApiErrorResponse } from "./types/common"

type UnauthorizedHandler = () => void

interface RequestConfig {
  headers?: Record<string, string>
  /** Skip JSON Content-Type (e.g. for FormData). */
  isFormData?: boolean
}

class ApiClient {
  private readonly baseURL = ""
  private on401: UnauthorizedHandler | null = null

  /** Register a global handler invoked on any 401 (e.g. session expiry). */
  onUnauthorized(cb: UnauthorizedHandler | null): void {
    this.on401 = cb
  }

  get<T>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, "GET", undefined, config)
  }

  post<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, "POST", body, config)
  }

  put<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, "PUT", body, config)
  }

  patch<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, "PATCH", body, config)
  }

  delete<T>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(url, "DELETE", undefined, config)
  }

  private async request<T>(
    url: string,
    method: string,
    body?: unknown,
    config?: RequestConfig,
  ): Promise<T> {
    const isFormData = config?.isFormData || body instanceof FormData
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...(isFormData ? {} : body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...config?.headers,
    }

    const res = await fetch(`${this.baseURL}${url}`, {
      method,
      headers,
      credentials: "same-origin",
      body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
    })

    let data: unknown = null
    try {
      data = await res.json()
    } catch {
      data = null
    }

    if (!res.ok) {
      if (res.status === 401 && this.on401) this.on401()
      const envelope = (data ?? {}) as ApiResponse
      const error = new Error(envelope.message || `Request failed (${res.status})`)
      ;(error as Error & { response: ApiErrorResponse }).response = {
        success: false,
        message: envelope.message || `Request failed (${res.status})`,
        errors: envelope.errors ?? null,
        status: res.status,
      }
      throw error
    }

    return data as T
  }
}

export const apiClient = new ApiClient()
export default apiClient
