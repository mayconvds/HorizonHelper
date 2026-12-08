import { siteSectionOf } from './site-section';

describe('siteSectionOf', () => {
  it('reconhece o Onde upar, o Onde caçar e o Bônus de EXP, com ou sem query', () => {
    expect(siteSectionOf('/onde-upar')).toBe('leveling');
    expect(siteSectionOf('/onde-cacar?pokemon=breloom')).toBe('hunting');
    expect(siteSectionOf('/bonus-exp')).toBe('bonus');
  });

  it('trata qualquer outra rota como uma aba do ranking', () => {
    expect(siteSectionOf('/geral')).toBe('ranking');
    expect(siteSectionOf('/fogo#charizard')).toBe('ranking');
    expect(siteSectionOf('/')).toBe('ranking');
  });
});
