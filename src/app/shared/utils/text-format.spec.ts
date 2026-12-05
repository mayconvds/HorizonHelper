import { formatDecimal, joinWithAnd, normalizeSearch } from './text-format';

describe('text-format', () => {
  it('formata número com vírgula decimal e ponto de milhar', () => {
    expect(formatDecimal(165.73)).toBe('165,7');
    expect(formatDecimal(1035)).toBe('1.035');
  });

  it('junta itens como numa frase', () => {
    expect(joinWithAnd([])).toBe('');
    expect(joinWithAnd(['Ditto'])).toBe('Ditto');
    expect(joinWithAnd(['Ditto', 'Smeargle'])).toBe('Ditto e Smeargle');
    expect(joinWithAnd(['Unown', 'Ditto', 'Smeargle'])).toBe('Unown, Ditto e Smeargle');
  });

  it('normaliza nomes para a busca', () => {
    expect(normalizeSearch("Farfetch'd")).toBe('farfetchd');
    expect(normalizeSearch('Mr. Mime')).toBe('mrmime');
    expect(normalizeSearch('Flabébé')).toBe('flabebe');
  });
});
