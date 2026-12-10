export interface ListItem {
  id: number
  name: string
}

export interface Stat {
  key: string
  value: number
}

export interface Pokemon {
  id: number
  name: string
  types: string[]
  height: number
  weight: number
  stats: Stat[]
  abilities: string[]
  hp: number
}

export interface Variety {
  id: number
  name: string
  isDefault: boolean
}

export interface Species {
  genus: string
  text: string
  varieties: Variety[]
}
