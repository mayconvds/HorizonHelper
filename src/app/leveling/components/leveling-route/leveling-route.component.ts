import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { typeColor } from '../../../core/models/pokemon-type.model';
import { SegmentOption } from '../../../shared/components/segmented-control/segmented-control.component';
import { formatDecimal, formatFixed } from '../../../shared/utils/text-format';
import { LevelingDataset, LevelingSpecies, STAT_IDS } from '../../models/leveling-dataset.model';
import {
  LevelingRoute,
  ROUTE_RULES,
  RouteRequest,
  RouteStage,
} from '../../models/leveling-route.model';
import { PokemonSetup } from '../../models/pokemon-setup.model';
import { COMBAT_RULES } from '../../models/combat-rules';
import { DamageCalculatorService } from '../../services/damage-calculator.service';
import { HuntRankingService } from '../../services/hunt-ranking.service';
import { LevelingRouteService } from '../../services/leveling-route.service';
import { formatDays, formatHours, gainPercent, vipFactor } from '../../utils/route-format';
import { switchReason } from '../../utils/switch-reason';
import { TickLabelMetrics, TimelineMark, layoutTickLabels } from '../../utils/tick-label-layout';
import { StageNow, StageState } from '../route-stage/route-stage.component';

/** Escala da linha do tempo: cada faixa pesa pelos níveis ou pelas horas da etapa. */
export type RouteScale = 'level' | 'time';
type VipMode = 'off' | 'on';

const VIP_OPTIONS: readonly SegmentOption<VipMode>[] = [
  { value: 'off', label: 'Sem VIP' },
  { value: 'on', label: 'Com VIP (+50%)' },
];

const SCALE_OPTIONS: readonly SegmentOption<RouteScale>[] = [
  { value: 'level', label: 'Por nível' },
  { value: 'time', label: 'Por tempo' },
];

/** Formato do skeleton da primeira conta: os 5 números do topo, 3 etapas e 4 números por etapa. */
const SKELETON_FIGURE_COUNT = 5;
const SKELETON_STAGE_COUNT = 3;
const SKELETON_STAGE_NUMBER_COUNT = 4;

/** A região inicial não ganha marca na linha do tempo: ela já é o Nv. 1. */
const FIRST_REGION = 'Kanto';
/**
 * Largura estimada dos caracteres dos rótulos da linha do tempo (Inter 11px), com folga para errar
 * juntando a mais, e o espaço mínimo entre dois rótulos. O marcador "você" é em negrito 700.
 */
const TICK_LABEL_METRICS: TickLabelMetrics = { charWidth: 6, gap: 8 };
const MARKER_CHAR_WIDTH_PX = 7;

/** Faixa da linha do tempo; `stageIndex` nulo = níveis sem a habilidade escolhida (só o trilho). */
interface TimelinePiece {
  stageIndex: number | null;
  weight: number;
  color: string;
  title: string;
}

/** Faixa entre duas etapas: a troca de hunt ou o trecho sem a habilidade escolhida. */
type StageStrip =
  { kind: 'switch'; level: number; gain: number; reason: string } | { kind: 'gap'; text: string };

interface StageItem {
  stage: RouteStage;
  state: StageState;
  cumulativeHours: number;
  strip: StageStrip | null;
}

/** Só o que muda o roteiro (R3 e o treinador); o nível do Pokémon só move o marcador (R9). */
function sameRouteRequest(a: RouteRequest, b: RouteRequest): boolean {
  return (
    a.dataset === b.dataset &&
    a.species === b.species &&
    a.trainerLevel === b.trainerLevel &&
    a.skillId === b.skillId &&
    a.setup.name === b.setup.name &&
    a.setup.quality === b.setup.quality &&
    a.setup.shiny === b.setup.shiny &&
    STAT_IDS.every((stat) => a.setup.iv[stat] === b.setup.iv[stat])
  );
}

function isAbortError(error: unknown): boolean {
  return error instanceof Object && 'name' in error && error.name === 'AbortError';
}

function levelCount(stage: RouteStage): number {
  return stage.toLevel - stage.fromLevel + 1;
}

function skillGapText(fromLevel: number, toLevel: number): string {
  const range =
    fromLevel === toLevel
      ? `no Nv. ${formatDecimal(fromLevel)}`
      : `do Nv. ${formatDecimal(fromLevel)} ao Nv. ${formatDecimal(toLevel)}`;
  return `Sem a habilidade escolhida ${range}`;
}

function plural(count: number, singular: string, pluralForm: string): string {
  return `${formatDecimal(count)} ${count === 1 ? singular : pluralForm}`;
}

function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Painel "Roteiro de upar": começa fechado e só calcula quando aberto (R8, R9). Mostra os totais,
 * a linha do tempo e a lista de etapas do roteiro montado pelo `LevelingRouteService`.
 */
@Component({
  selector: 'app-leveling-route',
  standalone: false,
  templateUrl: './leveling-route.component.html',
  styleUrl: './leveling-route.component.scss',
})
export class LevelingRouteComponent {
  private readonly routes = inject(LevelingRouteService);
  private readonly ranking = inject(HuntRankingService);
  private readonly damage = inject(DamageCalculatorService);
  private readonly injector = inject(Injector);
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly stageElements = viewChildren('stage', { read: ElementRef });
  private readonly barElement = viewChild<ElementRef<HTMLElement>>('bar');
  /** Largura da barra da linha do tempo, em px; 0 até a primeira medida. */
  private readonly barWidth = signal(0);

  readonly dataset = input.required<LevelingDataset>();
  readonly species = input.required<LevelingSpecies>();
  readonly setup = input.required<PokemonSetup>();
  readonly trainerLevel = input.required<number>();
  /** Habilidade usada sozinha; vazio = rotação do jogo. */
  readonly skillId = input('');

  readonly open = signal(false);
  readonly vip = signal(false);
  readonly scale = signal<RouteScale>('level');
  readonly route = signal<LevelingRoute | null>(null);
  /** Fração calculada, de 0 a 1; null quando não está calculando. */
  readonly progress = signal<number | null>(null);
  readonly failed = signal(false);
  /** Etapa destacada pelo mouse na linha do tempo ou na lista. */
  readonly highlighted = signal<number | null>(null);

  protected readonly vipOptions = VIP_OPTIONS;
  protected readonly scaleOptions = SCALE_OPTIONS;
  protected readonly maxLevel = ROUTE_RULES.maxLevel;
  protected readonly gainPercent = gainPercent;
  protected readonly skeletonFigures = Array.from({ length: SKELETON_FIGURE_COUNT });
  protected readonly skeletonStages = Array.from({ length: SKELETON_STAGE_COUNT });
  protected readonly skeletonStageNumbers = Array.from({ length: SKELETON_STAGE_NUMBER_COUNT });

  /** Pedido do roteiro; não muda quando só o nível do Pokémon muda. */
  private readonly request = computed<RouteRequest>(
    () => ({
      dataset: this.dataset(),
      species: this.species(),
      setup: this.setup(),
      trainerLevel: this.trainerLevel(),
      skillId: this.skillId(),
    }),
    { equal: sameRouteRequest },
  );
  /** Pedido do roteiro que está na tela, para não recalcular ao fechar e abrir de novo. */
  private builtRequest: RouteRequest | null = null;

  protected readonly level = computed(() => this.setup().level);
  protected readonly progressPercent = computed(() => {
    const progress = this.progress();
    return progress === null ? null : Math.round(progress * 100);
  });

  protected readonly subtitle = computed(() => {
    const setup = this.setup();
    const parts = [setup.name, `qualidade ${formatFixed(setup.quality, 2)}`, this.ivText(setup)];
    if (setup.shiny) {
      parts.push('shiny');
    }
    parts.push(this.skillText());
    const route = this.route();
    if (route && this.progress() === null) {
      const switches = route.stages.filter((stage) => stage.switchGain !== null).length;
      parts.push(
        `${plural(route.stages.length, 'etapa', 'etapas')}, ${plural(switches, 'troca', 'trocas')}`,
      );
    }
    return parts.join(' · ');
  });

  /**
   * A hunt da etapa atual no nível atual do Pokémon, com o mesmo cálculo do ranking. Muda junto
   * com o formulário (nível, qualidade, IVs), sem recalcular o roteiro inteiro.
   */
  protected readonly now = computed<StageNow | null>(() => {
    const stage = this.summary()?.current;
    if (!stage) {
      return null;
    }
    const dataset = this.dataset();
    const attacker = this.ranking.attacker(dataset, this.species(), this.setup());
    const result = this.ranking.huntResult(dataset, attacker, stage.hunt, this.skillId());
    if (!result) {
      return null;
    }
    const defender = this.ranking.wild(stage.wild);
    const hit = (factor: number) =>
      this.damage.hitDamage(dataset.typeChart, attacker, defender, result.mainMove, factor);
    return { result, damage: { min: hit(COMBAT_RULES.damage.randomMin), max: hit(1) } };
  });

  /**
   * Os quatro primeiros números do topo; tempos já com o VIP aplicado. O 5º, "gold/h agora", vem
   * de `now` (que depende deste `summary`, por isso não entra aqui).
   */
  protected readonly summary = computed(() => {
    const route = this.route();
    if (!route) {
      return null;
    }
    const level = this.level();
    const factor = vipFactor(this.vip());
    const currentIndex = route.stages.findIndex(
      (stage) => stage.fromLevel <= level && level <= stage.toLevel,
    );
    const remaining = route.stages.reduce(
      (total, stage) => total + this.hoursFrom(stage, level),
      0,
    );
    return {
      stageCount: route.stages.length,
      total: formatHours(route.totalHours / factor),
      totalDays: formatDays(route.totalHours / factor),
      remaining: formatHours(remaining / factor),
      remainingDays: formatDays(remaining / factor),
      currentIndex,
      current: currentIndex >= 0 ? route.stages[currentIndex] : undefined,
      next: route.stages.find((stage) => stage.fromLevel > level),
    };
  });

  protected readonly stageItems = computed<StageItem[]>(() => {
    const route = this.route();
    if (!route) {
      return [];
    }
    let cumulativeHours = 0;
    return route.stages.map((stage, index) => {
      cumulativeHours += stage.hours;
      return {
        stage,
        state: this.stateOf(stage),
        cumulativeHours,
        strip: this.stripBefore(route, index),
      };
    });
  });

  /** Níveis sem a habilidade escolhida depois da última etapa, se houver. */
  protected readonly trailingGap = computed(() => {
    const last = this.route()?.stages.at(-1);
    return last && last.toLevel < ROUTE_RULES.maxLevel
      ? skillGapText(last.toLevel + 1, ROUTE_RULES.maxLevel)
      : null;
  });

  protected readonly pieces = computed<TimelinePiece[]>(() => {
    const route = this.route();
    if (!route) {
      return [];
    }
    const byTime = this.scale() === 'time';
    const pieces: TimelinePiece[] = [];
    let nextLevel = 1;
    route.stages.forEach((stage, index) => {
      // Por tempo, os níveis sem etapa não somam horas e não ocupam espaço.
      if (!byTime && stage.fromLevel > nextLevel) {
        pieces.push(this.gapPiece(stage.fromLevel - nextLevel));
      }
      pieces.push({
        stageIndex: index,
        weight: byTime ? stage.hours : levelCount(stage),
        color: typeColor(stage.wild.types[0]),
        title: `Nv. ${formatDecimal(stage.fromLevel)}–${formatDecimal(stage.toLevel)} · ${stage.hunt.name}`,
      });
      nextLevel = stage.toLevel + 1;
    });
    if (!byTime && nextLevel <= ROUTE_RULES.maxLevel) {
      pieces.push(this.gapPiece(ROUTE_RULES.maxLevel - nextLevel + 1));
    }
    return pieces;
  });

  /**
   * O marcador "você": perto das bordas, o texto encosta na borda em vez de centrar, para não sair
   * do painel. A distância é medida em px, porque no celular 4% da barra são só uns 13px.
   */
  protected readonly marker = computed(() => {
    const left = this.percentAt(this.level());
    const barWidth = this.barWidth();
    const center = (left / 100) * barWidth;
    const halfLabel =
      (`você · Nv. ${formatDecimal(this.level())}`.length * MARKER_CHAR_WIDTH_PX) / 2;
    const atStart = center < halfLabel;
    return { left, atStart, atEnd: !atStart && center > barWidth - halfLabel };
  });

  /** Nv. 1, o nível que libera cada região depois de Kanto e o Nv. 2.000. */
  protected readonly marks = computed<TimelineMark[]>(() => {
    const route = this.route();
    if (!route) {
      return [];
    }
    const regions = Object.entries(route.regionUnlocks)
      .filter(([region]) => region !== FIRST_REGION)
      .sort(([, a], [, b]) => a - b)
      .map(([region, level]) => ({ level, region }));
    return [{ level: 1, region: '' }, ...regions, { level: ROUTE_RULES.maxLevel, region: '' }].map(
      (mark) => ({ ...mark, percent: this.percentAt(mark.level) }),
    );
  });

  /** Rótulos das marcas sem sobreposição: em duas linhas e, se ainda faltar espaço, juntos. */
  protected readonly tickLabels = computed(() =>
    layoutTickLabels(this.marks(), this.barWidth(), TICK_LABEL_METRICS),
  );
  protected readonly hasSecondTickRow = computed(() =>
    this.tickLabels().some((label) => label.row > 0),
  );

  constructor() {
    // A posição dos rótulos depende da largura da barra em px; ela muda com a tela e com o painel.
    effect((onCleanup) => {
      const bar = this.barElement()?.nativeElement;
      if (!bar || typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(([entry]) => this.barWidth.set(entry.contentRect.width));
      observer.observe(bar);
      onCleanup(() => observer.disconnect());
    });
    // R9: calcula só com o painel aberto e espera o formulário parar de mudar. Uma mudança no
    // meio do cálculo cancela o anterior.
    effect((onCleanup) => {
      if (!this.open()) {
        return;
      }
      const request = this.request();
      if (request === this.builtRequest) {
        return;
      }
      this.progress.set(0);
      this.failed.set(false);
      const controller = new AbortController();
      const timer = setTimeout(() => this.load(request, controller.signal), ROUTE_RULES.debounceMs);
      onCleanup(() => {
        clearTimeout(timer);
        controller.abort();
      });
    });
  }

  /** Abre ou fecha com o slide de 200 ms; a altura é medida antes e depois da troca de classe. */
  toggle(): void {
    const body = this.body().nativeElement;
    const from = body.offsetHeight;
    this.open.update((open) => !open);
    afterNextRender(() => this.slide(body, from), { injector: this.injector });
  }

  /** Clique numa faixa da linha do tempo: rola a lista até a etapa. */
  scrollToStage(index: number): void {
    this.stageElements()[index]?.nativeElement.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });
  }

  private slide(body: HTMLElement, from: number): void {
    if (prefersReducedMotion()) {
      return;
    }
    body.getAnimations().forEach((animation) => animation.cancel());
    const to = this.open() ? body.scrollHeight : 0;
    body.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: ROUTE_RULES.slideMs,
      easing: 'ease',
    });
  }

  private async load(request: RouteRequest, signal: AbortSignal): Promise<void> {
    try {
      const route = await this.routes.build(request, {
        signal,
        onProgress: (fraction) => this.progress.set(fraction),
      });
      // O cálculo pode terminar logo antes de ser cancelado; o resultado já está velho.
      if (signal.aborted) {
        return;
      }
      this.route.set(route);
      this.builtRequest = request;
    } catch (error) {
      if (isAbortError(error)) {
        return;
      }
      console.error(error);
      this.route.set(null);
      this.failed.set(true);
    }
    this.progress.set(null);
  }

  private ivText(setup: PokemonSetup): string {
    const values = STAT_IDS.map((stat) => setup.iv[stat]);
    return values.every((value) => value === values[0])
      ? `IV ${values[0]}`
      : `IVs ${values.join('/')}`;
  }

  private skillText(): string {
    const skill = this.dataset().moves[this.skillId()];
    return skill ? `habilidade ${skill.name}` : 'rotação do jogo';
  }

  private stateOf(stage: RouteStage): StageState {
    const level = this.level();
    if (level > stage.toLevel) {
      return 'done';
    }
    return level >= stage.fromLevel ? 'now' : 'next';
  }

  /** Horas que faltam numa etapa a partir do nível (só a parte que sobra da etapa atual). */
  private hoursFrom(stage: RouteStage, level: number): number {
    if (level > stage.toLevel) {
      return 0;
    }
    if (level < stage.fromLevel) {
      return stage.hours;
    }
    return (stage.hours * (stage.toLevel - level + 1)) / levelCount(stage);
  }

  private stripBefore(route: LevelingRoute, index: number): StageStrip | null {
    const stage = route.stages[index];
    const previous = route.stages[index - 1];
    if (!previous) {
      return stage.fromLevel > 1
        ? { kind: 'gap', text: skillGapText(1, stage.fromLevel - 1) }
        : null;
    }
    if (stage.switchGain === null) {
      return { kind: 'gap', text: skillGapText(previous.toLevel + 1, stage.fromLevel - 1) };
    }
    return {
      kind: 'switch',
      level: stage.fromLevel,
      gain: stage.switchGain,
      reason: switchReason(previous, stage, route.regionUnlocks),
    };
  }

  private gapPiece(levels: number): TimelinePiece {
    return { stageIndex: null, weight: levels, color: 'transparent', title: '' };
  }

  /** Posição (em %) do início de um nível na linha do tempo, na escala escolhida. */
  private percentAt(level: number): number {
    const route = this.route();
    if (!route) {
      return 0;
    }
    if (this.scale() === 'level') {
      return ((level - 1) / ROUTE_RULES.maxLevel) * 100;
    }
    let elapsed = 0;
    for (const stage of route.stages) {
      if (level < stage.fromLevel) {
        break;
      }
      if (level <= stage.toLevel) {
        elapsed += (stage.hours * (level - stage.fromLevel)) / levelCount(stage);
        break;
      }
      elapsed += stage.hours;
    }
    return (elapsed / route.totalHours) * 100;
  }
}
