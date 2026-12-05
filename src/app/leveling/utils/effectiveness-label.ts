import { formatDecimal } from '../../shared/utils/text-format';

export type EffectivenessTone = 'super' | 'neutral' | 'weak' | 'immune';

/** Abaixo deste multiplicador o golpe é tratado como quase imune (imunidade vale 0,25 ÷ 1,5). */
const NEAR_IMMUNE = 0.2;

/** Texto e tom de um multiplicador de tipo já amplificado: "Super efetivo ×2,5". */
export function effectivenessLabel(value: number): { text: string; tone: EffectivenessTone } {
  const multiplier = `×${formatDecimal(Math.round(value * 100) / 100)}`;
  if (value > 1) {
    return { text: `Super efetivo ${multiplier}`, tone: 'super' };
  }
  if (value < NEAR_IMMUNE) {
    return { text: `Quase imune ${multiplier}`, tone: 'immune' };
  }
  if (value < 1) {
    return { text: `Pouco efetivo ${multiplier}`, tone: 'weak' };
  }
  return { text: 'Neutro', tone: 'neutral' };
}
