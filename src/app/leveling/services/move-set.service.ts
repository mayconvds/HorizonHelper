import { Injectable } from '@angular/core';
import { COMBAT_RULES } from '../models/combat-rules';
import { ActiveMove } from '../models/hunt-result.model';
import { LearnedMove, LevelingDataset, LevelingSpecies } from '../models/leveling-dataset.model';

/** Golpes que o Pokémon usa na hunt num dado nível, na mesma ordem que o jogo monta. */
@Injectable({ providedIn: 'root' })
export class MoveSetService {
  /**
   * Os 16 golpes de dano aprendidos mais recentemente até o nível, com a recarga já escalada.
   * Repete a montagem do jogo: um golpe do próprio tipo entra no nível 1 e, se o nível 1 só tem
   * golpes básicos, o primeiro golpe forte também é adiantado para o nível 1.
   */
  activeMoves(dataset: LevelingDataset, species: LevelingSpecies, level: number): ActiveMove[] {
    const learnOrder = this.learnOrder(dataset, species);
    const seen = new Set<string>();
    const moves: ActiveMove[] = [];
    for (const learned of [...learnOrder].reverse()) {
      if (learned.level > level || seen.has(learned.move)) {
        continue;
      }
      seen.add(learned.move);
      const move = dataset.moves[learned.move];
      if (move && this.isDamaging(dataset, learned.move)) {
        moves.push({
          ...move,
          id: learned.move,
          cooldownMs: Math.round(learned.cooldownMs * COMBAT_RULES.moves.cooldownScale),
        });
      }
      if (moves.length >= COMBAT_RULES.moves.maxActive) {
        break;
      }
    }
    return moves;
  }

  private learnOrder(dataset: LevelingDataset, species: LevelingSpecies): LearnedMove[] {
    const starter = this.starterMove(dataset, species);
    const others = species.learnset.filter((learned) => learned.move !== starter.move);
    const firstLevel = [...others.filter((learned) => learned.level <= 1), starter];
    const onlyBasic = firstLevel.every(
      (learned) => !this.isDamaging(dataset, learned.move) || this.isBasic(learned.move),
    );
    const bonus = onlyBasic
      ? others.find(
          (learned) =>
            learned.level > 1 &&
            !this.isBasic(learned.move) &&
            this.isDamaging(dataset, learned.move),
        )
      : undefined;
    if (bonus) {
      firstLevel.push({ ...bonus, level: 1 });
    }
    const later = others.filter((learned) => learned.level > 1 && learned.move !== bonus?.move);
    return [...firstLevel, ...later];
  }

  /** Primeiro golpe de dano do próprio tipo, ou o golpe inicial do tipo principal. */
  private starterMove(dataset: LevelingDataset, species: LevelingSpecies): LearnedMove {
    const ownType = species.learnset.find(
      (learned) =>
        this.isDamaging(dataset, learned.move) &&
        species.types.includes(dataset.moves[learned.move].type),
    );
    if (ownType) {
      return { ...ownType, level: 1 };
    }
    return {
      move: COMBAT_RULES.moves.typeStarters[species.types[0]],
      level: 1,
      cooldownMs: COMBAT_RULES.moves.fallbackCooldownMs,
    };
  }

  private isDamaging(dataset: LevelingDataset, moveId: string): boolean {
    const move = dataset.moves[moveId];
    return !!move && move.category !== 'STATUS' && move.power > 0;
  }

  private isBasic(moveId: string): boolean {
    return (COMBAT_RULES.moves.basicMoves as readonly string[]).includes(moveId);
  }
}
