import assert from 'node:assert/strict';
import { test } from 'node:test';
import { convertDataset, TYPE_ICON_FILES } from './export-dataset.mjs';

const RAW = {
  groups: [{ t: 'Gelo', id: 'gelo', adj: 'de gelo', all: 29, inter: ['Sneasel'] }],
  P: [
    {
      g: 'Gelo',
      slug: 'kyurem',
      name: 'Kyurem',
      types: ['Dragão', 'Gelo'],
      rarity: 'Raro',
      anc: [],
      desc: 'Texto.',
      moves: [[1, 'Icy Wind', 'Gelo', 'Especial', 55, '3,8 s', '3 casas']],
      dps: 134.2,
      use: [['Icy Wind', 10, 12.5]],
      st: [130, 130],
      ft: 'Gelo',
    },
  ],
  SPI: { kyurem: 7 },
  CH: {
    weavile: [
      ['sneasel', null, []],
      ['weavile', 50, [[10, 'Pedra do Gelo', 'ice-stone']]],
    ],
  },
  E: {
    sneasel: { n: 'Sneasel', t: ['Sombrio', 'Gelo'], w: 30 },
    weavile: { n: 'Weavile', t: ['Sombrio', 'Gelo'] },
  },
};

test('converte abas para chaves em inglês', () => {
  const [group] = convertDataset(RAW).groups;
  assert.deepEqual(group, {
    id: 'gelo',
    title: 'Gelo',
    adjective: 'de gelo',
    speciesCount: 29,
    intermediates: ['Sneasel'],
  });
});

test('converte a entrada do Pokémon, golpes e uso de golpes', () => {
  const [entry] = convertDataset(RAW).pokemon;
  assert.equal(entry.groupId, 'gelo');
  assert.equal(entry.featuredType, 'Gelo');
  assert.equal(entry.combatScore, 134.2);
  assert.equal(entry.attack, 130);
  assert.deepEqual(entry.moves[0], {
    level: 1,
    name: 'Icy Wind',
    type: 'Gelo',
    category: 'Especial',
    power: 55,
    cooldown: '3,8 s',
    range: '3 casas',
  });
  assert.deepEqual(entry.moveUsage[0], { name: 'Icy Wind', uses: 10, damagePerSecond: 12.5 });
});

test('usa null quando não há tipo em destaque ou nível do selvagem', () => {
  const raw = { ...RAW, P: [{ ...RAW.P[0], ft: undefined }] };
  const dataset = convertDataset(raw);
  assert.equal(dataset.pokemon[0].featuredType, null);
  assert.equal(dataset.species.weavile.wildLevel, null);
  assert.equal(dataset.species.sneasel.wildLevel, 30);
});

test('converte a linha evolutiva com pedras', () => {
  const chain = convertDataset(RAW).evolutionChains.weavile;
  assert.deepEqual(chain[1], {
    slug: 'weavile',
    level: 50,
    stones: [{ count: 10, name: 'Pedra do Gelo', icon: 'ice-stone' }],
  });
  assert.equal(chain[0].level, null);
});

test('mapeia ícone para os 18 tipos', () => {
  assert.equal(Object.keys(TYPE_ICON_FILES).length, 18);
  assert.equal(convertDataset(RAW).typeIcons['Água'], 'water');
});
