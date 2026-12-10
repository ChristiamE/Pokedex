import { GridIcon, HeartIcon, Pokeball } from './icons'

interface Props {
  tab: 'all' | 'fav'
  favCount: number
  wobble: boolean
  onTab: (tab: 'all' | 'fav') => void
  onRandom: () => void
  onWobbleEnd: () => void
}

const item =
  'flex flex-col items-center gap-0.5 rounded-2xl px-4 py-1.5 text-xs font-extrabold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink'

export function BottomNav({ tab, favCount, wobble, onTab, onRandom, onWobbleEnd }: Props) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-30 rounded-t-[1.75rem] bg-white shadow-[0_-8px_30px_rgb(20_82_79/0.14)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid max-w-md grid-cols-3 items-end px-6 pt-2 pb-2">
        <button
          type="button"
          onClick={() => onTab('all')}
          aria-current={tab === 'all' ? 'page' : undefined}
          className={`${item} justify-self-start ${tab === 'all' ? 'text-ink' : 'text-ink/45'}`}
        >
          <GridIcon className="size-6" />
          Pokédex
        </button>

        <button
          type="button"
          onClick={onRandom}
          aria-label="Abrir un Pokémon al azar"
          className="-mt-9 justify-self-center rounded-full bg-white p-2 shadow-[0_6px_16px_rgb(20_82_79/0.25)] transition-transform active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span className={`block ${wobble ? 'animate-[wobble_0.6s_ease]' : ''}`} onAnimationEnd={onWobbleEnd}>
            <Pokeball className="size-16" />
          </span>
          <span className="sr-only">Al azar</span>
        </button>

        <button
          type="button"
          onClick={() => onTab('fav')}
          aria-current={tab === 'fav' ? 'page' : undefined}
          className={`${item} relative justify-self-end ${tab === 'fav' ? 'text-ink' : 'text-ink/45'}`}
        >
          <HeartIcon className="size-6" filled={tab === 'fav'} />
          Favoritos
          {favCount > 0 && (
            <span className="absolute top-0 right-2 grid min-w-5 place-items-center rounded-full bg-go-red px-1 text-[0.65rem] leading-5 font-black text-white">
              {favCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  )
}
