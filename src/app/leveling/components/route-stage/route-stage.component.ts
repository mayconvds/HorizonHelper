import { Component, computed, input } from '@angular/core';
import { formatDecimal } from '../../../shared/utils/text-format';
import { HuntResult } from '../../models/hunt-result.model';
import { ROUTE_RULES, RouteStage } from '../../models/leveling-route.model';
import { formatExpRate, formatHitRange, formatHours, vipFactor } from '../../utils/route-format';

/**
 * A hunt da etapa atual no nível atual do Pokémon: a linha do ranking e o dano de um hit do golpe
 * principal, do pior ao melhor fator aleatório. Sobe a cada nível, junto com o Pokémon.
 */
export interface StageNow {
  result: HuntResult;
  damage: { min: number; max: number };
}

/** Posição da etapa em relação ao nível do Pokémon. */
export type StageState = 'done' | 'now' | 'next';

/** Uma etapa do roteiro de upar: níveis, hunt, selvagem, EXP/h, gold/h, hits e tempo. */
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
  /** Nível atual do Pokémon. */
  readonly level = input.required<number>();
  /** A hunt desta etapa no nível atual (só na etapa "você está aqui"), como no ranking. */
  readonly now = input<StageNow | null>(null);

  protected readonly formatHitRange = formatHitRange;

  /** Números da etapa no nível atual, recalculados a cada mudança no formulário. */
  protected readonly current = computed(() => {
    const now = this.now();
    if (!now) {
      return null;
    }
    const { result, damage } = now;
    return {
      hits: formatHitRange({ min: result.hitsMin, max: result.hitsMax }),
      hitsLabel: result.hitsMax === 1 ? 'hit' : 'hits',
      killsPerHour: result.killsPerHour,
      exp: formatExpRate(result.expPerHour * vipFactor(this.vip())),
      move: result.mainMove.name,
      damageMin: damage.min,
      damageMax: damage.max,
      goldPerHour: result.goldPerHour,
      goldPerKill: result.goldPerKill,
    };
  });

  protected readonly figures = computed(() => {
    const stage = this.stage();
    const factor = vipFactor(this.vip());
    return {
      expStart: formatExpRate(stage.expPerHourStart * factor),
      expEnd: formatExpRate(stage.expPerHourEnd * factor),
      // O VIP só mexe no EXP: o gold/h e o gold da etapa não mudam com ele.
      goldStart: formatDecimal(Math.round(stage.goldPerHourStart)),
      goldEnd: formatDecimal(Math.round(stage.goldPerHourEnd)),
      goldTotal: formatDecimal(Math.round(stage.goldTotal)),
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
