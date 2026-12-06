import { Injectable, inject } from '@angular/core';
import { COMBAT_RULES } from '../models/combat-rules';
import { Attacker, Defender } from '../models/hunt-result.model';
import { LevelingHunt, LevelingSpecies } from '../models/leveling-dataset.model';
import {
  HitRange,
  LevelingRoute,
  ROUTE_RULES,
  RouteHitChange,
  RouteRequest,
  RouteStage,
} from '../models/leveling-route.model';
import { expToNextLevel } from '../utils/level-exp';
import { goldPerKill } from '../utils/loot-value';
import { DamageCalculatorService } from './damage-calculator.service';
import { HOUR_MS, HuntRankingService } from './hunt-ranking.service';
import { StatCalculatorService } from './stat-calculator.service';

/** Fração do progresso dada à 1ª passada (amostras); a 2ª passada fica com o resto. */
const SAMPLING_PROGRESS_SHARE = 0.5;

const sameHitRange = (a: HitRange, b: HitRange) => a.min === b.min && a.max === b.max;

export interface RouteBuildOptions {
  /** Cancela o cálculo; a promessa rejeita com o motivo do sinal (`AbortError`). */
  signal?: AbortSignal;
  /** Fração já calculada, de 0 a 1. */
  onProgress?: (fraction: number) => void;
}

/** Rendimento de uma hunt num nível, no pior fator aleatório (como a coluna EXP/h do ranking). */
interface HuntEvaluation {
  expPerHour: number;
  hits: number;
}

/** Selvagem de uma hunt, criado uma vez por roteiro. */
interface HuntOpponent {
  wild: LevelingSpecies;
  defender: Defender;
}

/** Um trecho de níveis seguidos na mesma hunt, antes de virar etapa. */
interface StageSpan {
  hunt: LevelingHunt;
  fromLevel: number;
  toLevel: number;
}

/** Estado de um cálculo: o pedido e os caches, que só valem para ele. */
interface RouteContext {
  request: RouteRequest;
  /** Da hunt que dá mais EXP por abate para a que dá menos (ordem da poda). */
  hunts: LevelingHunt[];
  opponents: Map<string, HuntOpponent>;
  attackers: Map<number, Attacker>;
  /** Chave `nível:id da hunt`; `null` = hunt bloqueada ou sem golpe para usar. */
  evaluations: Map<string, HuntEvaluation | null>;
}

/** Monta o roteiro de upar do Nv. 1 ao 2.000: a melhor hunt em cada trecho e o tempo de cada um. */
@Injectable({ providedIn: 'root' })
export class LevelingRouteService {
  private readonly ranking = inject(HuntRankingService);
  private readonly damage = inject(DamageCalculatorService);
  private readonly stats = inject(StatCalculatorService);

  /**
   * Calcula o roteiro com as regras R1–R6 do plano: a melhor hunt de cada nível, a troca só
   * quando a nova rende 5% a mais agora e nos próximos 10 níveis, sem etapas curtas no meio.
   * Roda em blocos e devolve a vez ao navegador entre eles, para a tela não travar.
   *
   * Com uma habilidade escolhida, os níveis em que o Pokémon ainda não a aprendeu (ou em que ela
   * saiu dos golpes ativos) não têm hunt possível e ficam sem etapa: o roteiro tem um buraco ali,
   * e a etapa logo depois dele começa com `switchGain = null`.
   *
   * @param request Espécie, configuração, treinador e habilidade; o nível do Pokémon não entra (R3).
   * @param options Sinal para cancelar e aviso de progresso.
   * @returns As etapas em ordem, o total de horas sem VIP e o nível que libera cada região.
   */
  async build(request: RouteRequest, options: RouteBuildOptions = {}): Promise<LevelingRoute> {
    options.signal?.throwIfAborted();
    const context = this.createContext(request);
    const candidates = await this.sampleCandidates(context, options);
    const bestHunts = await this.findBestHunts(context, candidates, options);
    const spans = this.mergeSameHunt(
      this.absorbShortSpans(context, this.chooseSpans(context, bestHunts)),
    );
    const stages = spans.map((span, index) => this.toStage(context, span, spans[index - 1]));
    return {
      stages,
      totalHours: stages.reduce((total, stage) => total + stage.hours, 0),
      regionUnlocks: this.regionUnlocks(request),
    };
  }

  private createContext(request: RouteRequest): RouteContext {
    const speciesById = new Map(request.dataset.species.map((species) => [species.id, species]));
    const opponents = new Map(
      request.dataset.hunts.map((hunt) => {
        const wild = speciesById.get(hunt.speciesId)!;
        return [hunt.id, { wild, defender: this.ranking.wild(wild) }];
      }),
    );
    return {
      request,
      hunts: [...request.dataset.hunts].sort((a, b) => b.expPerKill - a.expPerKill),
      opponents,
      attackers: new Map(),
      evaluations: new Map(),
    };
  }

  /** O Pokémon no nível, já só com a habilidade escolhida, como o `rank()` faz. */
  private attackerAt(context: RouteContext, level: number): Attacker {
    const cached = context.attackers.get(level);
    if (cached) {
      return cached;
    }
    const { dataset, species, setup, skillId } = context.request;
    const attacker = this.ranking.attacker(dataset, species, { ...setup, level });
    const fighter = skillId
      ? { ...attacker, moves: attacker.moves.filter((move) => move.id === skillId) }
      : attacker;
    context.attackers.set(level, fighter);
    return fighter;
  }

  /** R2: o treinador acompanha o Pokémon quando está abaixo dele. */
  private trainerAt(context: RouteContext, level: number): number {
    return Math.max(context.request.trainerLevel, level);
  }

  private evaluate(
    context: RouteContext,
    level: number,
    hunt: LevelingHunt,
  ): HuntEvaluation | null {
    const key = `${level}:${hunt.id}`;
    const cached = context.evaluations.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const evaluation = this.computeEvaluation(context, level, hunt);
    context.evaluations.set(key, evaluation);
    return evaluation;
  }

  private computeEvaluation(
    context: RouteContext,
    level: number,
    hunt: LevelingHunt,
  ): HuntEvaluation | null {
    const attacker = this.attackerAt(context, level);
    if (hunt.unlockLevel > this.trainerAt(context, level) || !attacker.moves.length) {
      return null;
    }
    const { defender } = context.opponents.get(hunt.id)!;
    const rate = this.ranking.killsPerHour(context.request.dataset, attacker, defender);
    return { expPerHour: hunt.expPerKill * rate.killsPerHour, hits: rate.hitsMax };
  }

  private expPerHour(context: RouteContext, level: number, hunt: LevelingHunt): number {
    return this.evaluate(context, level, hunt)?.expPerHour ?? 0;
  }

  /**
   * 1ª passada: ranking completo só nos níveis de amostra (a cada `sampleStep` e onde alguma hunt
   * libera). Entre duas amostras nenhuma hunt nova libera e o EXP/h muda devagar, então as hunts
   * que chegam perto da melhor nas amostras vizinhas são as únicas que podem vencer no meio.
   *
   * Ocupa a primeira parte do progresso (`SAMPLING_PROGRESS_SHARE`).
   *
   * @returns As candidatas de cada nível de amostra.
   */
  private async sampleCandidates(
    context: RouteContext,
    options: RouteBuildOptions,
  ): Promise<Map<number, LevelingHunt[]>> {
    const candidates = new Map<number, LevelingHunt[]>();
    const levels = this.sampleLevels(context);
    for (const [index, level] of levels.entries()) {
      candidates.set(level, this.sampleAt(context, level));
      const done = index + 1;
      if (done % ROUTE_RULES.levelsPerChunk === 0 || done === levels.length) {
        options.onProgress?.((SAMPLING_PROGRESS_SHARE * done) / levels.length);
        await this.pause(options.signal);
      }
    }
    return candidates;
  }

  private sampleLevels(context: RouteContext): number[] {
    const { maxLevel, sampleStep } = ROUTE_RULES;
    const levels = new Set([1, maxLevel]);
    for (let level = sampleStep; level <= maxLevel; level += sampleStep) {
      levels.add(level);
    }
    context.hunts
      .filter((hunt) => hunt.unlockLevel <= maxLevel)
      .forEach((hunt) => levels.add(Math.max(1, hunt.unlockLevel)));
    return [...levels].sort((a, b) => a - b);
  }

  /**
   * Hunts com EXP/h de pelo menos `candidateShare` da melhor no nível. Poda: nenhuma hunt passa de
   * `expPerKill × teto`, em que o teto são os abates/h de quem mata com 1 hit. Como as hunts vêm
   * da maior `expPerKill` para a menor, quando esse limite não alcança a fração da melhor, nenhuma
   * das seguintes alcança, e a busca para ali.
   */
  private sampleAt(context: RouteContext, level: number): LevelingHunt[] {
    const ceiling = this.killsPerHourCeiling(context, level);
    const evaluated: { hunt: LevelingHunt; expPerHour: number }[] = [];
    let best = 0;
    for (const hunt of context.hunts) {
      if (hunt.expPerKill * ceiling <= best * ROUTE_RULES.candidateShare) {
        break;
      }
      const evaluation = this.evaluate(context, level, hunt);
      if (!evaluation) {
        continue;
      }
      evaluated.push({ hunt, expPerHour: evaluation.expPerHour });
      best = Math.max(best, evaluation.expPerHour);
    }
    return evaluated
      .filter((entry) => entry.expPerHour >= best * ROUTE_RULES.candidateShare)
      .map((entry) => entry.hunt);
  }

  /** Abates/h de uma luta de 1 hit: o máximo possível no nível. */
  private killsPerHourCeiling(context: RouteContext, level: number): number {
    const interval = this.stats.attackIntervalMs(this.attackerAt(context, level).stats.spe);
    return HOUR_MS / (interval + COMBAT_RULES.approachMs);
  }

  /**
   * 2ª passada: em cada nível, a melhor entre as candidatas da amostra anterior e da seguinte.
   * A cada `levelsPerChunk` níveis avisa o progresso (a parte que sobra depois das amostras),
   * devolve a vez ao navegador e vê se foi cancelado.
   *
   * @returns A melhor hunt de cada nível; níveis sem nenhuma hunt possível ficam de fora.
   */
  private async findBestHunts(
    context: RouteContext,
    candidates: Map<number, LevelingHunt[]>,
    options: RouteBuildOptions,
  ): Promise<Map<number, LevelingHunt>> {
    const { maxLevel, levelsPerChunk } = ROUTE_RULES;
    const samples = [...candidates.keys()];
    const bestHunts = new Map<number, LevelingHunt>();
    let nextIndex = 0;
    for (let level = 1; level <= maxLevel; level++) {
      // O 1 e o último nível são amostras, então sempre há uma amostra antes e outra depois.
      while (samples[nextIndex] < level) {
        nextIndex++;
      }
      const next = samples[nextIndex];
      const previous = next === level ? next : samples[nextIndex - 1];
      const nearby = new Set([...candidates.get(previous)!, ...candidates.get(next)!]);
      const best = this.bestOf(context, level, nearby);
      if (best) {
        bestHunts.set(level, best);
      }
      if (level % levelsPerChunk === 0 || level === maxLevel) {
        options.onProgress?.(
          SAMPLING_PROGRESS_SHARE + ((1 - SAMPLING_PROGRESS_SHARE) * level) / maxLevel,
        );
        await this.pause(options.signal);
      }
    }
    return bestHunts;
  }

  private bestOf(
    context: RouteContext,
    level: number,
    hunts: Iterable<LevelingHunt>,
  ): LevelingHunt | null {
    let best: LevelingHunt | null = null;
    let bestExpPerHour = 0;
    for (const hunt of hunts) {
      const expPerHour = this.expPerHour(context, level, hunt);
      if (expPerHour > bestExpPerHour) {
        [best, bestExpPerHour] = [hunt, expPerHour];
      }
    }
    return best;
  }

  /**
   * R4, guloso: começa na melhor do primeiro nível e só troca quando a nova melhor rende
   * `minSwitchGain` a mais no nível e também na média dos próximos `lookaheadLevels`. Isso evita
   * ir e voltar entre hunts que se alternam por pouco.
   */
  private chooseSpans(context: RouteContext, bestHunts: Map<number, LevelingHunt>): StageSpan[] {
    const spans: StageSpan[] = [];
    let current: StageSpan | undefined;
    for (let level = 1; level <= ROUTE_RULES.maxLevel; level++) {
      const best = bestHunts.get(level);
      if (!best) {
        // Sem hunt possível (habilidade ainda não aprendida): o roteiro fica com um buraco.
        current = undefined;
        continue;
      }
      if (!current || this.isWorthSwitching(context, level, current.hunt, best)) {
        current = { hunt: best, fromLevel: level, toLevel: level };
        spans.push(current);
        continue;
      }
      current.toLevel = level;
    }
    return spans;
  }

  private isWorthSwitching(
    context: RouteContext,
    level: number,
    current: LevelingHunt,
    best: LevelingHunt,
  ): boolean {
    const factor = 1 + ROUTE_RULES.minSwitchGain;
    if (best.id === current.id) {
      return false;
    }
    if (this.expPerHour(context, level, best) < this.expPerHour(context, level, current) * factor) {
      return false;
    }
    return (
      this.averageAhead(context, level, best) >= this.averageAhead(context, level, current) * factor
    );
  }

  /** Média do EXP/h nos próximos níveis, a partir do atual; hunt sem rendimento conta como 0. */
  private averageAhead(context: RouteContext, level: number, hunt: LevelingHunt): number {
    const lastLevel = Math.min(ROUTE_RULES.maxLevel, level + ROUTE_RULES.lookaheadLevels - 1);
    let total = 0;
    for (let ahead = level; ahead <= lastLevel; ahead++) {
      total += this.expPerHour(context, ahead, hunt);
    }
    return total / (lastLevel - level + 1);
  }

  /**
   * R5: um trecho do meio com menos de `minStageLevels` níveis entra no vizinho cuja hunt rende
   * mais nesses níveis (empate: o anterior). Assim nenhuma troca fica com ganho negativo. Sem
   * vizinho que possa absorver, o trecho fica.
   */
  private absorbShortSpans(context: RouteContext, spans: StageSpan[]): StageSpan[] {
    const pending = spans.map((span) => ({ ...span }));
    const result: StageSpan[] = [];
    pending.forEach((span, index) => {
      const next = pending[index + 1];
      const previous = result.at(-1);
      const isEdge = index === 0 || !next;
      if (isEdge || this.levelCount(span) >= ROUTE_RULES.minStageLevels) {
        result.push(span);
        return;
      }
      const absorber = this.bestAbsorber(context, span, [previous, next]);
      if (!absorber) {
        result.push(span);
        return;
      }
      if (absorber === previous) {
        absorber.toLevel = span.toLevel;
        return;
      }
      absorber.fromLevel = span.fromLevel;
    });
    return result;
  }

  /** Entre os vizinhos que podem absorver, o de maior EXP/h somado nos níveis do trecho curto. */
  private bestAbsorber(
    context: RouteContext,
    span: StageSpan,
    neighbors: (StageSpan | undefined)[],
  ): StageSpan | undefined {
    let best: StageSpan | undefined;
    let bestTotal = 0;
    for (const neighbor of neighbors) {
      if (!neighbor || !this.canAbsorb(context, neighbor, span)) {
        continue;
      }
      const total = this.totalExpPerHour(context, neighbor.hunt, span);
      // Só troca por quem rende estritamente mais: no empate fica o anterior, que vem primeiro.
      if (total > bestTotal) {
        [best, bestTotal] = [neighbor, total];
      }
    }
    return best;
  }

  private totalExpPerHour(context: RouteContext, hunt: LevelingHunt, span: StageSpan): number {
    let total = 0;
    for (let level = span.fromLevel; level <= span.toLevel; level++) {
      total += this.expPerHour(context, level, hunt);
    }
    return total;
  }

  /** O trecho vizinho só absorve se encosta no curto e a hunt dele rende em todos os níveis. */
  private canAbsorb(context: RouteContext, neighbor: StageSpan, span: StageSpan): boolean {
    if (!this.areAdjacent(neighbor, span) && !this.areAdjacent(span, neighbor)) {
      return false;
    }
    for (let level = span.fromLevel; level <= span.toLevel; level++) {
      if (!this.evaluate(context, level, neighbor.hunt)) {
        return false;
      }
    }
    return true;
  }

  /** Depois da absorção, um trecho pode ficar entre dois da mesma hunt: vira um só. */
  private mergeSameHunt(spans: StageSpan[]): StageSpan[] {
    const result: StageSpan[] = [];
    for (const span of spans) {
      const previous = result.at(-1);
      if (previous && previous.hunt.id === span.hunt.id && this.areAdjacent(previous, span)) {
        previous.toLevel = span.toLevel;
        continue;
      }
      result.push(span);
    }
    return result;
  }

  private areAdjacent(first: StageSpan, second: StageSpan): boolean {
    return first.toLevel + 1 === second.fromLevel;
  }

  private levelCount(span: StageSpan): number {
    return span.toLevel - span.fromLevel + 1;
  }

  /**
   * R6: horas = Σ EXP do nível ÷ EXP/h da hunt no nível. O gold segue os abates: abates/h =
   * EXP/h ÷ EXP por abate, e os abates da etapa = Σ EXP do nível ÷ EXP por abate.
   */
  private toStage(context: RouteContext, span: StageSpan, previous?: StageSpan): RouteStage {
    const { hunt, fromLevel, toLevel } = span;
    const start = this.evaluate(context, fromLevel, hunt)!;
    const end = this.evaluate(context, toLevel, hunt)!;
    const wild = context.opponents.get(hunt.id)!.wild;
    const goldKill = goldPerKill(wild.drops, context.request.dataset.items);
    let hours = 0;
    let kills = 0;
    for (let level = fromLevel; level <= toLevel; level++) {
      hours += expToNextLevel(level) / this.expPerHour(context, level, hunt);
      kills += expToNextLevel(level) / hunt.expPerKill;
    }
    return {
      hunt,
      wild,
      fromLevel,
      toLevel,
      expPerHourStart: start.expPerHour,
      expPerHourEnd: end.expPerHour,
      goldPerHourStart: (goldKill * start.expPerHour) / hunt.expPerKill,
      goldPerHourEnd: (goldKill * end.expPerHour) / hunt.expPerKill,
      goldTotal: goldKill * kills,
      hitsStart: start.hits,
      hitsEnd: end.hits,
      hours,
      switchGain: this.switchGain(context, span, previous),
      hitChanges: this.hitChanges(context, span),
    };
  }

  /**
   * Níveis da etapa em que os hits na hunt mudam. O dano sobe a cada nível, então os hits caem aos
   * poucos mesmo sem golpe novo. Um golpe aprendido só é apontado como causa quando o jogo de fato o
   * usa ali: sem ele, os hits ficariam diferentes (ex.: Double-Edge, Normal, nunca é usado contra o
   * Rhyhorn, porque um golpe de Planta super efetivo está sempre pronto).
   */
  private hitChanges(context: RouteContext, span: StageSpan): RouteHitChange[] {
    const changes: RouteHitChange[] = [];
    for (let level = span.fromLevel + 1; level <= span.toLevel; level++) {
      const hitsBefore = this.hitRangeAt(context, level - 1, span.hunt);
      const hitsAfter = this.hitRangeAt(context, level, span.hunt);
      if (!hitsBefore || !hitsAfter || sameHitRange(hitsBefore, hitsAfter)) {
        continue;
      }
      changes.push({
        level,
        moves: this.movesBehind(context, level, span.hunt, hitsAfter),
        hitsBefore,
        hitsAfter,
      });
    }
    return changes;
  }

  /** Hits na hunt num nível, como a coluna do ranking: melhor caso e pior caso. */
  private hitRangeAt(context: RouteContext, level: number, hunt: LevelingHunt): HitRange | null {
    const evaluation = this.evaluate(context, level, hunt);
    if (!evaluation) {
      return null;
    }
    return {
      min: this.fewestHits(context, this.attackerAt(context, level), hunt),
      max: evaluation.hits,
    };
  }

  /** Golpes aprendidos no nível sem os quais os hits na hunt seriam outros. */
  private movesBehind(
    context: RouteContext,
    level: number,
    hunt: LevelingHunt,
    hits: HitRange,
  ): string[] {
    const known = new Set(this.attackerAt(context, level - 1).moves.map((move) => move.id));
    const attacker = this.attackerAt(context, level);
    const learned = attacker.moves.filter((move) => !known.has(move.id));
    if (!learned.length) {
      return [];
    }
    const without = { ...attacker, moves: attacker.moves.filter((move) => known.has(move.id)) };
    if (!without.moves.length) {
      return learned.map((move) => move.name);
    }
    const { defender } = context.opponents.get(hunt.id)!;
    const withoutHits: HitRange = {
      min: this.fewestHits(context, without, hunt),
      max: this.ranking.killsPerHour(context.request.dataset, without, defender).hitsMax,
    };
    return sameHitRange(withoutHits, hits) ? [] : learned.map((move) => move.name);
  }

  /** Hits no melhor caso: golpes prontos e o maior fator aleatório (como o `hitsMin` do ranking). */
  private fewestHits(context: RouteContext, attacker: Attacker, hunt: LevelingHunt): number {
    const { defender } = context.opponents.get(hunt.id)!;
    return this.damage.simulateKill(context.request.dataset.typeChart, attacker, defender, 1).hits;
  }

  private switchGain(context: RouteContext, span: StageSpan, previous?: StageSpan): number | null {
    if (!previous || !this.areAdjacent(previous, span)) {
      return null;
    }
    const level = span.fromLevel;
    return (
      this.expPerHour(context, level, span.hunt) / this.expPerHour(context, level, previous.hunt) -
      1
    );
  }

  private regionUnlocks(request: RouteRequest): Record<string, number> {
    const unlocks: Record<string, number> = {};
    for (const hunt of request.dataset.hunts) {
      unlocks[hunt.region] = Math.min(unlocks[hunt.region] ?? hunt.unlockLevel, hunt.unlockLevel);
    }
    return unlocks;
  }

  /** Devolve a vez ao navegador (um `setTimeout(0)`) e para se o cálculo foi cancelado. */
  private async pause(signal?: AbortSignal): Promise<void> {
    await new Promise<void>((resolve) => setTimeout(resolve));
    signal?.throwIfAborted();
  }
}
