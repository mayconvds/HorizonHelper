import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildLevelingDataset,
  extractArrayAround,
  parseDropTable,
  parseHuntTable,
  parseItemPrices,
  parseObjectLiteral,
  toSlug,
} from './export-leveling.mjs';

const SPECIES = [
  {
    id: 6,
    name: 'Charizard',
    types: ['FIRE', 'FLYING'],
    base: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 },
    huntLevel: 80,
    experience: 3848,
    learnset: [{ move: 'ember', level: 1, cooldownMs: 10000, extra: true }],
  },
];
const MOVES = [
  { id: 'ember', name: 'Ember', type: 'FIRE', category: 'SPECIAL', power: 40 },
  { id: 'thunderbolt', name: 'Thunderbolt', type: 'ELECTRIC', category: 'SPECIAL', power: 90 },
  { id: 'growl', name: 'Growl', type: 'NORMAL', category: 'STATUS', power: 0 },
];
const HUNTS = [
  { id: 'grass-1', name: 'Bosque Florido dos Bellsprout', level: 1, species: [6] },
  { id: 'fish-1', name: 'Pesca · Magikarp', level: 1, species: [6, 7] },
  { id: 'eevee', name: 'Campina dos Eevee', level: 60, species: [6] },
];
const ITEMS = [
  { id: 'stone-orb', name: 'Orbe de Pedra', kind: 'loot', npcPrice: 17, sprite: 1 },
  { id: 'small-stone', name: 'Pedra Pequena', kind: 'loot', npcPrice: 1, sprite: 2 },
  { id: 'adupoke', name: 'Adupoke', kind: 'loot', npcPrice: 1000000, sprite: 3 },
  { id: 'tm-fragment', name: 'Fragmento de TM', kind: 'loot', npcPrice: 0, sprite: 4 },
];
const DROPS =
  'Ma={6:[{item:"stone-orb",chance:46168.64,min:1,max:1},{item:"small-stone",chance:95e3,min:1,max:5},' +
  '{item:"adupoke",chance:10,min:1,max:2},{item:"tm-fragment",chance:5e3,min:1,max:1}],7:[]}';
const GAME_DATA =
  `const a=${JSON.stringify(SPECIES)},b=${JSON.stringify(MOVES)},c=${JSON.stringify(HUNTS)},` +
  `d=${JSON.stringify(ITEMS)},${DROPS};`;
const BOOT = 'x=1,Oh={FIRE:{GRASS:2,WATER:.5},ICE:{FIRE:.5}};function y(){}';
const HUNTS_HTML = `
  <table><tr><th>Hunt</th></tr>
  <tr><td><strong>Bosque Florido dos Bellsprout</strong></td><td><a>Bellsprout</a></td>
  <td class="pp-hide-sm">Kanto</td><td class="pp-num">1</td><td class="pp-num">1</td><td class="pp-num">33</td></tr>
  <tr><td><strong>Pesca · Magikarp</strong></td><td>x</td><td>Kanto</td><td>1</td><td>1</td><td>—</td></tr>
  </table>`;

test('toSlug segue o padrão dos sprites do ranking', () => {
  assert.equal(toSlug('Mr. Mime'), 'mr-mime');
  assert.equal(toSlug('Nidoran Female'), 'nidoran-female');
  assert.equal(toSlug("Farfetch'd"), 'farfetch-d');
});

test('extractArrayAround devolve o array inteiro em volta do marcador', () => {
  const array = extractArrayAround(GAME_DATA, GAME_DATA.indexOf('"id":"thunderbolt"'));
  assert.equal(array.length, 3);
  assert.equal(array[0].id, 'ember');
});

test('extractArrayAround falha quando o marcador não existe', () => {
  assert.throws(() => extractArrayAround(GAME_DATA, -1), /Marcador não encontrado/);
});

test('parseObjectLiteral converte o objeto minificado', () => {
  assert.deepEqual(parseObjectLiteral(BOOT, 'Oh='), {
    FIRE: { GRASS: 2, WATER: 0.5 },
    ICE: { FIRE: 0.5 },
  });
});

test('parseHuntTable lê região e EXP e ignora linhas sem EXP', () => {
  const rows = parseHuntTable(HUNTS_HTML);
  assert.deepEqual(
    [...rows],
    [['Bosque Florido dos Bellsprout', { region: 'Kanto', expPerKill: 33 }]],
  );
});

test('parseHuntTable ignora o texto que vem depois da tabela', () => {
  const html = `<table>
    <tr><td><strong>Usina dos Zebstrika</strong></td><td>x</td><td>Unova</td><td>1200</td><td>1200</td><td>12.449</td></tr>
  </table><footer>Dados de 05/12/2026 · 2026</footer>`;

  assert.deepEqual(
    [...parseHuntTable(html)],
    [['Usina dos Zebstrika', { region: 'Unova', expPerKill: 12449 }]],
  );
});

test('buildLevelingDataset traduz tipos e mantém só os campos usados', () => {
  const dataset = buildLevelingDataset({ gameData: GAME_DATA, boot: BOOT, huntsHtml: HUNTS_HTML });

  assert.deepEqual(dataset.species, [
    {
      id: 6,
      name: 'Charizard',
      slug: 'charizard',
      types: ['Fogo', 'Voador'],
      base: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 },
      huntLevel: 80,
      learnset: [{ move: 'ember', level: 1, cooldownMs: 10000 }],
      drops: [
        { item: 'stone-orb', chance: 0.4616864, min: 1, max: 1 },
        { item: 'small-stone', chance: 0.95, min: 1, max: 5 },
        { item: 'adupoke', chance: 0.0001, min: 1, max: 2 },
      ],
    },
  ]);
  assert.deepEqual(dataset.moves, {
    ember: { name: 'Ember', type: 'Fogo', category: 'SPECIAL', power: 40 },
  });
  assert.deepEqual(dataset.typeChart, {
    Fogo: { Planta: 2, Água: 0.5 },
    Gelo: { Fogo: 0.5 },
  });
});

test('buildLevelingDataset deixa de fora pesca e hunts sem EXP', () => {
  const { hunts } = buildLevelingDataset({
    gameData: GAME_DATA,
    boot: BOOT,
    huntsHtml: HUNTS_HTML,
  });

  assert.deepEqual(hunts, [
    {
      id: 'grass-1',
      name: 'Bosque Florido dos Bellsprout',
      region: 'Kanto',
      unlockLevel: 1,
      speciesId: 6,
      expPerKill: 33,
    },
  ]);
});

test('parseDropTable lê a tabela de drops por espécie, com chave numérica', () => {
  const table = parseDropTable(GAME_DATA);

  assert.deepEqual(table['6'][0], { item: 'stone-orb', chance: 46168.64, min: 1, max: 1 });
  assert.equal(table['6'][1].chance, 95000);
  assert.deepEqual(table['7'], []);
});

test('parseItemPrices lê nome e preço de venda de cada item', () => {
  const prices = parseItemPrices(GAME_DATA);

  assert.deepEqual(prices.get('stone-orb'), { name: 'Orbe de Pedra', price: 17 });
  assert.equal(prices.get('adupoke').price, 1000000);
});

test('buildLevelingDataset grava os drops com chance de 0 a 1 e só itens com preço', () => {
  const dataset = buildLevelingDataset({ gameData: GAME_DATA, boot: BOOT, huntsHtml: HUNTS_HTML });

  assert.deepEqual(dataset.species[0].drops, [
    { item: 'stone-orb', chance: 0.4616864, min: 1, max: 1 },
    { item: 'small-stone', chance: 0.95, min: 1, max: 5 },
    { item: 'adupoke', chance: 0.0001, min: 1, max: 2 },
  ]);
  assert.deepEqual(dataset.items, {
    'stone-orb': { name: 'Orbe de Pedra', price: 17 },
    'small-stone': { name: 'Pedra Pequena', price: 1 },
    adupoke: { name: 'Adupoke', price: 1000000 },
  });
});
