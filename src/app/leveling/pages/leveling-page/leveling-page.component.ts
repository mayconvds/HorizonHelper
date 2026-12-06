import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { STAT_IDS } from '../../models/leveling-dataset.model';
import {
  HUNT_SORT_LABELS,
  HUNT_SORT_OPTIONS,
  HuntSortId,
  RegionFilter,
} from '../../models/hunt-result.model';
import { DEFAULT_SETUP, PokemonSetup, SavedPokemon } from '../../models/pokemon-setup.model';
import { HuntRankingService } from '../../services/hunt-ranking.service';
import { LevelingDataService } from '../../services/leveling-data.service';
import { SavedPokemonService } from '../../services/saved-pokemon.service';

/** Quantas hunts aparecem antes do botão "Mostrar todas". */
export const HUNTS_PAGE_SIZE = 25;

/** Atalhos para o que vem depois do formulário; o fragmento é o id do título de cada bloco. */
const JUMP_LINKS = [
  { label: 'Roteiro', fragment: 'leveling-route-title' },
  { label: 'Seu Pokémon', fragment: 'seu-pokemon' },
  { label: 'Ranking de hunts', fragment: 'ranking-title' },
] as const;

const setupOf = ({ id: _id, ...setup }: SavedPokemon): PokemonSetup => setup;

const sameSetup = (a: PokemonSetup, b: PokemonSetup) =>
  a.name === b.name &&
  a.level === b.level &&
  a.quality === b.quality &&
  a.shiny === b.shiny &&
  STAT_IDS.every((stat) => a.iv[stat] === b.iv[stat]);

/** Página "Onde upar": liga o formulário, os salvos, o resumo do Pokémon e o ranking de hunts. */
@Component({
  selector: 'app-leveling-page',
  standalone: false,
  templateUrl: './leveling-page.component.html',
  styleUrl: './leveling-page.component.scss',
})
export class LevelingPageComponent {
  private readonly data = inject(LevelingDataService);
  private readonly ranking = inject(HuntRankingService);
  private readonly savedPokemon = inject(SavedPokemonService);

  protected readonly sortOptions = HUNT_SORT_OPTIONS;
  protected readonly jumpLinks = JUMP_LINKS;
  protected readonly dataset = this.data.dataset;
  /** O leveling.json não carregou: a página mostra o erro em vez do skeleton. */
  protected readonly failed = this.data.failed;
  protected readonly saved = this.savedPokemon.saved;

  /** Configuração em edição; começa pela salva mais recente. */
  readonly setup = signal<PokemonSetup>(DEFAULT_SETUP);
  /** Id da configuração salva aberta; null = ainda não salva. */
  readonly currentId = signal<string | null>(null);
  readonly trainerLevel = signal(this.savedPokemon.trainerLevel());
  readonly skillId = signal('');
  readonly region = signal<RegionFilter>('');
  readonly sortId = signal<HuntSortId>('exp');
  readonly showAll = signal(false);

  readonly species = computed(() =>
    this.dataset()?.species.find((entry) => entry.name === this.setup().name),
  );

  readonly attacker = computed(() => {
    const dataset = this.dataset();
    const species = this.species();
    return dataset && species ? this.ranking.attacker(dataset, species, this.setup()) : null;
  });

  /** Habilidade escolhida, se o Pokémon ainda a tiver no nível atual. */
  readonly activeSkillId = computed(() => {
    const skill = this.skillId();
    return this.attacker()?.moves.some((move) => move.id === skill) ? skill : '';
  });

  readonly results = computed(() => {
    const dataset = this.dataset();
    const attacker = this.attacker();
    if (!dataset || !attacker) {
      return [];
    }
    const results = this.ranking.rank(dataset, attacker, {
      trainerLevel: this.trainerLevel(),
      skillId: this.activeSkillId(),
      region: this.region(),
    });
    return this.ranking.sort(results, this.sortId());
  });

  readonly visible = computed(() =>
    this.showAll() ? this.results() : this.results().slice(0, HUNTS_PAGE_SIZE),
  );
  readonly hiddenCount = computed(() => this.results().length - this.visible().length);

  readonly bestCaption = computed(
    () =>
      `${this.setup().name} Nv. ${this.setup().level.toLocaleString('pt-BR')} · ${HUNT_SORT_LABELS[this.sortId()]}`,
  );

  readonly statusText = computed(() => {
    const where = this.region() ? ` em ${this.region()}` : '';
    const count = this.results().length.toLocaleString('pt-BR');
    return `${count} hunts liberadas${where} para treinador Nv. ${this.trainerLevel().toLocaleString('pt-BR')}.`;
  });

  /** O formulário difere da configuração salva aberta, ou ainda não foi salvo. */
  readonly dirty = computed(() => {
    const saved = this.saved().find((item) => item.id === this.currentId());
    return !saved || !sameSetup(setupOf(saved), this.setup());
  });

  constructor() {
    // Esta página não pertence a nenhuma aba de tipo: volta ao ambiente padrão.
    delete inject(DOCUMENT).body.dataset['group'];
    const latest = this.saved()[0];
    if (latest) {
      this.openSaved(latest);
    }
  }

  /** Troca de espécie: abre a configuração salva mais recente dela, se houver. */
  pickPokemon(name: string): void {
    const saved = this.savedPokemon.latestFor(name);
    if (saved) {
      this.openSaved(saved);
      return;
    }
    this.setup.update((setup) => ({ ...setup, name }));
    this.currentId.set(null);
    this.resetView();
  }

  openSaved(item: SavedPokemon): void {
    this.setup.set(setupOf(item));
    this.currentId.set(item.id);
    this.resetView();
  }

  updateSetup(patch: Partial<PokemonSetup>): void {
    this.setup.update((setup) => ({ ...setup, ...patch }));
    this.showAll.set(false);
  }

  setTrainerLevel(level: number): void {
    this.trainerLevel.set(level);
    this.savedPokemon.saveTrainerLevel(level);
  }

  /** Grava por cima da configuração aberta; sem nenhuma aberta, cria uma nova. */
  save(): void {
    const id = this.currentId();
    this.currentId.set(
      id ? this.savedPokemon.save(id, this.setup()) : this.savedPokemon.saveAsNew(this.setup()),
    );
  }

  saveAsNew(): void {
    this.currentId.set(this.savedPokemon.saveAsNew(this.setup()));
  }

  remove(): void {
    const id = this.currentId();
    if (id) {
      this.savedPokemon.remove(id);
      this.currentId.set(null);
    }
  }

  private resetView(): void {
    this.skillId.set('');
    this.showAll.set(false);
  }
}
