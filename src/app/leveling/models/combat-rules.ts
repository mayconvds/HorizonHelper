import { StatId } from './leveling-dataset.model';

/**
 * Regras de combate do jogo, copiadas do bundle de pokehorizonidle.com (05/12/2026).
 * Se o jogo mudar uma regra, mude aqui e nos testes que citam o valor.
 */
export const COMBAT_RULES = {
  /** Expoente da qualidade por atributo: `(base + 2 × IV) × nível ÷ 100 × qualidade^exp`. */
  statExponent: { hp: 0.95, atk: 0.8, def: 0.8, spa: 0.8, spd: 0.8, spe: 0.95 } satisfies Record<
    StatId,
    number
  >,
  /** Shiny multiplica cada atributo por ∛1,2. */
  shinyFactor: Math.cbrt(1.2),
  combatHpPerHp: 12,
  minCombatHp: 24,
  wild: {
    iv: 16,
    quality: 1,
    hpMultiplier: 5,
    /** O dano que os selvagens recebem é dividido por este valor. */
    defenseMultiplier: 7.7,
    /** Redução da vida dos selvagens por faixa de nível. */
    levelHp: [
      { minLevel: 1, maxLevel: 9, multiplier: 0.85 },
      { minLevel: 10, maxLevel: 30, multiplier: 0.6 },
      { minLevel: 31, maxLevel: 40, multiplier: 0.85 },
    ],
  },
  damage: {
    stab: 1.5,
    /** ×2 vira 1 + 1,5 × (2 − 1) = ×2,5; resistência ÷ 1,5. */
    typeAmplification: 1.5,
    /** Imunidade conta como ×0,25 antes da amplificação. */
    immuneRawMultiplier: 0.25,
    randomMin: 0.85,
    playerDamageScale: 10,
    levelAdvantagePerLevel: 0.04,
    levelAdvantageMin: 0.5,
    levelAdvantageMax: 2,
  },
  moves: {
    maxActive: 16,
    cooldownScale: 0.15,
    fallbackCooldownMs: 15000,
    basicMoves: ['tackle', 'quick-attack', 'pluck'],
    attackIntervalFastestSpe: 5000,
    attackIntervalMinMs: 900,
    attackIntervalMaxMs: 1800,
    /** Golpe inicial de cada tipo quando a espécie não aprende um golpe de dano do próprio tipo. */
    typeStarters: {
      Normal: 'tackle',
      Fogo: 'ember',
      Água: 'water-gun',
      Elétrico: 'thunder-shock',
      Planta: 'vine-whip',
      Gelo: 'powder-snow',
      Lutador: 'karate-chop',
      Veneno: 'acid',
      Terra: 'mud-shot',
      Voador: 'gust',
      Psíquico: 'confusion',
      Inseto: 'struggle-bug',
      Pedra: 'rock-throw',
      Fantasma: 'lick',
      Dragão: 'twister',
      Sombrio: 'pursuit',
      Aço: 'metal-claw',
      Fada: 'fairy-wind',
    } as Record<string, string>,
  },
  /**
   * Estimativa do site: tempo para chegar ao próximo selvagem depois de um abate. Medido no jogo
   * em 06/12/2026: de 0 a ~7 s além do intervalo de ataque, conforme a posição dos selvagens.
   */
  approachMs: 2000,
  /** O servidor do jogo age a cada 250 ms: ataques e recargas caem nesses ticks. */
  tickMs: 250,
  vipExpMultiplier: 1.5,
  /** EXP do nível N para o N+1 = a·N² + b·N + c (função `Xc` do boot.js, 05/12/2026). */
  levelExp: { quadratic: 50, linear: -150, constant: 200 },
  maxIv: 32,
  minIv: 1,
  minQuality: 0.8,
  maxQuality: 4,
} as const;

/** Rótulos de qualidade do jogo; cada um vale a partir do valor indicado. */
export const QUALITY_LABELS: readonly { min: number; label: string }[] = [
  { min: 3, label: 'Anciã' },
  { min: 2, label: 'Mítica' },
  { min: 1.7, label: 'Lendária' },
  { min: 1.5, label: 'Épica' },
  { min: 1.3, label: 'Rara' },
  { min: 1.1, label: 'Incomum' },
  { min: 1, label: 'Comum' },
  { min: 0, label: 'Fraca' },
];
