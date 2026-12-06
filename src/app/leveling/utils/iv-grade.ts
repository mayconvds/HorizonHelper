import { IV_VERDICTS, IvVerdict, STAT_GRADES, StatGrade } from '../models/iv-grade-rules';
import { STAT_IDS, StatId, Stats } from '../models/leveling-dataset.model';

/** Nota de um atributo pelo IV dele, como na análise do jogo. */
export function statGrade(iv: number): StatGrade {
  return STAT_GRADES.find((grade) => iv >= grade.minIv) ?? STAT_GRADES.at(-1)!;
}

/** Veredito pelo IV total, com `share` = IV total ÷ IV máximo (entre 0 e 1). */
export function ivVerdict(ivTotal: number, maxIvTotal: number): IvVerdict & { share: number } {
  const share = Math.min(1, Math.max(0, ivTotal / maxIvTotal));
  const verdict = IV_VERDICTS.find((entry) => share >= entry.minShare) ?? IV_VERDICTS.at(-1)!;
  return { ...verdict, share };
}

/**
 * Atributos com o maior e o menor IV, como o jogo marca na análise.
 * Com todos os IVs iguais não há melhor nem pior.
 */
export function ivExtremes(iv: Stats): { best: StatId[]; worst: StatId[] } {
  const values = STAT_IDS.map((stat) => iv[stat]);
  const highest = Math.max(...values);
  const lowest = Math.min(...values);
  if (highest === lowest) {
    return { best: [], worst: [] };
  }
  return {
    best: STAT_IDS.filter((stat) => iv[stat] === highest),
    worst: STAT_IDS.filter((stat) => iv[stat] === lowest),
  };
}
