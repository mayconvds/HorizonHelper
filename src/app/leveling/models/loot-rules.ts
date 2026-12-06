/** Regras do loot no site. Os drops e os preços vêm do jogo pelo exportador. */
export const LOOT_RULES = {
  /**
   * Itens fora do gold/h. Adupoke (usado no breed) vale 1.000.000 na loja e está nos drops de 317
   * selvagens com chance de 0,01%: sozinho, somaria cerca de $100 por abate e distorceria a média
   * dessas hunts.
   */
  excludedItems: ['adupoke'] as readonly string[],
} as const;
