import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { EXP_BONUS_PERCENT, EXP_BONUS_ROTATION } from '../../../core/models/exp-bonus.model';
import { ClockService } from '../../../core/services/clock.service';
import {
  expBonusDayOf,
  expBonusDayOfType,
  nextExpBonusDay,
  timeUntilBonusChange,
} from '../../../core/utils/exp-bonus';

/** Página "Bônus de EXP": o dia de hoje, a semana e em que dia cada tipo ganha o bônus. */
@Component({
  selector: 'app-exp-bonus-page',
  standalone: false,
  templateUrl: './exp-bonus-page.component.html',
  styleUrl: './exp-bonus-page.component.scss',
})
export class ExpBonusPageComponent {
  private readonly clock = inject(ClockService);

  protected readonly percent = EXP_BONUS_PERCENT;
  protected readonly week = EXP_BONUS_ROTATION;
  /** Os 18 tipos na ordem da semana, para a busca acompanhar a lista ao lado. */
  protected readonly types = EXP_BONUS_ROTATION.flatMap((day) => day.types);

  protected readonly today = computed(() => expBonusDayOf(this.clock.now()));
  protected readonly tomorrow = computed(() => nextExpBonusDay(this.clock.now()));
  protected readonly timeLeft = computed(() => timeUntilBonusChange(this.clock.now()));

  /** Tipo escolhido na busca "Em que dia o meu tipo ganha bônus?". */
  readonly selectedType = signal<string | null>(null);
  protected readonly selectedDay = computed(() => {
    const type = this.selectedType();
    return type ? expBonusDayOfType(type) : undefined;
  });
  /** Os outros tipos do mesmo dia, para a resposta: "junto com Sombrio e Aço". */
  protected readonly companions = computed(() => {
    const type = this.selectedType();
    return (this.selectedDay()?.types ?? []).filter((other) => other !== type).join(' e ');
  });

  constructor() {
    // Esta página não pertence a nenhuma aba de tipo: volta ao ambiente padrão.
    delete inject(DOCUMENT).body.dataset['group'];
  }
}
