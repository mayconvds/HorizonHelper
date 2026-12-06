import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import dataset from '../../../../../public/data/leveling.json';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { LevelingDataset } from '../../models/leveling-dataset.model';
import { PokemonPickerModule } from '../../pokemon-picker.module';
import { PokemonPickerComponent } from './pokemon-picker.component';

const DATASET = dataset as LevelingDataset;

describe('PokemonPickerComponent', () => {
  const render = async () => {
    await TestBed.configureTestingModule({
      imports: [PokemonPickerModule],
      providers: [{ provide: RankingDataService, useValue: { dataset: signal(undefined) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(PokemonPickerComponent);
    fixture.componentRef.setInput('species', DATASET.species);
    fixture.componentRef.setInput('value', 'Charizard');
    fixture.detectChanges();
    const picked: string[] = [];
    fixture.componentInstance.picked.subscribe((name) => picked.push(name));
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    const type = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const options = () =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll('[role="option"]')].map(
        (option) => option.textContent!.replace(/\s+/g, ' ').trim(),
      );
    return { fixture, input, type, options, picked };
  };

  it('sugere primeiro quem começa com o texto, com número e tipos', async () => {
    const { type, options } = await render();

    type('char');

    expect(options()).toEqual([
      'Charmander Nº 004 · Fogo',
      'Charmeleon Nº 005 · Fogo',
      'Charizard Nº 006 · Fogo / Voador',
      'Chimchar Nº 390 · Fogo',
    ]);
  });

  it('escolhe pelo teclado e emite o nome', async () => {
    const { input, type, options, picked, fixture } = await render();
    type('pika');
    expect(options()[0]).toContain('Pikachu');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(picked).toEqual(['Pikachu']);
    expect(options()).toEqual([]);
  });

  it('emite sozinho quando o nome digitado é exato', async () => {
    const { type, picked } = await render();

    type('bulbasaur');

    expect(picked).toEqual(['Bulbasaur']);
  });

  it('o botão "Ver todos os Pokémon" avisa a página', async () => {
    const { fixture } = await render();
    let browsed = false;
    fixture.componentInstance.browseAll.subscribe(() => (browsed = true));

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.picker__browse')!
      .click();

    expect(browsed).toBe(true);
  });
});
