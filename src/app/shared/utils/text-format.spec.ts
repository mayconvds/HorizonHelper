import {
  dexNumber,
  formatDecimal,
  formatFixed,
  joinWithAnd,
  normalizeSearch,
  readFixedMask,
  toSlug,
} from './text-format';

describe('text-format', () => {
  it('formata número com vírgula decimal e ponto de milhar', () => {
    expect(formatDecimal(165.73)).toBe('165,7');
    expect(formatDecimal(1035)).toBe('1.035');
  });

  it('formata número com casas decimais fixas', () => {
    expect(formatFixed(2.71, 2)).toBe('2,71');
    expect(formatFixed(2.7, 2)).toBe('2,70');
    expect(formatFixed(1, 2)).toBe('1,00');
  });

  it('lê a máscara de casas fixas da direita para a esquerda', () => {
    expect(readFixedMask('', 2, 3)).toBe(0);
    expect(readFixedMask('0,002', 2, 3)).toBe(0.02);
    expect(readFixedMask('0,027', 2, 3)).toBe(0.27);
    expect(readFixedMask('0,271', 2, 3)).toBe(2.71);
    expect(readFixedMask('2,714', 2, 3)).toBe(2.71);
    expect(readFixedMask('2,7', 2, 3)).toBe(0.27);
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

  it('gera o slug dos sprites a partir do nome', () => {
    expect(toSlug('Mr. Mime')).toBe('mr-mime');
    expect(toSlug('Nidoran Female')).toBe('nidoran-female');
    expect(toSlug("Farfetch'd")).toBe('farfetch-d');
  });

  it('formata o número da Pokédex com três dígitos', () => {
    expect(dexNumber(6)).toBe('006');
    expect(dexNumber(649)).toBe('649');
  });
});
