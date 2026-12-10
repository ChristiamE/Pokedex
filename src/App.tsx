import { useEffect, useMemo, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { DetailSheet } from './components/DetailSheet'
import { PokemonCard } from './components/PokemonCard'
import { Pokeball, SearchIcon } from './components/icons'
import { useFavorites } from './hooks'
import { getList, getTypeIds } from './lib/api'
import { REGIONS, TYPE_KEYS, typeLabel } from './lib/format'
import type { ListItem } from './lib/types'

const PAGE = 30

type Tab = 'all' | 'fav'
type Sort = 'id' | 'name'

const selectClass =
  'min-w-[8.5rem] flex-1 rounded-full bg-white/85 px-3 py-1.5 text-sm font-extrabold text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink sm:flex-none'

export default function App() {
  const [list, setList] = useState<ListItem[] | null>(null)
  const [listFailed, setListFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<Tab>('all')
  const [region, setRegion] = useState<string>('all')
  const [sort, setSort] = useState<Sort>('id')
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [typeIds, setTypeIds] = useState<{ type: string; ids: Set<number> } | null>(null)
  const [notice, setNotice] = useState('')

  const [visible, setVisible] = useState(PAGE)
  const [selected, setSelected] = useState<number | null>(null)
  const [wobble, setWobble] = useState(false)

  const favorites = useFavorites()
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    let alive = true
    getList()
      .then((l) => alive && setList(l))
      .catch(() => alive && setListFailed(true))
    return () => {
      alive = false
    }
  }, [attempt])

  useEffect(() => {
    if (!typeFilter) return
    let alive = true
    getTypeIds(typeFilter)
      .then((ids) => alive && setTypeIds({ type: typeFilter, ids }))
      .catch(() => {
        if (!alive) return
        setTypeFilter(null)
        setNotice('No se pudo filtrar por tipo. Revisa tu conexión e inténtalo de nuevo.')
      })
    return () => {
      alive = false
    }
  }, [typeFilter])

  const activeTypeIds = typeFilter && typeIds?.type === typeFilter ? typeIds.ids : null
  const typeLoading = typeFilter !== null && activeTypeIds === null

  const filtered = useMemo(() => {
    if (!list) return []
    const q = query.trim().toLowerCase().replace(/^#/, '')
    const range = REGIONS.find((r) => r.key === region) ?? REGIONS[0]
    const out = list.filter((p) => {
      if (tab === 'fav' && !favorites.ids.includes(p.id)) return false
      if (p.id < range.from || p.id > range.to) return false
      if (activeTypeIds && !activeTypeIds.has(p.id)) return false
      if (q) {
        const byNumber = /^\d+$/.test(q) && String(p.id).padStart(4, '0').includes(q.padStart(1, '0'))
        if (!p.name.includes(q) && !byNumber) return false
      }
      return true
    })
    if (sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name))
    else out.sort((a, b) => a.id - b.id)
    return out
  }, [list, query, tab, region, sort, activeTypeIds, favorites.ids])

  const filterKey = [query, tab, region, sort, typeFilter].join('|')
  useEffect(() => {
    setVisible(PAGE)
  }, [filterKey])

  const hasMore = visible < filtered.length
  useEffect(() => {
    if (!sentinel || !hasMore) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisible((v) => v + PAGE)
      },
      { rootMargin: '600px' },
    )
    io.observe(sentinel)
    return () => io.disconnect()
  }, [sentinel, hasMore, visible])

  const ids = useMemo(() => filtered.map((p) => p.id), [filtered])
  const shown = filtered.slice(0, visible)

  const openRandom = () => {
    const pool = ids.length > 0 ? ids : (list?.map((p) => p.id) ?? [])
    if (pool.length === 0) return
    setWobble(true)
    setSelected(pool[Math.floor(Math.random() * pool.length)])
  }

  const clearFilters = () => {
    setQuery('')
    setRegion('all')
    setTypeFilter(null)
    setNotice('')
  }

  const changeType = (t: string | null) => {
    setNotice('')
    setTypeFilter(t)
  }

  const heading = tab === 'fav' ? 'Favoritos' : 'Pokédex'
  const emptyFavorites = tab === 'fav' && favorites.ids.length === 0

  return (
    <div className="min-h-dvh pb-36">
      <div className="mx-auto max-w-5xl px-4">
        <header className="flex flex-wrap items-end justify-between gap-x-3 gap-y-4 pt-6 pb-4">
          <div className="flex items-center gap-3">
            <Pokeball className="size-11 shrink-0" />
            <div>
              <h1 className="text-3xl leading-none font-black text-ink">{heading}</h1>
              <p className="mt-1 text-sm font-bold text-ink-soft" aria-live="polite">
                {list ? `${filtered.length} Pokémon` : 'Cargando…'}
              </p>
            </div>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <label className="sr-only" htmlFor="type">
              Tipo
            </label>
            <select
              id="type"
              value={typeFilter ?? ''}
              onChange={(e) => changeType(e.target.value || null)}
              className={selectClass}
            >
              <option value="">Todos los tipos</option>
              {TYPE_KEYS.map((t) => (
                <option key={t} value={t}>
                  {typeLabel(t)}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="region">
              Región
            </label>
            <select id="region" value={region} onChange={(e) => setRegion(e.target.value)} className={selectClass}>
              {REGIONS.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="sort">
              Ordenar por
            </label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectClass}>
              <option value="id">Por número</option>
              <option value="name">Por nombre</option>
            </select>
          </div>
        </header>

        <div className="sticky top-0 z-20 -mx-4 bg-gradient-to-b from-mint via-mint/95 to-mint/0 px-4 pt-2 pb-3">
          <div className="relative">
            <label className="sr-only" htmlFor="search">
              Buscar por nombre o número
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
            <input
              id="search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca por nombre o número"
              autoComplete="off"
              className="w-full rounded-full bg-white py-3 pr-4 pl-12 text-base font-bold text-ink shadow-[0_5px_0_rgb(20_82_79/0.09),0_10px_22px_rgb(20_82_79/0.10)] outline-none placeholder:text-ink/40 focus-visible:ring-3 focus-visible:ring-ink"
            />
          </div>
        </div>

        {notice && (
          <p role="alert" className="mt-3 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-go-red">
            {notice}
          </p>
        )}

        <main className="mt-4">
          {listFailed ? (
            <Message
              title="No se pudo cargar la Pokédex"
              text="Revisa tu conexión a internet e inténtalo otra vez."
              action="Reintentar"
              onAction={() => {
                setListFailed(false)
                setAttempt((a) => a + 1)
              }}
            />
          ) : !list || typeLoading ? (
            <div className="grid place-items-center py-24" role="status" aria-label="Cargando">
              <Pokeball className="size-16 motion-safe:animate-spin" />
            </div>
          ) : emptyFavorites ? (
            <Message
              title="Aún no tienes favoritos"
              text="Toca el corazón de un Pokémon para guardarlo aquí."
              action="Ver la Pokédex"
              onAction={() => setTab('all')}
            />
          ) : filtered.length === 0 ? (
            <Message
              title="No hay Pokémon con esos filtros"
              text={
                typeFilter
                  ? `Prueba otra búsqueda o quita el tipo ${typeLabel(typeFilter)}.`
                  : 'Prueba con otro nombre o número.'
              }
              action="Limpiar filtros"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
                {shown.map((p) => (
                  <PokemonCard
                    key={p.id}
                    id={p.id}
                    fav={favorites.has(p.id)}
                    onOpen={setSelected}
                    onToggleFav={favorites.toggle}
                  />
                ))}
              </div>
              {hasMore && <div ref={setSentinel} className="h-16" aria-hidden="true" />}
            </>
          )}
        </main>
      </div>

      <BottomNav
        tab={tab}
        favCount={favorites.ids.length}
        wobble={wobble}
        onTab={setTab}
        onRandom={openRandom}
        onWobbleEnd={() => setWobble(false)}
      />

      {selected !== null && (
        <DetailSheet
          id={selected}
          ids={ids}
          fav={favorites.has(selected)}
          onToggleFav={() => favorites.toggle(selected)}
          onClose={() => setSelected(null)}
          onNavigate={setSelected}
        />
      )}
    </div>
  )
}

function Message({
  title,
  text,
  action,
  onAction,
}: {
  title: string
  text: string
  action: string
  onAction: () => void
}) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 rounded-[1.75rem] bg-white px-6 py-10 text-center shadow-[0_5px_0_rgb(20_82_79/0.09),0_12px_24px_rgb(20_82_79/0.10)]">
      <Pokeball className="size-12" />
      <h2 className="mt-2 text-lg font-black text-ink">{title}</h2>
      <p className="text-sm font-semibold text-ink-soft">{text}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-3 rounded-full bg-ink px-6 py-2.5 text-sm font-extrabold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {action}
      </button>
    </div>
  )
}
