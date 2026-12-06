import { Component, computed, input } from '@angular/core';
import { ROUTE_RULES, RouteStage } from '../../models/leveling-route.model';
import { formatExpRate, formatHours, vipFactor } from '../../utils/route-format';

/** Posição da etapa em relação ao nível do Pokémon. */
export type StageState = 'done' | 'now' | 'next';

/** Uma etapa do roteiro de upar: níveis, hunt, selvagem, EXP/h, hits e tempo. */
@Component({
  selector: 'app-route-stage',
  standalone: false,
  templateUrl: './route-stage.component.html',
  styleUrl: './route-stage.component.scss',
  host: {
    '[class.stage--done]': "state() === 'done'",
    '[class.stage--now]': "state() === 'now'",
  },
})
export class RouteStageComponent {
  readonly stage = input.required<RouteStage>();
  /** Posição na lista, a partir de 0. */
  readonly index = input.required<number>();
  readonly state = input.required<StageState>();
  readonly vip = input(false);
  /** Horas de hunt (sem VIP) do Nv. 1 até o fim desta etapa. */
  readonly cumulativeHours = input.required<number>();

  protected readonly figures = computed(() => {
    const stage = this.stage();
    const factor = vipFactor(this.vip());
    return {
      expStart: formatExpRate(stage.expPerHourStart * factor),
      expEnd: formatExpRate(stage.expPerHourEnd * factor),
      hits:
        stage.hitsStart === stage.hitsEnd
          ? `${stage.hitsStart}`
          : `${stage.hitsStart} → ${stage.hitsEnd}`,
      hours: formatHours(stage.hours / factor),
      cumulative: formatHours(this.cumulativeHours() / factor),
      untilLevel: Math.min(stage.toLevel + 1, ROUTE_RULES.maxLevel),
    };
  });
}
