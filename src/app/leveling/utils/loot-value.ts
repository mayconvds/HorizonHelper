import { LevelingItem, LootDrop } from '../models/leveling-dataset.model';
import { LOOT_RULES } from '../models/loot-rules';

/**
 * Gold esperado por abate: em cada drop, chance × quantidade média × preço de venda na loja.
 * Sem os bônus de loot do personagem e sem os itens de `LOOT_RULES.excludedItems`.
 */
export function goldPerKill(
  drops: readonly LootDrop[],
  items: Readonly<Record<string, LevelingItem>>,
): number {
  return drops
    .filter((drop) => !LOOT_RULES.excludedItems.includes(drop.item))
    .reduce((total, drop) => {
      const price = items[drop.item]?.price ?? 0;
      const averageQuantity = (drop.min + drop.max) / 2;
      return total + Math.min(1, drop.chance) * averageQuantity * price;
    }, 0);
}
