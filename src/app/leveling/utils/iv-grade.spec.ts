import { ivExtremes, ivVerdict, statGrade } from './iv-grade';

describe('iv-grade', () => {
  it('dá a nota de cada atributo pelos limites do jogo', () => {
    expect(statGrade(32).label).toBe('Excelente');
    expect(statGrade(29).label).toBe('Excelente');
    expect(statGrade(28).label).toBe('Ótimo');
    expect(statGrade(21).label).toBe('Ótimo');
    expect(statGrade(20).label).toBe('Bom');
    expect(statGrade(13).label).toBe('Bom');
    expect(statGrade(12).label).toBe('Regular');
    expect(statGrade(7).label).toBe('Regular');
    expect(statGrade(6).label).toBe('Fraco');
    expect(statGrade(1).label).toBe('Fraco');
  });

  it('Jynx com IV 141/192 (73%) é "Bom", como no jogo', () => {
    const verdict = ivVerdict(141, 192);

    expect(verdict.label).toBe('Bom');
    expect(verdict.tier).toBe('good');
    expect(verdict.share).toBeCloseTo(0.734, 3);
  });

  it('veredito muda nos limites de 90%, 75%, 55% e 35%', () => {
    expect(ivVerdict(173, 192).label).toBe('Excepcional');
    expect(ivVerdict(144, 192).label).toBe('Muito bom');
    expect(ivVerdict(106, 192).label).toBe('Bom');
    expect(ivVerdict(68, 192).label).toBe('Mediano');
    expect(ivVerdict(67, 192).label).toBe('Fraco');
  });

  it('marca o melhor e o pior IV, e nenhum quando todos são iguais', () => {
    expect(ivExtremes({ hp: 16, atk: 22, def: 18, spa: 20, spd: 20, spe: 20 })).toEqual({
      best: ['atk'],
      worst: ['hp'],
    });
    expect(ivExtremes({ hp: 28, atk: 23, def: 17, spa: 16, spd: 26, spe: 31 })).toEqual({
      best: ['spe'],
      worst: ['spa'],
    });
    expect(ivExtremes({ hp: 16, atk: 16, def: 16, spa: 16, spd: 16, spe: 16 })).toEqual({
      best: [],
      worst: [],
    });
  });
});
