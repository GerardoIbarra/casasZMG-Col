import { useCallback, useEffect, useState } from 'react'
import type { UserPropertyStatus } from '../types'

const STORAGE_KEY = 'casaszmg:v1'

interface PersistedBuyerState {
  favorites: number[]
  compareIds: number[]
  notesById: Record<number, string>
  statusById: Record<number, UserPropertyStatus>
  checkedChecklist: Record<string, boolean>
}

const DEFAULT_STATE: PersistedBuyerState = {
  favorites: [],
  compareIds: [],
  notesById: {},
  statusById: {},
  checkedChecklist: {},
}

function loadState(): PersistedBuyerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<PersistedBuyerState>
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      compareIds: Array.isArray(parsed.compareIds)
        ? parsed.compareIds.slice(0, 3)
        : [],
      notesById:
        parsed.notesById && typeof parsed.notesById === 'object'
          ? parsed.notesById
          : {},
      statusById:
        parsed.statusById && typeof parsed.statusById === 'object'
          ? parsed.statusById
          : {},
      checkedChecklist:
        parsed.checkedChecklist && typeof parsed.checkedChecklist === 'object'
          ? parsed.checkedChecklist
          : {},
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function useBuyerState() {
  const [state, setState] = useState<PersistedBuyerState>(() => loadState())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore quota or private mode storage errors
    }
  }, [state])

  const toggleFavorite = useCallback((id: number) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id)
        ? prev.favorites.filter((item) => item !== id)
        : [...prev.favorites, id],
    }))
  }, [])

  const toggleCompare = useCallback((id: number): boolean => {
    let addedOrRemoved = true
    setState((prev) => {
      if (prev.compareIds.includes(id)) {
        return {
          ...prev,
          compareIds: prev.compareIds.filter((item) => item !== id),
        }
      }
      if (prev.compareIds.length >= 3) {
        addedOrRemoved = false
        return prev
      }
      return {
        ...prev,
        compareIds: [...prev.compareIds, id],
      }
    })
    return addedOrRemoved
  }, [])

  const removeCompare = useCallback((id: number) => {
    setState((prev) => ({
      ...prev,
      compareIds: prev.compareIds.filter((item) => item !== id),
    }))
  }, [])

  const clearCompare = useCallback(() => {
    setState((prev) => ({ ...prev, compareIds: [] }))
  }, [])

  const setNote = useCallback((id: number, note: string) => {
    setState((prev) => ({
      ...prev,
      notesById: {
        ...prev.notesById,
        [id]: note,
      },
    }))
  }, [])

  const setPropertyStatus = useCallback(
    (id: number, status: UserPropertyStatus) => {
      setState((prev) => ({
        ...prev,
        statusById: {
          ...prev.statusById,
          [id]: status,
        },
      }))
    },
    [],
  )

  const toggleChecklist = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      checkedChecklist: {
        ...prev.checkedChecklist,
        [itemId]: !prev.checkedChecklist[itemId],
      },
    }))
  }, [])

  const resetAll = useCallback(() => {
    setState(DEFAULT_STATE)
  }, [])

  return {
    favorites: state.favorites,
    compareIds: state.compareIds,
    notesById: state.notesById,
    statusById: state.statusById,
    checkedChecklist: state.checkedChecklist,
    toggleFavorite,
    toggleCompare,
    removeCompare,
    clearCompare,
    setNote,
    setPropertyStatus,
    toggleChecklist,
    resetAll,
  }
}
