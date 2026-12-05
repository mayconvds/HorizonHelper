// Converte o dataset bruto do gerador Python (chaves curtas em português) para o
// contrato em inglês que o front consome. Rodar sempre que o gerador produzir dados novos.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Nome do arquivo de ícone (sem extensão) de cada tipo, como o jogo publica. */
export const TYPE_ICON_FILES = {
  Normal: 'normal',
  Fogo: 'fire',
  Água: 'water',
  Planta: 'grass',
  Elétrico: 'electric',
  Gelo: 'ice',
  Lutador: 'fighting',
  Veneno: 'poison',
  Terra: 'ground',
  Voador: 'flying',
  Psíquico: 'psychic',
  Inseto: 'bug',
  Pedra: 'rock',
  Fantasma: 'ghost',
  Dragão: 'dragon',
  Sombrio: 'dark',
  Aço: 'steel',
  Fada: 'fairy',
};

const toMove = ([level, name, type, category, power, cooldown, range]) => ({
  level,
  name,
  type,
  category,
  power,
  cooldown,
  range,
});

const toMoveUsage = ([name, uses, damagePerSecond]) => ({ name, uses, damagePerSecond });

const toEvolutionStep = ([slug, level, stones]) => ({
  slug,
  level,
  stones: stones.map(([count, name, icon]) => ({ count, name, icon })),
});

/**
 * Converte o dataset bruto para o contrato do front.
 *
 * @param {object} raw Objeto `D` gerado pelo `build.py` (sem os ícones embutidos).
 * @returns {object} Dataset com chaves em inglês, pronto para `public/data/ranking.json`.
 */
export function convertDataset(raw) {
  const groupIdByTitle = Object.fromEntries(raw.groups.map((group) => [group.t, group.id]));
  return {
    groups: raw.groups.map((group) => ({
      id: group.id,
      title: group.t,
      adjective: group.adj,
      speciesCount: group.all,
      intermediates: group.inter,
    })),
    pokemon: raw.P.map((entry) => ({
      groupId: groupIdByTitle[entry.g],
      slug: entry.slug,
      name: entry.name,
      types: entry.types,
      rarity: entry.rarity,
      ancestors: entry.anc,
      description: entry.desc,
      moves: entry.moves.map(toMove),
      combatScore: entry.dps,
      moveUsage: entry.use.map(toMoveUsage),
      attack: entry.st[0],
      specialAttack: entry.st[1],
      featuredType: entry.ft ?? null,
    })),
    spriteIndex: raw.SPI,
    evolutionChains: Object.fromEntries(
      Object.entries(raw.CH).map(([slug, steps]) => [slug, steps.map(toEvolutionStep)]),
    ),
    species: Object.fromEntries(
      Object.entries(raw.E).map(([slug, species]) => [
        slug,
        { name: species.n, types: species.t, wildLevel: species.w ?? null },
      ]),
    ),
    typeIcons: TYPE_ICON_FILES,
  };
}

const isMainModule = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    console.error('Uso: node tools/data/export-dataset.mjs <dataset-raw.json> <saida.json>');
    process.exit(1);
  }
  const dataset = convertDataset(JSON.parse(readFileSync(inputPath, 'utf8')));
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(dataset));
  console.log(
    `${dataset.pokemon.length} entradas em ${dataset.groups.length} abas -> ${outputPath}`,
  );
}
