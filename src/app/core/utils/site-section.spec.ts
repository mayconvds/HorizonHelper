import { siteSectionOf } from './site-section';

describe('siteSectionOf', () => {
  it('reconhece o Onde upar e o Onde caçar, com ou sem query', () => {
    expect(siteSectionOf('/onde-upar')).toBe('leveling');
    expect(siteSectionOf('/onde-cacar?pokemon=breloom')).toBe('hunting');
  });

  it('trata qualquer outra rota como uma aba do ranking', () => {
    expect(siteSectionOf('/geral')).toBe('ranking');
    expect(siteSectionOf('/fogo#charizard')).toBe('ranking');
    expect(siteSectionOf('/')).toBe('ranking');
  });
});
