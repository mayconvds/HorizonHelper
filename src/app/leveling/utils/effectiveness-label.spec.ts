import { effectivenessLabel } from './effectiveness-label';

describe('effectivenessLabel', () => {
  it('descreve cada faixa de efetividade', () => {
    expect(effectivenessLabel(2.5)).toEqual({ text: 'Super efetivo ×2,5', tone: 'super' });
    expect(effectivenessLabel(1)).toEqual({ text: 'Neutro', tone: 'neutral' });
    expect(effectivenessLabel(0.5 / 1.5)).toEqual({ text: 'Pouco efetivo ×0,3', tone: 'weak' });
    expect(effectivenessLabel(0.25 / 1.5)).toEqual({ text: 'Quase imune ×0,2', tone: 'immune' });
  });
});
