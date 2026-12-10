import { useCallback, useEffect, useState } from 'react'
import { getPokemon, getSpecies, peekPokemon, peekSpecies } from './lib/api'
import type { Pokemon, Species } from './lib/types'

interface PokemonState {
  id: number
  data: Pokemon | null
  failed: boolean
}

export function usePokemon(id: number) {
  const [state, setState] = useState<PokemonState>({ id, data: peekPokemon(id), failed: false })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    getPokemon(id)
      .then((data) => alive && setState({ id, data, failed: false }))
      .catch(() => alive && setState({ id, data: null, failed: true }))
    return () => {
      alive = false
    }
  }, [id, attempt])

  const current = state.id === id
  return {
    pokemon: current ? state.data : peekPokemon(id),
    failed: current && state.failed,
    retry: () => {
      setState({ id, data: null, failed: false })
      setAttempt((a) => a + 1)
    },
  }
}

interface SpeciesState {
  id: number
  data: Species | null
  failed: boolean
}

export function useSpecies(id: number) {
  const [state, setState] = useState<SpeciesState>({ id, data: peekSpecies(id), failed: false })

  useEffect(() => {
    let alive = true
    getSpecies(id)
      .then((data) => alive && setState({ id, data, failed: false }))
      .catch(() => alive && setState({ id, data: null, failed: true }))
    return () => {
      alive = false
    }
  }, [id])

  const current = state.id === id
  return { species: current ? state.data : peekSpecies(id), failed: current && state.failed }
}

const FAV_KEY = 'pokedex-go:favoritos'

function readFavorites(): number[] {
  try {
    const raw = localStorage.getItem(FAV_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const [ids, setIds] = useState<number[]>(readFavorites)

  const toggle = useCallback((id: number) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next))
      } catch {
        /* almacenamiento bloqueado */
      }
      return next
    })
  }, [])

  return { ids, has: (id: number) => ids.includes(id), toggle }
}
