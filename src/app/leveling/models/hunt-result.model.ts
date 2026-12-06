import { SegmentOption } from '../../shared/components/segmented-control/segmented-control.component';
import { LevelingHunt, LevelingMove, LevelingSpecies, Stats } from './leveling-dataset.model';

/** Golpe que o Pokémon usa na hunt, já com a recarga do jogo. */
export interface ActiveMove extends LevelingMove {
  id: string;
  cooldownMs: number;
}

/** Lado da luta: o Pokémon do jogador ou um selvagem. */
export interface Fighter {
  level: number;
  types: string[];
  stats: Stats;
}

export interface Attacker extends Fighter {
  moves: ActiveMove[];
}

export interface Defender extends Fighter {
  hp: number;
}

/** Hits para matar usando só uma habilidade, nos dois extremos do fator aleatório. */
export interface SkillHits {
  move: ActiveMove;
  effectiveness: number;
  hitsMin: number;
  hitsMax: number;
}

/** Resultado de uma luta simulada até o selvagem cair. */
export interface KillSimulation {
  hits: number;
  /** Do primeiro hit até o próximo ataque depois do abate. */
  timeMs: number;
  /** Golpe mais usado na luta e a efetividade dele contra o selvagem. */
  mainMove: ActiveMove;
  mainEffectiveness: number;
}

/** Várias lutas seguidas na mesma hunt, com a recarga dos golpes passando de uma para a outra. */
export interface HuntSimulation {
  hitsMin: number;
  hitsMax: number;
  /** Tempo médio por abate, do 1º hit de uma luta ao 1º hit da seguinte. */
  killTimeMs: number;
  /** Golpe mais usado nas lutas e a efetividade dele contra o selvagem. */
  mainMove: ActiveMove;
  mainEffectiveness: number;
}

/** Ritmo de abates numa hunt (sem arredondar) no pior fator aleatório, com lutas seguidas. */
export interface KillRate {
  killsPerHour: number;
  /** Mais hits que uma luta leva, contando quando o próximo selvagem já está ao alcance. */
  hitsMax: number;
  mainMove: ActiveMove;
  mainEffectiveness: number;
}

/** Uma linha do ranking de hunts. */
export interface HuntResult {
  hunt: LevelingHunt;
  wild: LevelingSpecies;
  wildHp: number;
  hitsMin: number;
  hitsMax: number;
  mainMove: ActiveMove;
  mainEffectiveness: number;
  skills: SkillHits[];
  killsPerHour: number;
  expPerKill: number;
  expPerKillVip: number;
  expPerHour: number;
  expPerHourVip: number;
  goldPerKill: number;
  goldPerHour: number;
}

export type HuntSortId = 'exp' | 'hits' | 'kills' | 'gold';

export const HUNT_SORT_OPTIONS: readonly SegmentOption<HuntSortId>[] = [
  { value: 'exp', label: 'Maior EXP/h' },
  { value: 'hits', label: 'Menos hits' },
  { value: 'kills', label: 'Mais abates/h' },
  { value: 'gold', label: 'Mais gold/h' },
];

/** Texto do critério no destaque do melhor lugar. */
export const HUNT_SORT_LABELS: Record<HuntSortId, string> = {
  exp: 'maior EXP por hora',
  hits: 'menos hits',
  kills: 'mais abates por hora',
  gold: 'mais gold por hora',
};

/** Valor vazio = todas as regiões. */
export type RegionFilter = '' | 'Kanto' | 'Johto' | 'Hoenn' | 'Sinnoh' | 'Unova';

export const REGION_OPTIONS: readonly SegmentOption<RegionFilter>[] = [
  { value: '', label: 'Todas' },
  { value: 'Kanto', label: 'Kanto' },
  { value: 'Johto', label: 'Johto Nv. 150' },
  { value: 'Hoenn', label: 'Hoenn Nv. 300' },
  { value: 'Sinnoh', label: 'Sinnoh Nv. 600' },
  { value: 'Unova', label: 'Unova Nv. 900' },
];
