import {
  formatDays,
  formatExpRate,
  formatHitRange,
  formatHours,
  gainPercent,
  vipFactor,
} from './route-format';

describe('formatHitRange', () => {
  it('mostra um número só quando min e max são iguais e a faixa quando não', () => {
    expect(formatHitRange({ min: 3, max: 3 })).toBe('3');
    expect(formatHitRange({ min: 2, max: 3 })).toBe('2–3');
  });
});

describe('formatHours', () => {
  it('mostra minutos abaixo de 1 hora, com no mínimo 1 min', () => {
    expect(formatHours(0.3)).toBe('18 min');
    expect(formatHours(0.001)).toBe('1 min');
  });

  it('mostra horas inteiras com ponto no milhar', () => {
    expect(formatHours(3.7)).toBe('4 h');
    expect(formatHours(12_508.4)).toBe('12.508 h');
  });
});

describe('formatDays', () => {
  it('converte horas em dias inteiros', () => {
    expect(formatDays(12_508)).toBe('521');
  });
});

describe('formatExpRate', () => {
  it('usa "mil" abaixo de 1 milhão', () => {
    expect(formatExpRate(21_214)).toBe('21 mil');
    expect(formatExpRate(626_253)).toBe('626 mil');
  });

  it('usa "mi" com duas casas a partir de 1 milhão, inclusive quando "mil" arredondaria para 1.000', () => {
    expect(formatExpRate(3_397_500)).toBe('3,40 mi');
    expect(formatExpRate(999_600)).toBe('1,00 mi');
  });
});

describe('gainPercent', () => {
  it('arredonda o ganho para pontos percentuais inteiros', () => {
    expect(gainPercent(1.0712)).toBe(107);
    expect(gainPercent(0.0549)).toBe(5);
  });
});

describe('vipFactor', () => {
  it('vale 1,5 com VIP e 1 sem', () => {
    expect(vipFactor(true)).toBe(1.5);
    expect(vipFactor(false)).toBe(1);
  });
});
