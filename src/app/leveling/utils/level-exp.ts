import { COMBAT_RULES } from '../models/combat-rules';

/** EXP que falta do início do nível até o próximo, como o jogo calcula. */
export function expToNextLevel(level: number): number {
  const { quadratic, linear, constant } = COMBAT_RULES.levelExp;
  return quadratic * level * level + linear * level + constant;
}
