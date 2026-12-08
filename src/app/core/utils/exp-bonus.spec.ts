import { EXP_BONUS_ROTATION } from '../models/exp-bonus.model';
import { TYPE_IDS } from '../models/pokemon-type.model';
import {
  expBonusDayOf,
  expBonusDayOfType,
  nextExpBonusDay,
  timeUntilBonusChange,
} from './exp-bonus';

describe('rotação do bônus de EXP', () => {
  it('cobre os 18 tipos, cada um em um dia só', () => {
    const types = EXP_BONUS_ROTATION.flatMap((day) => day.types);

    expect([...types].sort()).toEqual(Object.keys(TYPE_IDS).sort());
  });

  it('acha o dia pela data local, e o de amanhã vira a semana', () => {
    // 07/12/2026 é segunda-feira; 13/12/2026, domingo.
    expect(expBonusDayOf(new Date(2026, 11, 7, 10)).types).toEqual(['Fogo', 'Água', 'Normal']);
    expect(nextExpBonusDay(new Date(2026, 11, 13, 23, 59)).name).toBe('Segunda-feira');
  });

  it('acha o dia de um tipo', () => {
    expect(expBonusDayOfType('Fada')?.name).toBe('Domingo');
    expect(expBonusDayOfType('Lutador')?.shortName).toBe('Quarta');
  });

  it('conta o tempo até a meia-noite, arredondando para cima', () => {
    expect(timeUntilBonusChange(new Date(2026, 11, 7, 22, 12, 30))).toBe('1 h 48 min');
    expect(timeUntilBonusChange(new Date(2026, 11, 7, 23, 55))).toBe('5 min');
  });
});
