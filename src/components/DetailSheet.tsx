import { useEffect, useState } from 'react'
import { usePokemon, useSpecies } from '../hooks'
import {
  STAT_LABELS,
  artUrl,
  colorOf,
  dexNumber,
  formLabel,
  prettyName,
  tint,
  typeLabel,
} from '../lib/format'
import { ChevronIcon, CloseIcon, HeartIcon, Pokeball, SparkleIcon } from './icons'

interface Props {
  id: number
  ids: number[]
  fav: boolean
  onToggleFav: () => void
  onClose: () => void
  onNavigate: (id: number) => void
}

const roundBtn =
  'grid size-11 place-items-center rounded-full bg-white/80 text-ink shadow-[0_3px_10px_rgb(20_82_79/0.18)] transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink'

export function DetailSheet({ id, ids, fav, onToggleFav, onClose, onNavigate }: Props) {
  const { species } = useSpecies(id)
  const [formState, setFormState] = useState<{ id: number; formId: number | null }>({ id, formId: null })
  const activeId = formState.id === id && formState.formId !== null ? formState.formId : id

  const { pokemon, failed, retry } = usePokemon(activeId)
  const [shinyState, setShinyState] = useState<{ id: number; on: boolean }>({ id: activeId, on: false })
  const shiny = shinyState.id === activeId && shinyState.on

  const idx = ids.indexOf(id)
  const prev = idx > 0 ? ids[idx - 1] : null
  const next = idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && prev) onNavigate(prev)
      if (e.key === 'ArrowRight' && next) onNavigate(next)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, onNavigate, prev, next])

  const main = colorOf(pokemon?.types[0])
  const name = pokemon ? prettyName(pokemon.name) : ''

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Cerrar detalle"
        onClick={onClose}
        className="absolute inset-0 animate-[fade_0.2s_ease-out] bg-ink/55 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={name ? `Detalle de ${name}` : 'Detalle del Pokémon'}
        className="relative flex max-h-dvh w-full animate-[sheet_0.28s_ease-out] flex-col overflow-hidden bg-white sm:max-h-[92dvh] sm:max-w-md sm:rounded-[2rem]"
      >
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Zona superior: PC, arco y Pokémon */}
          <div
            className="relative h-[330px] shrink-0"
            style={{ background: `linear-gradient(180deg, ${tint(main, 58)} 0%, ${tint(main, 22)} 100%)` }}
          >
            <div className="absolute top-[34px] left-1/2 size-[270px] -translate-x-1/2 rounded-full bg-white/25" aria-hidden="true" />

            <div className="absolute top-4 right-4 left-4 flex justify-between">
              <button
                type="button"
                onClick={() => setShinyState({ id: activeId, on: !shiny })}
                aria-pressed={shiny}
                aria-label="Ver versión shiny"
                className={`${roundBtn} ${shiny ? 'text-amber-500' : ''}`}
              >
                <SparkleIcon className="size-6" filled={shiny} />
              </button>
              <button
                type="button"
                onClick={onToggleFav}
                aria-pressed={fav}
                aria-label={fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                className={`${roundBtn} ${fav ? 'text-go-red' : ''}`}
              >
                <HeartIcon className="size-6" filled={fav} />
              </button>
            </div>

            {pokemon ? (
              <>
                <div
                  className="absolute top-[268px] left-1/2 h-7 w-56 -translate-x-1/2 rounded-[50%] bg-white/55"
                  aria-hidden="true"
                />
                <img
                  key={`${activeId}-${shiny}`}
                  src={artUrl(activeId, shiny)}
                  alt={`${name}${shiny ? ' shiny' : ''}`}
                  decoding="async"
                  className="absolute top-[52px] left-1/2 size-[230px] -translate-x-1/2 object-contain drop-shadow-[0_10px_8px_rgb(0_0_0/0.2)]"
                />
              </>
            ) : failed ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center font-bold text-ink">
                No se pudo cargar este Pokémon.
                <button
                  type="button"
                  onClick={retry}
                  className="rounded-full bg-white px-5 py-2 text-sm font-extrabold shadow focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <div className="absolute inset-0 grid place-items-center" role="status" aria-label="Cargando">
                <Pokeball className="size-14 motion-safe:animate-spin" />
              </div>
            )}

            {prev !== null && (
              <button
                type="button"
                onClick={() => onNavigate(prev)}
                aria-label="Pokémon anterior"
                className={`${roundBtn} absolute top-[140px] left-3 size-10`}
              >
                <ChevronIcon dir="left" className="size-5" />
              </button>
            )}
            {next !== null && (
              <button
                type="button"
                onClick={() => onNavigate(next)}
                aria-label="Pokémon siguiente"
                className={`${roundBtn} absolute top-[140px] right-3 size-10`}
              >
                <ChevronIcon className="size-5" />
              </button>
            )}
          </div>

          {/* Panel blanco con los datos */}
          {pokemon && (
            <div className="relative -mt-8 rounded-t-[2rem] bg-white px-6 pt-7 pb-32">
              <h2 className="text-center text-[1.75rem] leading-tight font-black text-ink">{name}</h2>
              <p className="flex justify-center gap-3 text-sm font-bold text-ink-soft">
                <span>{dexNumber(id)}</span>
                {species?.genus && <span>{species.genus}</span>}
              </p>

              {species && species.varieties.length > 1 && (
                <div role="group" aria-label="Formas" className="mt-4 flex flex-wrap justify-center gap-2">
                  {species.varieties.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={activeId === v.id}
                      onClick={() => setFormState({ id, formId: v.isDefault ? null : v.id })}
                      className={`rounded-full px-3 py-1 text-sm font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                        activeId === v.id ? 'bg-ink text-white' : 'bg-slate-100 text-ink'
                      }`}
                    >
                      {formLabel(v.name, v.isDefault)}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-col items-center gap-1.5">
                <div className="h-3 w-48 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-full rounded-full bg-hp" />
                </div>
                <p className="text-sm font-extrabold text-ink">
                  PS {pokemon.hp} / {pokemon.hp}
                </p>
              </div>

              <dl className="mt-5 grid grid-cols-3 items-start border-y-2 border-slate-100 py-4 text-center">
                <div>
                  <dd className="text-lg font-black text-ink">{(pokemon.weight / 10).toFixed(1)} kg</dd>
                  <dt className="text-xs font-bold text-ink-soft">Peso</dt>
                </div>
                <div className="border-x-2 border-slate-100">
                  <dd className="flex flex-col items-center gap-1">
                    {pokemon.types.map((t) => (
                      <span
                        key={t}
                        className="rounded-full px-3 py-0.5 text-sm font-extrabold text-white"
                        style={{ background: colorOf(t) }}
                      >
                        {typeLabel(t)}
                      </span>
                    ))}
                  </dd>
                  <dt className="mt-1 text-xs font-bold text-ink-soft">Tipo</dt>
                </div>
                <div>
                  <dd className="text-lg font-black text-ink">{(pokemon.height / 10).toFixed(1)} m</dd>
                  <dt className="text-xs font-bold text-ink-soft">Altura</dt>
                </div>
              </dl>

              {species?.text && <p className="mt-5 text-[0.95rem] leading-relaxed font-semibold text-ink/85">{species.text}</p>}

              <h3 className="mt-6 text-base font-black text-ink">Estadísticas base</h3>
              <ul className="mt-3 space-y-2.5">
                {pokemon.stats.map((s) => (
                  <li key={s.key} className="grid grid-cols-[5.5rem_2.25rem_1fr] items-center gap-2 text-sm">
                    <span className="font-bold text-ink-soft">{STAT_LABELS[s.key] ?? s.key}</span>
                    <span className="text-right font-black text-ink">{s.value}</span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className="block h-full rounded-full"
                        style={{ width: `${Math.min((s.value / 180) * 100, 100)}%`, background: main }}
                      />
                    </span>
                  </li>
                ))}
              </ul>

              <h3 className="mt-6 text-base font-black text-ink">Habilidades</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {pokemon.abilities.map((a) => (
                  <li key={a} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-ink">
                    {prettyName(a)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Botón de cierre redondo al pie, como en Pokémon GO */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute bottom-5 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-white text-hp shadow-[0_6px_18px_rgb(20_82_79/0.3)] transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <CloseIcon className="size-7" />
        </button>
      </div>
    </div>
  )
}
