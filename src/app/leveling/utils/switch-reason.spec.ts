import { LevelingHunt, LevelingSpecies } from '../models/leveling-dataset.model';
import { RouteStage } from '../models/leveling-route.model';
import { switchReason } from './switch-reason';

const REGION_UNLOCKS: Record<string, number> = {
  Kanto: 1,
  Johto: 150,
  Hoenn: 300,
  Sinnoh: 600,
  Unova: 900,
};

const WILD: LevelingSpecies = {
  id: 1,
  name: 'Bulbasaur',
  slug: 'bulbasaur',
  types: ['Planta'],
  base: { hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45 },
  huntLevel: 1,
  learnset: [],
  drops: [],
};

/** Etapa mínima numa hunt da região informada; só a região importa para o motivo. */
function stageIn(region: string): RouteStage {
  const hunt: LevelingHunt = {
    id: region,
    name: `Hunt de ${region}`,
    region,
    unlockLevel: REGION_UNLOCKS[region],
    speciesId: WILD.id,
    expPerKill: 1,
  };
  return {
    hunt,
    wild: WILD,
    fromLevel: 1,
    toLevel: 10,
    expPerHourStart: 1,
    expPerHourEnd: 1,
    goldPerHourStart: 0,
    goldPerHourEnd: 0,
    goldTotal: 0,
    hitsStart: 1,
    hitsEnd: 1,
    hours: 1,
    switchGain: null,
    hitChanges: [],
  };
}

describe('switchReason', () => {
  it('avisa quando a troca vai para uma região mais nova', () => {
    expect(switchReason(stageIn('Johto'), stageIn('Hoenn'), REGION_UNLOCKS)).toBe(
      'Hoenn liberada no Nv. 300',
    );
  });

  it('formata o nível de liberação no padrão brasileiro', () => {
    expect(switchReason(stageIn('Sinnoh'), stageIn('Unova'), REGION_UNLOCKS)).toBe(
      'Unova liberada no Nv. 900',
    );
    expect(switchReason(stageIn('Sinnoh'), stageIn('Unova'), { Unova: 1200 })).toBe(
      'Unova liberada no Nv. 1.200',
    );
  });

  it('avisa quando a troca volta para uma região anterior', () => {
    expect(switchReason(stageIn('Hoenn'), stageIn('Johto'), REGION_UNLOCKS)).toBe(
      'volta para Johto',
    );
  });

  it('não diz nada quando a região não muda', () => {
    expect(switchReason(stageIn('Kanto'), stageIn('Kanto'), REGION_UNLOCKS)).toBe('');
  });
});
