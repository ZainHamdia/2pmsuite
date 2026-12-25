"use client"

import { useCallback, useMemo, useState } from "react"
import { leaderRepository } from "../repositories"
import type { CreatePartnerRequest, Partner, UpdatePartnerRequest } from "../types/leader/leader"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface PartnersState {
  partners: Partner[]
  isLoading: boolean
  isSaving: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface IPartnersViewModel {
  state: PartnersState
  load: () => Promise<void>
  create: (data: CreatePartnerRequest) => Promise<boolean>
  update: (id: number, data: UpdatePartnerRequest) => Promise<boolean>
  remove: (id: number) => Promise<boolean>
  clearErrors: () => void
}

/** Shared partners viewmodel — used by onboarding Step 2, dashboard Core Information, and the leadership card. */
export function usePartnersViewModel(): IPartnersViewModel {
  const [state, setState] = useState<PartnersState>({
    partners: [],
    isLoading: true,
    isSaving: false,
    error: null,
    validationErrors: null,
  })

  const load = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await leaderRepository.getPartners()
      setState((p) => ({
        ...p,
        partners: res.success && res.data ? res.data.partners : [],
        isLoading: false,
      }))
    } catch (error) {
      const r = (error as { response?: ApiErrorResponse }).response
      setState((p) => ({ ...p, isLoading: false, error: r?.message || "Failed to load partners." }))
    }
  }, [])

  const handleError = (error: unknown) => {
    const r = (error as { response?: ApiErrorResponse }).response
    setState((p) => ({
      ...p,
      isSaving: false,
      error: r?.message || "Something went wrong.",
      validationErrors: r?.errors ?? null,
    }))
    return false
  }

  const create = useCallback(async (data: CreatePartnerRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
    try {
      const res = await leaderRepository.createPartner(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, partners: [...p.partners, res.data!.partner], isSaving: false }))
        return true
      }
      setState((p) => ({ ...p, isSaving: false, error: res.message || "Save failed.", validationErrors: res.errors ?? null }))
      return false
    } catch (error) {
      return handleError(error)
    }
  }, [])

  const update = useCallback(async (id: number, data: UpdatePartnerRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
    try {
      const res = await leaderRepository.updatePartner(id, data)
      if (res.success && res.data) {
        setState((p) => ({
          ...p,
          partners: p.partners.map((x) => (x.id === id ? res.data!.partner : x)),
          isSaving: false,
        }))
        return true
      }
      setState((p) => ({ ...p, isSaving: false, error: res.message || "Save failed.", validationErrors: res.errors ?? null }))
      return false
    } catch (error) {
      return handleError(error)
    }
  }, [])

  const remove = useCallback(async (id: number): Promise<boolean> => {
    setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
    try {
      const res = await leaderRepository.deletePartner(id)
      if (res.success) {
        setState((p) => ({ ...p, partners: p.partners.filter((x) => x.id !== id), isSaving: false }))
        return true
      }
      setState((p) => ({ ...p, isSaving: false, error: res.message || "Delete failed." }))
      return false
    } catch (error) {
      return handleError(error)
    }
  }, [])

  const clearErrors = useCallback(
    () => setState((p) => ({ ...p, error: null, validationErrors: null })),
    [],
  )

  return useMemo(
    () => ({ state, load, create, update, remove, clearErrors }),
    [state, load, create, update, remove, clearErrors],
  )
}
