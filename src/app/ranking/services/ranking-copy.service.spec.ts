import { TestBed } from '@angular/core/testing';
import dataset from '../../../../public/data/ranking.json';
import { RankingDataset } from '../../core/models/ranking-dataset.model';
import { RankingGroupView } from '../models/ranked-pokemon.model';
import { RankingCalculatorService } from './ranking-calculator.service';
import { RankingCopyService } from './ranking-copy.service';

describe('RankingCopyService', () => {
  let copy: RankingCopyService;
  let groups: RankingGroupView[];
  const group = (id: string) => groups.find((candidate) => candidate.data.id === id)!;

  beforeEach(() => {
    copy = TestBed.inject(RankingCopyService);
    groups = TestBed.inject(RankingCalculatorService).buildGroups(dataset as RankingDataset);
  });

  it('escreve o título com o melhor pela soma', () => {
    expect(copy.title(group('geral'))).toBe('Scrafty tem o arsenal mais forte de todos');
    expect(copy.title(group('melhor'))).toBe('O melhor de cada tipo pela nota de combate');
    expect(copy.title(group('gelo'))).toMatch(/ tem o arsenal de gelo mais forte$/);
  });

  it('diz a direção da lista no subtítulo e no gráfico', () => {
    expect(copy.lede(group('fada'), 'desc')).toContain('do melhor ao pior');
    expect(copy.chartTitle('asc')).toBe('Poder dos golpes, do pior ao melhor');
  });

  it('diz a medida no título dos cartões', () => {
    expect(copy.cardsHeading(18, 'desc', 'combat')).toBe('Do 1º ao 18º lugar · Nota de combate');
    expect(copy.cardsHeading(9, 'asc', 'total')).toBe('Do 9º ao 1º lugar · Soma de poder');
  });

  it('monta os quatro números de destaque', () => {
    const figures = copy.figures(group('geral'));

    expect(figures).toHaveLength(4);
    expect(figures[0]).toEqual({
      slug: 'scrafty',
      value: expect.any(String),
      caption: 'soma de poder, Scrafty em 1º',
    });
    expect(figures[3].caption).toMatch(/em 345º$/);
  });

  it('lista quem aparece duas vezes em "Melhor por tipo"', () => {
    expect(copy.inclusionNotes(group('melhor')).excluded).toContain('Rayquaza');
  });

  it('usa singular quando só um Pokémon não evolui', () => {
    const notes = groups.map((candidate) => copy.inclusionNotes(candidate).included);

    expect(notes.some((note) => note.includes('1 que não evolui ('))).toBe(true);
  });
});
