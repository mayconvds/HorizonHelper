/** Os seis atributos do jogo, na ordem da tela do Pokémon. */
export const STAT_IDS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const;

export type StatId = (typeof STAT_IDS)[number];

export type Stats = Record<StatId, number>;

/** Golpe aprendido por uma espécie: nível em que aprende e recarga base do jogo. */
export interface LearnedMove {
  move: string;
  level: number;
  cooldownMs: number;
}

export interface LevelingSpecies {
  id: number;
  name: string;
  /** Mesmo slug da folha de sprites do ranking. */
  slug: string;
  /** Tipos em pt-BR, como no resto do site. */
  types: string[];
  base: Stats;
  /** Nível em que a espécie nasce na hunt ("Nível do selvagem" na página da espécie). */
  huntLevel: number;
  learnset: LearnedMove[];
}

export type MoveCategory = 'PHYSICAL' | 'SPECIAL' | 'STATUS';

export interface LevelingMove {
  name: string;
  type: string;
  category: MoveCategory;
  power: number;
}

export interface LevelingHunt {
  id: string;
  name: string;
  /** Região do mapa do jogo: Kanto, Johto, Hoenn, Sinnoh ou Unova. */
  region: string;
  /** Nível de treinador que libera a hunt. */
  unlockLevel: number;
  speciesId: number;
  expPerKill: number;
}

/** Conteúdo de `public/data/leveling.json`, gerado por `tools/data/export-leveling.mjs`. */
export interface LevelingDataset {
  species: LevelingSpecies[];
  moves: Record<string, LevelingMove>;
  hunts: LevelingHunt[];
  /** Multiplicador cru do jogo: `typeChart[ataque][defensor]`; ausente vale 1. */
  typeChart: Record<string, Record<string, number>>;
}
