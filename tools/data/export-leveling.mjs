// Gera public/data/leveling.json a partir de uma cópia dos arquivos do jogo (pokehorizonidle.com):
// o bundle de dados (game-data.js), o bundle de regras (boot.js) e a página de hunts (hunts.html).
// Uso: node tools/data/export-leveling.mjs <pasta-com-os-3-arquivos> <saida.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Nome em pt-BR de cada tipo do jogo; é o mesmo nome que o resto do site usa. */
export const TYPE_NAMES = {
  NORMAL: 'Normal',
  FIRE: 'Fogo',
  WATER: 'Água',
  ELECTRIC: 'Elétrico',
  GRASS: 'Planta',
  ICE: 'Gelo',
  FIGHTING: 'Lutador',
  POISON: 'Veneno',
  GROUND: 'Terra',
  FLYING: 'Voador',
  PSYCHIC: 'Psíquico',
  BUG: 'Inseto',
  ROCK: 'Pedra',
  GHOST: 'Fantasma',
  DRAGON: 'Dragão',
  DARK: 'Sombrio',
  STEEL: 'Aço',
  FAIRY: 'Fada',
};

/** Marcadores que localizam cada bloco de dados dentro dos bundles minificados. */
const SPECIES_MARKER = '"huntLevel"';
const MOVES_MARKER = '"id":"thunderbolt"';
const HUNTS_MARKER = '"name":"Bosque Florido dos Bellsprout"';
const TYPE_CHART_MARKER = 'Oh=';
/** Começo da tabela de drops dos selvagens: `X={1:[{item:...`, com o nome da variável minificado. */
const DROP_TABLE_PATTERN = /=\{\d+:\[\{item:/;
/** Um item com preço de venda na loja, dentro do array JSON de itens. */
const ITEMS_MARKER = '"npcPrice"';
/** A chance dos drops no jogo vai de 0 a 100.000 (95e3 = 95%). */
export const DROP_CHANCE_SCALE = 100000;
/** Casas da chance de 0 a 1: tira o ruído da divisão (61026,73 ÷ 100.000 = 0,6102673000000001). */
const DROP_CHANCE_DECIMALS = 8;

/** Slug igual ao da folha de sprites do ranking: sem acento, minúsculo, com hífens. */
export function toSlug(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Extrai o array JSON que contém a posição indicada, casando colchetes e ignorando strings. */
export function extractArrayAround(text, index) {
  if (index < 0) {
    throw new Error('Marcador não encontrado no bundle.');
  }
  for (
    let start = text.lastIndexOf('[{', index);
    start >= 0;
    start = text.lastIndexOf('[{', start - 1)
  ) {
    const end = findClosingBracket(text, start);
    if (end >= index) {
      return JSON.parse(text.slice(start, end + 1));
    }
  }
  throw new Error('Array não encontrado em volta do marcador.');
}

function findClosingBracket(text, start) {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const char = text[i];
    if (inString) {
      if (char === '\\') i++;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '[' || char === '{') depth++;
    else if ((char === ']' || char === '}') && --depth === 0) return i;
  }
  return -1;
}

/** Lê um objeto literal JS simples (`{FIRE:{GRASS:2,WATER:.5}}`) convertendo-o para JSON. */
export function parseObjectLiteral(text, marker) {
  const start = text.indexOf('{', text.indexOf(marker));
  const end = findClosingBracket(text, start);
  if (start < 0 || end < 0) {
    throw new Error(`Objeto ${marker} não encontrado.`);
  }
  const json = text
    .slice(start, end + 1)
    .replace(/([A-Za-z_]+):/g, '"$1":')
    .replace(/:\./g, ':0.');
  return JSON.parse(json);
}

/**
 * Lê a tabela de drops por espécie: objeto literal JS com chaves numéricas e propriedades sem
 * aspas (`{6:[{item:"x",chance:95e3,min:1,max:5}]}`).
 */
export function parseDropTable(gameData) {
  const match = DROP_TABLE_PATTERN.exec(gameData);
  if (!match) {
    throw new Error('Tabela de drops não encontrada.');
  }
  const start = match.index + 1;
  const end = findClosingBracket(gameData, start);
  const json = gameData
    .slice(start, end + 1)
    .replace(/([{,])(\d+):/g, '$1"$2":')
    .replace(/([{,])([A-Za-z_]+):/g, '$1"$2":')
    .replace(/:\./g, ':0.');
  return JSON.parse(json);
}

/** Nome e preço de venda na loja (`npcPrice`) de cada item do jogo, pelo id. */
export function parseItemPrices(gameData) {
  const items = extractArrayAround(gameData, gameData.indexOf(ITEMS_MARKER));
  return new Map(
    items
      .filter((item) => typeof item.npcPrice === 'number')
      .map((item) => [item.id, { name: item.name, price: item.npcPrice }]),
  );
}

/** Drops de uma espécie com chance de 0 a 1, só os itens que a loja compra. */
function toDrops(entries, prices) {
  return (entries ?? [])
    .filter((drop) => prices.get(drop.item)?.price > 0)
    .map(({ item, chance, min, max }) => ({
      item,
      chance: Number((chance / DROP_CHANCE_SCALE).toFixed(DROP_CHANCE_DECIMALS)),
      min,
      max,
    }));
}

/** Lê a tabela da página de hunts: região e EXP por abate de cada hunt, pelo nome. */
export function parseHuntTable(html) {
  const rows = new Map();
  for (const row of html.split('<tr').slice(1)) {
    // A última linha da tabela não pode levar junto o resto da página (o rodapé tem números).
    const cells = row
      .split('</tr>')[0]
      .split('<td')
      .slice(1)
      .map((cell) =>
        cell
          .replace(/^[^>]*>/, '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
      );
    const exp = Number((cells.at(-1) ?? '').replace(/\D/g, ''));
    if (cells.length >= 6 && exp) {
      rows.set(cells[0], { region: cells[2], expPerKill: exp });
    }
  }
  return rows;
}

const typeName = (type) => TYPE_NAMES[type] ?? type;

function convertTypeChart(chart) {
  return Object.fromEntries(
    Object.entries(chart).map(([attack, defenders]) => [
      typeName(attack),
      Object.fromEntries(Object.entries(defenders).map(([type, value]) => [typeName(type), value])),
    ]),
  );
}

/**
 * Monta o dataset do "Onde upar" a partir do texto dos três arquivos do jogo.
 * Só entram hunts de uma espécie com EXP por abate conhecida (as de pesca ficam de fora).
 */
export function buildLevelingDataset({ gameData, boot, huntsHtml }) {
  const species = extractArrayAround(gameData, gameData.indexOf(SPECIES_MARKER));
  const moves = extractArrayAround(gameData, gameData.indexOf(MOVES_MARKER));
  const hunts = extractArrayAround(gameData, gameData.indexOf(HUNTS_MARKER));
  const table = parseHuntTable(huntsHtml);

  const dropTable = parseDropTable(gameData);
  const prices = parseItemPrices(gameData);

  const learned = new Set(species.flatMap((entry) => entry.learnset.map((item) => item.move)));
  const exportedSpecies = species.map((entry) => ({
    id: entry.id,
    name: entry.name,
    slug: toSlug(entry.name),
    types: entry.types.map(typeName),
    base: entry.base,
    huntLevel: entry.huntLevel,
    learnset: entry.learnset.map(({ move, level, cooldownMs }) => ({ move, level, cooldownMs })),
    drops: toDrops(dropTable[entry.id], prices),
  }));
  const droppedItems = new Set(exportedSpecies.flatMap((entry) => entry.drops.map((d) => d.item)));
  return {
    species: exportedSpecies,
    moves: Object.fromEntries(
      moves
        .filter((move) => learned.has(move.id) || move.id === 'tackle')
        .map((move) => [
          move.id,
          {
            name: move.name,
            type: typeName(move.type),
            category: move.category,
            power: move.power,
          },
        ]),
    ),
    hunts: hunts
      .filter((hunt) => hunt.species.length === 1 && table.has(hunt.name))
      .map((hunt) => ({
        id: hunt.id,
        name: hunt.name,
        region: table.get(hunt.name).region,
        unlockLevel: hunt.level,
        speciesId: hunt.species[0],
        expPerKill: table.get(hunt.name).expPerKill,
      })),
    typeChart: convertTypeChart(parseObjectLiteral(boot, TYPE_CHART_MARKER)),
    items: Object.fromEntries([...droppedItems].map((id) => [id, prices.get(id)])),
  };
}

function main([sourcesDir, outPath]) {
  if (!sourcesDir || !outPath) {
    throw new Error('Uso: node tools/data/export-leveling.mjs <pasta-dos-arquivos> <saida.json>');
  }
  const read = (file) => readFileSync(join(sourcesDir, file), 'utf8');
  const dataset = buildLevelingDataset({
    gameData: read('game-data.js'),
    boot: read('boot.js'),
    huntsHtml: read('hunts.html'),
  });
  writeFileSync(outPath, JSON.stringify(dataset));
  console.log(
    `${dataset.species.length} espécies, ${Object.keys(dataset.moves).length} golpes, ${dataset.hunts.length} hunts`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
