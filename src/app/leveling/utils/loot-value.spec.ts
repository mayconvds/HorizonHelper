import dataset from '../../../../public/data/leveling.json';
import { LevelingDataset } from '../models/leveling-dataset.model';
import { goldPerKill } from './loot-value';

const DATASET = dataset as LevelingDataset;
const species = (name: string) => DATASET.species.find((entry) => entry.name === name)!;

describe('goldPerKill', () => {
  it('soma chance × quantidade média × preço de cada drop', () => {
    const items = { a: { name: 'A', price: 10 }, b: { name: 'B', price: 100 } };
    const drops = [
      { item: 'a', chance: 0.5, min: 1, max: 3 },
      { item: 'b', chance: 0.1, min: 1, max: 1 },
    ];

    // 0,5 × 2 × 10 + 0,1 × 1 × 100
    expect(goldPerKill(drops, items)).toBe(20);
  });

  it('deixa o Adupoke de fora', () => {
    const items = { adupoke: { name: 'Adupoke', price: 1_000_000 } };

    expect(goldPerKill([{ item: 'adupoke', chance: 0.0001, min: 1, max: 2 }], items)).toBe(0);
  });

  it('Treecko: o Adupoke dos drops do jogo não entra no gold por abate', () => {
    const drops = species('Treecko').drops;
    const withoutAdupoke = drops.filter((drop) => drop.item !== 'adupoke');

    expect(withoutAdupoke.length).toBeLessThan(drops.length);
    expect(goldPerKill(drops, DATASET.items)).toBe(goldPerKill(withoutAdupoke, DATASET.items));
  });

  it('Rhyhorn: $70,17 por abate com a tabela do jogo', () => {
    expect(goldPerKill(species('Rhyhorn').drops, DATASET.items)).toBeCloseTo(70.17, 2);
  });
});
