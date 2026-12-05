import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/ranking.json';
import { RankingDataset } from '../../core/models/ranking-dataset.model';
import { MetricId } from '../models/metric.model';
import { RankingGroupView } from '../models/ranked-pokemon.model';
import { RankingCalculatorService } from './ranking-calculator.service';

const DATASET = dataset as RankingDataset;

describe('RankingCalculatorService', () => {
  let calculator: RankingCalculatorService;
  let groups: RankingGroupView[];

  const group = (id: string) => groups.find((candidate) => candidate.data.id === id)!;
  const bestFirst = (id: string, metric: MetricId, count = 3) =>
    calculator
      .sortAscending(group(id).members, metric)
      .reverse()
      .slice(0, count)
      .map((pokemon) => pokemon.entry.name);

  beforeEach(() => {
    calculator = TestBed.inject(RankingCalculatorService);
    groups = calculator.buildGroups(DATASET);
  });

  it('monta as 20 abas com a contagem do site', () => {
    expect(groups).toHaveLength(20);
    expect(group('geral').members).toHaveLength(345);
    expect(group('melhor').members).toHaveLength(18);
    expect(group('psiquico').members).toHaveLength(43);
  });

  it('ordena a aba Geral por nota de combate e por soma', () => {
    expect(bestFirst('geral', 'combat')).toEqual(['Mewtwo', 'Conkeldurr', 'Rayquaza']);
    expect(bestFirst('geral', 'total')).toEqual(['Scrafty', 'Regigigas', 'Tyranitar']);
    expect(bestFirst('geral', 'average', 1)).toEqual(['Jirachi']);
  });

  it('ordena Psíquico em cada medida', () => {
    expect(bestFirst('psiquico', 'combat', 2)).toEqual(['Mewtwo', 'Deoxys']);
    expect(bestFirst('psiquico', 'total', 2)).toEqual(['Gallade', 'Chimecho']);
    expect(bestFirst('psiquico', 'strongest', 1)).toEqual(['Metagross']);
    expect(bestFirst('psiquico', 'sameType', 1)).toEqual(['Hypno']);
  });

  it('usa a nota de combate como ranking padrão de "Melhor por tipo"', () => {
    const ranking = group('melhor').defaultRanking;

    expect(ranking.at(-1)!.entry.name).toBe('Mewtwo');
    expect(ranking[0].entry.name).toBe('Gardevoir');
  });

  it('dá chave única para quem é campeão de dois tipos', () => {
    const keys = group('melhor').members.map((pokemon) => pokemon.key);

    expect(keys).toContain('rayquaza-dragao');
    expect(keys).toContain('rayquaza-voador');
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('descarta os golpes além dos 16 mais fortes', () => {
    const excadrill = group('geral').members.find((pokemon) => pokemon.entry.slug === 'excadrill')!;

    expect(excadrill.usedMoves).toHaveLength(16);
    expect(excadrill.cutMoves).toHaveLength(3);
  });

  it('calcula posições a partir da lista do pior ao melhor', () => {
    const positions = calculator.positions(
      calculator.sortAscending(group('fada').members, 'combat'),
    );

    expect(positions.get('gardevoir')).toBe(1);
    expect(positions.get('clefable')).toBe(9);
  });

  it('monta barras cujos blocos somam 100%', () => {
    const mewtwo = group('geral').members.find((pokemon) => pokemon.entry.slug === 'mewtwo')!;
    const sumWidths = (metric: MetricId) =>
      calculator
        .barSegments(mewtwo, metric)
        .reduce((sum, segment) => sum + segment.widthPercent, 0);

    expect(sumWidths('total')).toBeCloseTo(100);
    expect(sumWidths('combat')).toBeCloseTo(100, 0);
    expect(calculator.barSegments(mewtwo, 'average')).toEqual([
      { widthPercent: 100, type: null, move: null },
    ]);
  });

  it('filtra pelo nome ignorando acento e pontuação', () => {
    const mrMime = group('geral').members.find((pokemon) => pokemon.entry.slug === 'mr-mime')!;

    expect(calculator.matchesQuery(mrMime, 'mrmi')).toBe(true);
    expect(calculator.matchesQuery(mrMime, 'pika')).toBe(false);
    expect(calculator.matchesQuery(mrMime, '')).toBe(true);
  });
});
