import type { ListItem, Pokemon, Species } from './types'

const API = 'https://pokeapi.co/api/v2'
export const TOTAL = 1025

interface RawPokemon {
  id: number
  name: string
  height: number
  weight: number
  types: { type: { name: string } }[]
  stats: { base_stat: number; stat: { name: string } }[]
  abilities: { ability: { name: string } }[]
}

interface RawSpecies {
  genera: { genus: string; language: { name: string } }[]
  flavor_text_entries: { flavor_text: string; language: { name: string } }[]
  varieties: { is_default: boolean; pokemon: { name: string; url: string } }[]
}

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json()) as T
}

const idFromUrl = (url: string): number => Number(url.match(/\/(\d+)\/?$/)?.[1] ?? 0)


let listPromise: Promise<ListItem[]> | null = null

export function getList(): Promise<ListItem[]> {
  if (!listPromise) {
    listPromise = getJSON<{ results: { name: string; url: string }[] }>(`${API}/pokemon?limit=${TOTAL}`)
      .then((d) => d.results.map((r) => ({ id: idFromUrl(r.url), name: r.name })).filter((p) => p.id > 0))
      .catch((e) => {
        listPromise = null
        throw e
      })
  }
  return listPromise
}


const typeCache = new Map<string, Set<number>>()

export async function getTypeIds(type: string): Promise<Set<number>> {
  const cached = typeCache.get(type)
  if (cached) return cached
  const d = await getJSON<{ pokemon: { pokemon: { url: string } }[] }>(`${API}/type/${type}`)
  const ids = new Set(d.pokemon.map((p) => idFromUrl(p.pokemon.url)).filter((id) => id > 0 && id <= TOTAL))
  typeCache.set(type, ids)
  return ids
}


const memory = new Map<number, Pokemon>()
const inflight = new Map<number, Promise<Pokemon>>()
const storeKey = (id: number) => `pdx2:p:${id}`

export function peekPokemon(id: number): Pokemon | null {
  const hit = memory.get(id)
  if (hit) return hit
  try {
    const raw = localStorage.getItem(storeKey(id))
    if (raw) {
      const parsed = JSON.parse(raw) as Pokemon
      memory.set(id, parsed)
      return parsed
    }
  } catch {
  }
  return null
}

function toPokemon(raw: RawPokemon): Pokemon {
  const stat = (key: string) => raw.stats.find((s) => s.stat.name === key)?.base_stat ?? 0
  return {
    id: raw.id,
    name: raw.name,
    types: raw.types.map((t) => t.type.name),
    height: raw.height,
    weight: raw.weight,
    stats: raw.stats.map((s) => ({ key: s.stat.name, value: s.base_stat })),
    abilities: raw.abilities.map((a) => a.ability.name),
    hp: stat('hp'),
  }
}

export function getPokemon(id: number): Promise<Pokemon> {
  const cached = peekPokemon(id)
  if (cached) return Promise.resolve(cached)
  let pending = inflight.get(id)
  if (!pending) {
    pending = getJSON<RawPokemon>(`${API}/pokemon/${id}`)
      .then((raw) => {
        const p = toPokemon(raw)
        memory.set(id, p)
        try {
          localStorage.setItem(storeKey(id), JSON.stringify(p))
        } catch {
        }
        return p
      })
      .finally(() => inflight.delete(id))
    inflight.set(id, pending)
  }
  return pending
}


const SHOWN_FORMS = /-(mega|gmax|alola|galar|hisui|paldea)(-|$)/

const speciesCache = new Map<number, Species>()

export function peekSpecies(id: number): Species | null {
  return speciesCache.get(id) ?? null
}

export async function getSpecies(id: number): Promise<Species> {
  const cached = speciesCache.get(id)
  if (cached) return cached
  const raw = await getJSON<RawSpecies>(`${API}/pokemon-species/${id}`)
  const pickLang = <T extends { language: { name: string } }>(items: T[]) =>
    items.filter((i) => i.language.name === 'es').at(-1) ?? items.filter((i) => i.language.name === 'en').at(-1)
  const genus = pickLang(raw.genera)?.genus ?? ''
  const text = (pickLang(raw.flavor_text_entries)?.flavor_text ?? '').replace(/[\n\f\r]+/g, ' ').replace(/\s+/g, ' ').trim()
  const varieties = (raw.varieties ?? [])
    .filter((v) => v.is_default || SHOWN_FORMS.test(v.pokemon.name))
    .map((v) => ({ id: idFromUrl(v.pokemon.url), name: v.pokemon.name, isDefault: v.is_default }))
  const species = { genus, text, varieties }
  speciesCache.set(id, species)
  return species
}
