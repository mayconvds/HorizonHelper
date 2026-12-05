import { Pipe, PipeTransform } from '@angular/core';
import { formatDecimal } from '../utils/text-format';

/** Formata número no padrão brasileiro com até uma casa decimal. */
@Pipe({ name: 'decimalPt', standalone: false })
export class DecimalPtPipe implements PipeTransform {
  transform(value: number): string {
    return formatDecimal(value);
  }
}
