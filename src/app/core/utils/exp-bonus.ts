import { EXP_BONUS_ROTATION, ExpBonusDay } from '../models/exp-bonus.model';

const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = 60_000;

/**
 * Dia da rotação que vale numa data, pela hora local do aparelho.
 *
 * @param date Qualquer momento do dia.
 * @returns O dia da rotação, com os tipos que ganham o bônus.
 */
export function expBonusDayOf(date: Date): ExpBonusDay {
  return EXP_BONUS_ROTATION.find((day) => day.weekday === date.getDay())!;
}

/** Dia da rotação que vale amanhã. */
export function nextExpBonusDay(date: Date): ExpBonusDay {
  return expBonusDayOf(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1));
}

/** Dia em que um tipo ganha o bônus; cada tipo aparece em um dia só. */
export function expBonusDayOfType(type: string): ExpBonusDay | undefined {
  return EXP_BONUS_ROTATION.find((day) => day.types.includes(type));
}

/**
 * Tempo até a troca, à meia-noite local, arredondado para cima em minutos: "1 h 47 min", "5 min".
 *
 * @param now O momento atual.
 */
export function timeUntilBonusChange(now: Date): string {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const minutes = Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / MS_PER_MINUTE));
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  return hours ? `${hours} h ${minutes % MINUTES_PER_HOUR} min` : `${minutes} min`;
}
