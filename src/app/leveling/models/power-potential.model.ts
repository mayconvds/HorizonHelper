/** Poder do Pokémon no nível atual e quanto ele chega a ter com IV e qualidade no máximo. */
export interface PowerPotential {
  current: number;
  /** Com IV 32 em todos os atributos e a qualidade de hoje. */
  withMaxIv: number;
  /** Com qualidade 4,00 e o IV de hoje. */
  withMaxQuality: number;
  /** Com IV 32 em tudo e qualidade 4,00. */
  max: number;
}
