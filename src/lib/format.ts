export const TYPE_COLORS: Record<string, string> = {
  normal: '#A8A77A',
  fire: '#EE8130',
  water: '#4F8FF0',
  electric: '#F2C814',
  grass: '#6CC240',
  ice: '#6FCFCB',
  fighting: '#C22E28',
  poison: '#A33EA1',
  ground: '#D9B455',
  flying: '#9B85F0',
  psychic: '#F95587',
  bug: '#A6B91A',
  rock: '#B6A136',
  ghost: '#735797',
  dragon: '#6F35FC',
  dark: '#705746',
  steel: '#A9A9C4',
  fairy: '#E07AAE',
}

export const TYPE_ES: Record<string, string> = {
  normal: 'Normal',
  fire: 'Fuego',
  water: 'Agua',
  electric: 'Eléctrico',
  grass: 'Planta',
  ice: 'Hielo',
  fighting: 'Lucha',
  poison: 'Veneno',
  ground: 'Tierra',
  flying: 'Volador',
  psychic: 'Psíquico',
  bug: 'Bicho',
  rock: 'Roca',
  ghost: 'Fantasma',
  dragon: 'Dragón',
  dark: 'Siniestro',
  steel: 'Acero',
  fairy: 'Hada',
}

export const TYPE_KEYS = Object.keys(TYPE_COLORS)

export const STAT_LABELS: Record<string, string> = {
  hp: 'PS',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'At. esp.',
  'special-defense': 'Def. esp.',
  speed: 'Velocidad',
}

export const REGIONS = [
  { key: 'all', label: 'Todas las regiones', from: 1, to: 99999 },
  { key: 'kanto', label: 'Kanto', from: 1, to: 151 },
  { key: 'johto', label: 'Johto', from: 152, to: 251 },
  { key: 'hoenn', label: 'Hoenn', from: 252, to: 386 },
  { key: 'sinnoh', label: 'Sinnoh', from: 387, to: 493 },
  { key: 'teselia', label: 'Teselia', from: 494, to: 649 },
  { key: 'kalos', label: 'Kalos', from: 650, to: 721 },
  { key: 'alola', label: 'Alola', from: 722, to: 809 },
  { key: 'galar', label: 'Galar', from: 810, to: 905 },
  { key: 'paldea', label: 'Paldea', from: 906, to: 1025 },
] as const

export const colorOf = (type?: string): string => TYPE_COLORS[type ?? 'normal'] ?? TYPE_COLORS.normal
export const typeLabel = (type: string): string => TYPE_ES[type] ?? type
export const formLabel = (name: string, isDefault: boolean): string => {
  if (isDefault) return 'Normal'
  const m = name.match(/-(mega|gmax|alola|galar|hisui|paldea)(-|$)/)
  if (!m || m.index === undefined) return prettyName(name)
  return prettyName(name.slice(m.index + 1)).replace('Gmax', 'Gigantamax')
}
export const dexNumber = (id: number): string => `#${String(id).padStart(4, '0')}`
export const prettyName = (name: string): string =>
  name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
export const tint = (color: string, pct: number): string => `color-mix(in srgb, ${color} ${pct}%, white)`

const ART = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'
export const artUrl = (id: number, shiny = false): string => `${ART}/${shiny ? 'shiny/' : ''}${id}.png`
