/** Aba aberta quando a URL não indica nenhuma. */
export const DEFAULT_GROUP_ID = 'geral';
/** Aba que junta todos os Pokémon em evolução final. */
export const ALL_GROUP_ID = 'geral';
/** Aba com o campeão de cada tipo pela nota de combate. */
export const BEST_GROUP_ID = 'melhor';

/** Golpe de dano, como a Pokepedia lista. */
export interface MoveData {
  level: number;
  name: string;
  type: string;
  category: string;
  power: number;
  /** Recarga já formatada pelo site, ex.: `2,3 s`. */
  cooldown: string;
  range: string;
}

/** Parcela do dano de um golpe na simulação de combate. */
export interface MoveUsageData {
  name: string;
  uses: number;
  damagePerSecond: number;
}

/** Um Pokémon dentro de uma aba. O mesmo Pokémon aparece uma vez em cada aba em que entra. */
export interface PokemonEntryData {
  groupId: string;
  slug: string;
  name: string;
  types: string[];
  rarity: string;
  /** Nomes das formas anteriores; vazio quando o Pokémon não evolui de ninguém. */
  ancestors: string[];
  description: string;
  moves: MoveData[];
  /** Dano médio por segundo na simulação de 5 minutos. */
  combatScore: number;
  moveUsage: MoveUsageData[];
  attack: number;
  specialAttack: number;
  /** Tipo que o Pokémon representa na aba "Melhor por tipo"; null nas outras abas. */
  featuredType: string | null;
}

export interface RankingGroupData {
  id: string;
  title: string;
  /** Adjetivo usado no título, ex.: `de gelo`. */
  adjective: string;
  /** Total de Pokémon do tipo na Pokepedia, contando formas intermediárias. */
  speciesCount: number;
  intermediates: string[];
}

export interface EvolutionStoneData {
  count: number;
  name: string;
  /** Nome do arquivo em `icons/stones/`, sem extensão. */
  icon: string;
}

/** Estágio da linha evolutiva; `level` é null na forma inicial. */
export interface EvolutionStepData {
  slug: string;
  level: number | null;
  stones: EvolutionStoneData[];
}

export interface SpeciesData {
  name: string;
  types: string[];
  wildLevel: number | null;
}

/** Contrato de `public/data/ranking.json`, gerado por `tools/data/export-dataset.mjs`. */
export interface RankingDataset {
  groups: RankingGroupData[];
  pokemon: PokemonEntryData[];
  /** Posição de cada sprite na folha `sprites/sheet.png`. */
  spriteIndex: Record<string, number>;
  /** Linha evolutiva até o Pokémon da chave; vazia quando ele não evolui. */
  evolutionChains: Record<string, EvolutionStepData[]>;
  species: Record<string, SpeciesData>;
  /** Nome do arquivo em `icons/types/` para cada tipo. */
  typeIcons: Record<string, string>;
}
