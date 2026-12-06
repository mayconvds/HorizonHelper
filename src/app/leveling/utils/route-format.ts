import { formatDecimal, formatFixed } from '../../shared/utils/text-format';
import { COMBAT_RULES } from '../models/combat-rules';
import { HitRange } from '../models/leveling-route.model';

const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const THOUSAND = 1_000;
const MILLION = 1_000_000;

/** Fator do VIP: divide os tempos e multiplica o EXP/h do roteiro. */
export function vipFactor(vip: boolean): number {
  return vip ? COMBAT_RULES.vipExpMultiplier : 1;
}

/** Tempo de hunt: menos de 1 hora em minutos (`18 min`), senão em horas inteiras (`12.508 h`). */
export function formatHours(hours: number): string {
  if (hours < 1) {
    return `${Math.max(1, Math.round(hours * MINUTES_PER_HOUR))} min`;
  }
  return `${formatDecimal(Math.round(hours))} h`;
}

/** Horas em dias inteiros, para o "≈ N dias" ao lado dos totais. */
export function formatDays(hours: number): string {
  return formatDecimal(Math.round(hours / HOURS_PER_DAY));
}

/** EXP por hora curto: em milhares (`21 mil`) ou, a partir de 1 milhão, em milhões (`3,40 mi`). */
export function formatExpRate(expPerHour: number): string {
  const thousands = Math.round(expPerHour / THOUSAND);
  if (thousands < THOUSAND) {
    return `${formatDecimal(thousands)} mil`;
  }
  return `${formatFixed(expPerHour / MILLION, 2)} mi`;
}

/** Hits como na coluna do ranking: `3` ou `2–3`. */
export function formatHitRange({ min, max }: HitRange): string {
  return min === max ? `${min}` : `${min}–${max}`;
}

/** Ganho da troca em pontos percentuais inteiros: `0,2` → `20`. */
export function gainPercent(gain: number): number {
  return Math.round(gain * 100);
}
