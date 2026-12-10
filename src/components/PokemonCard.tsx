import { usePokemon } from '../hooks'
import { artUrl, colorOf, dexNumber, prettyName, tint } from '../lib/format'
import { HeartIcon } from './icons'

interface Props {
  id: number
  fav: boolean
  onOpen: (id: number) => void
  onToggleFav: (id: number) => void
}

export function PokemonCard({ id, fav, onOpen, onToggleFav }: Props) {
  const { pokemon, failed, retry } = usePokemon(id)

  if (!pokemon) {
    return failed ? (
      <button
        type="button"
        onClick={retry}
        className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-1 rounded-[1.75rem] bg-white/70 p-4 text-center text-sm font-bold text-ink-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        No se pudo cargar
        <span className="text-ink underline">Reintentar</span>
      </button>
    ) : (
      <div className="aspect-[3/4] w-full animate-pulse rounded-[1.75rem] bg-white/60" aria-hidden="true" />
    )
  }

  const main = colorOf(pokemon.types[0])
  const name = prettyName(pokemon.name)

  return (
    <article className="relative">
      <button
        type="button"
        onClick={() => onOpen(id)}
        aria-label={`${name}, ${dexNumber(id)}`}
        className="flex w-full flex-col rounded-[1.75rem] bg-white p-3 text-left shadow-[0_5px_0_rgb(20_82_79/0.09),0_12px_24px_rgb(20_82_79/0.10)] transition-transform active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span
          className="relative block aspect-square w-full rounded-full"
          style={{ background: `radial-gradient(circle at 50% 38%, ${tint(main, 18)}, ${tint(main, 46)})` }}
        >
          <img
            src={artUrl(id)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-[-3%] h-[106%] w-[106%] object-contain drop-shadow-[0_6px_5px_rgb(0_0_0/0.18)]"
          />
        </span>

        <span className="mt-3 block truncate px-1 text-base font-extrabold text-ink">{name}</span>
        <span className="flex items-center justify-between px-1 pt-0.5">
          <span className="text-xs font-bold text-ink-soft">{dexNumber(id)}</span>
          <span className="flex gap-1" aria-hidden="true">
            {pokemon.types.map((t) => (
              <span key={t} className="size-3 rounded-full" style={{ background: colorOf(t) }} />
            ))}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => onToggleFav(id)}
        aria-pressed={fav}
        aria-label={fav ? `Quitar a ${name} de favoritos` : `Guardar a ${name} en favoritos`}
        className={`absolute top-2.5 right-2.5 grid size-9 place-items-center rounded-full transition-colors focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-ink ${
          fav ? 'text-go-red' : 'text-ink/35 hover:text-go-red/70'
        }`}
      >
        <HeartIcon className="size-6" filled={fav} />
      </button>
    </article>
  )
}
