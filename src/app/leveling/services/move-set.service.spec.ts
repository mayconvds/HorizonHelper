import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/leveling.json';
import { LevelingDataset } from '../models/leveling-dataset.model';
import { MoveSetService } from './move-set.service';

const DATASET = dataset as LevelingDataset;
const species = (name: string) => DATASET.species.find((entry) => entry.name === name)!;
const names = (name: string, level: number) =>
  TestBed.inject(MoveSetService)
    .activeMoves(DATASET, species(name), level)
    .map((move) => move.name);

describe('MoveSetService', () => {
  it('Charizard no nível 392 tem os 14 golpes de dano, do mais recente ao mais antigo', () => {
    expect(names('Charizard', 392)).toEqual([
      'Inferno',
      'Fire Spin',
      'Flamethrower',
      'Slash',
      'Wing Attack',
      'Flame Burst',
      'Fire Fang',
      'Air Slash',
      'Shadow Claw',
      'Scratch',
      'Heat Wave',
      'Flare Blitz',
      'Ember',
      'Dragon Claw',
    ]);
  });

  it('Pikachu no nível 60 começa pelo Thunder e escala a recarga por 0,15', () => {
    const moves = TestBed.inject(MoveSetService).activeMoves(DATASET, species('Pikachu'), 60);

    expect(moves[0]).toMatchObject({ name: 'Thunder', power: 110, cooldownMs: 9000 });
    expect(moves.map((move) => move.name)).toContain('Thunder Shock');
  });

  it('no nível 1 sempre há ao menos um golpe de dano', () => {
    for (const entry of DATASET.species) {
      expect(TestBed.inject(MoveSetService).activeMoves(DATASET, entry, 1).length).toBeGreaterThan(
        0,
      );
    }
  });

  it('nunca passa de 16 golpes', () => {
    for (const entry of DATASET.species) {
      expect(
        TestBed.inject(MoveSetService).activeMoves(DATASET, entry, 2000).length,
      ).toBeLessThanOrEqual(16);
    }
  });
});
