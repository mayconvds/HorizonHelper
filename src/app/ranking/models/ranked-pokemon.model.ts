import {
  MoveData,
  PokemonEntryData,
  RankingGroupData,
} from '../../core/models/ranking-dataset.model';
import { MetricId } from './metric.model';

/** Pokémon de uma aba com todas as medidas já calculadas. */
export interface RankedPokemon {
  entry: PokemonEntryData;
  /** Id único na página (o mesmo Pokémon pode aparecer duas vezes em "Melhor por tipo"). */
  key: string;
  /** Até 16 golpes mais fortes, que o jogo usa em combate, do mais forte ao mais fraco. */
  usedMoves: MoveData[];
  /** Golpes além dos 16, descartados pelo jogo. */
  cutMoves: MoveData[];
  /** Tipo cujos golpes contam em "Só golpes do tipo" (na aba Geral, os do próprio Pokémon). */
  sameTypeLabel: string;
  sameTypeMoves: MoveData[];
  strongestMove: MoveData;
  /** Nível em que o último dos golpes usados é liberado. */
  fullLevel: number;
  metrics: Record<MetricId, number>;
}

/** Aba com seus Pokémon calculados e o ranking padrão (soma; nota de combate em "Melhor por tipo"). */
export interface RankingGroupView {
  data: RankingGroupData;
  members: RankedPokemon[];
  /** Do pior ao melhor pelo critério padrão da aba. */
  defaultRanking: RankedPokemon[];
}

/** Bloco de uma barra: um golpe ou a parte do dano de um golpe. */
export interface BarSegment {
  widthPercent: number;
  /** Tipo do golpe; null para o bloco único da média. */
  type: string | null;
  move: MoveData | null;
}
