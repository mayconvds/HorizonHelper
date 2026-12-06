import { Pipe, PipeTransform } from '@angular/core';
import { formatDecimal, formatFixed } from '../utils/text-format';

/**
 * Formata número no padrão brasileiro com até uma casa decimal; com `fractionDigits`
 * (`value | decimalPt: 2`), usa exatamente essa quantidade de casas.
 */
@Pipe({ name: 'decimalPt', standalone: false })
export class DecimalPtPipe implements PipeTransform {
  transform(value: number, fractionDigits?: number): string {
    return fractionDigits === undefined ? formatDecimal(value) : formatFixed(value, fractionDigits);
  }
}
