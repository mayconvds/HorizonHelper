/** Faixa de cor de uma nota, da melhor para a pior. */
export type GradeTier = 'excellent' | 'great' | 'good' | 'fair' | 'weak';

/** Nota de um atributo pelo IV dele; vale a partir de `minIv`. */
export interface StatGrade {
  minIv: number;
  label: string;
  tier: GradeTier;
}

/** Veredito do Pokémon pelo IV total; vale a partir de `minShare` (fração do IV máximo). */
export interface IvVerdict {
  minShare: number;
  label: string;
  tier: GradeTier;
  /** Frase da análise do jogo. */
  blurb: string;
}

/** Notas por atributo, iguais às da análise do jogo (conferido no código do jogo em 06/12/2026). */
export const STAT_GRADES: readonly StatGrade[] = [
  { minIv: 29, label: 'Excelente', tier: 'excellent' },
  { minIv: 21, label: 'Ótimo', tier: 'great' },
  { minIv: 13, label: 'Bom', tier: 'good' },
  { minIv: 7, label: 'Regular', tier: 'fair' },
  { minIv: 0, label: 'Fraco', tier: 'weak' },
];

/** Vereditos pelo IV total ÷ IV máximo, iguais aos da análise do jogo. */
export const IV_VERDICTS: readonly IvVerdict[] = [
  {
    minShare: 0.9,
    label: 'Excepcional',
    tier: 'excellent',
    blurb: 'IV perto do máximo em quase tudo. É raro: vale guardar.',
  },
  {
    minShare: 0.75,
    label: 'Muito bom',
    tier: 'great',
    blurb: 'IV alto na maioria dos atributos. Bom para treinar.',
  },
  {
    minShare: 0.55,
    label: 'Bom',
    tier: 'good',
    blurb: 'IV acima da média, com alguns pontos fracos.',
  },
  {
    minShare: 0.35,
    label: 'Mediano',
    tier: 'fair',
    blurb: 'IV na média. Serve até aparecer um melhor.',
  },
  { minShare: 0, label: 'Fraco', tier: 'weak', blurb: 'IV baixo na maior parte dos atributos.' },
];
