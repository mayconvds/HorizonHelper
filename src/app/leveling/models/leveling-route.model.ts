import { LevelingDataset, LevelingHunt, LevelingSpecies } from './leveling-dataset.model';
import { PokemonSetup } from './pokemon-setup.model';

/** Regras aprovadas no protótipo; mexer aqui muda o roteiro inteiro (e os testes que citam os números). */
export const ROUTE_RULES = {
  maxLevel: 2000,
  /** R4: a nova hunt precisa render pelo menos 5% a mais... */
  minSwitchGain: 0.05,
  /** ...também na média dos próximos 10 níveis. */
  lookaheadLevels: 10,
  /** R5: etapas menores que isso são absorvidas. */
  minStageLevels: 5,
  /** 1ª passada: ranking completo a cada 10 níveis e nos níveis que liberam hunts. */
  sampleStep: 10,
  /** Hunts que chegam a 80% da melhor numa amostra viram candidatas nos níveis vizinhos. */
  candidateShare: 0.8,
  /** Níveis calculados antes de devolver a vez ao navegador. */
  levelsPerChunk: 25,
  /** R9: espera depois da última mudança no formulário. */
  debounceMs: 300,
  /** R8: duração do slide. */
  slideMs: 200,
} as const;

/** O que define um roteiro. O nível do Pokémon fica de fora (R3). */
export interface RouteRequest {
  dataset: LevelingDataset;
  species: LevelingSpecies;
  setup: PokemonSetup;
  trainerLevel: number;
  /** Habilidade usada sozinha; vazio = rotação do jogo. */
  skillId: string;
}

/** Menos e mais hits por selvagem, como a coluna de hits do ranking. */
export interface HitRange {
  min: number;
  max: number;
}

/**
 * Nível no meio de uma etapa em que os hits na hunt dela mudam: por um golpe novo que o jogo passa
 * a usar ou porque o dano sobe com o nível.
 */
export interface RouteHitChange {
  level: number;
  /** Golpes aprendidos nesse nível que causam a mudança; vazio = dano maior com o nível. */
  moves: string[];
  hitsBefore: HitRange;
  hitsAfter: HitRange;
}

/** Uma etapa: a mesma hunt de `fromLevel` até `toLevel`. */
export interface RouteStage {
  hunt: LevelingHunt;
  wild: LevelingSpecies;
  fromLevel: number;
  toLevel: number;
  expPerHourStart: number;
  expPerHourEnd: number;
  /** Gold por hora (drops vendidos, sem Adupoke) no primeiro e no último nível da etapa. */
  goldPerHourStart: number;
  goldPerHourEnd: number;
  /** Gold somado de todos os abates da etapa. */
  goldTotal: number;
  hitsStart: number;
  hitsEnd: number;
  /** Horas de hunt (sem VIP) para sair de `fromLevel` e chegar a `toLevel + 1`. */
  hours: number;
  /** Ganho de EXP/h sobre a hunt anterior no nível da troca; null na primeira etapa. */
  switchGain: number | null;
  /** Níveis dentro da etapa em que os hits mudam, do menor ao maior. */
  hitChanges: RouteHitChange[];
}

export interface LevelingRoute {
  stages: RouteStage[];
  totalHours: number;
  /** Menor nível de liberação de cada região (para R7 e as marcas da linha do tempo). */
  regionUnlocks: Record<string, number>;
}
