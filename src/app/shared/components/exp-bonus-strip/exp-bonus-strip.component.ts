import { Component, computed, inject } from '@angular/core';
import { EXP_BONUS_PERCENT } from '../../../core/models/exp-bonus.model';
import { ClockService } from '../../../core/services/clock.service';
import { expBonusDayOf, timeUntilBonusChange } from '../../../core/utils/exp-bonus';

/** Faixa abaixo da barra do topo com os tipos que ganham o bônus de EXP hoje. */
@Component({
  selector: 'app-exp-bonus-strip',
  standalone: false,
  templateUrl: './exp-bonus-strip.component.html',
  styleUrl: './exp-bonus-strip.component.scss',
})
export class ExpBonusStripComponent {
  private readonly clock = inject(ClockService);

  protected readonly percent = EXP_BONUS_PERCENT;
  protected readonly today = computed(() => expBonusDayOf(this.clock.now()));
  protected readonly timeLeft = computed(() => timeUntilBonusChange(this.clock.now()));
}
