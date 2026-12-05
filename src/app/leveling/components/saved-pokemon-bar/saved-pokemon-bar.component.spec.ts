import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { LevelingModule } from '../../leveling.module';
import { DEFAULT_SETUP, SavedPokemon } from '../../models/pokemon-setup.model';
import { SavedPokemonBarComponent } from './saved-pokemon-bar.component';

const SAVED: SavedPokemon[] = [
  { ...DEFAULT_SETUP, id: 'a', level: 392, quality: 2.71, shiny: true },
  { ...DEFAULT_SETUP, id: 'b', name: 'Pikachu', level: 60 },
];

describe('SavedPokemonBarComponent', () => {
  const render = async (inputs: { currentId: string | null; dirty: boolean; canSave: boolean }) => {
    await TestBed.configureTestingModule({
      imports: [LevelingModule],
      providers: [{ provide: RankingDataService, useValue: { dataset: signal(undefined) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(SavedPokemonBarComponent);
    fixture.componentRef.setInput('saved', SAVED);
    fixture.componentRef.setInput('currentId', inputs.currentId);
    fixture.componentRef.setInput('dirty', inputs.dirty);
    fixture.componentRef.setInput('canSave', inputs.canSave);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const button = (name: string) =>
      [...element.querySelectorAll<HTMLButtonElement>('button.action')].find((item) =>
        item.textContent!.includes(name),
      )!;
    return { fixture, element, button };
  };

  it('mostra a configuração aberta e "Salvo"', async () => {
    const { element } = await render({ currentId: 'a', dirty: false, canSave: true });

    expect(element.querySelector('.bar__button')?.textContent).toContain('✦ Charizard');
    expect(element.querySelector('.bar__button')?.textContent).toContain('Nv. 392 · 2,7');
    expect(element.querySelector('[role="status"]')?.textContent).toBe('Salvo');
  });

  it('avisa alterações não salvas', async () => {
    const { element } = await render({ currentId: 'a', dirty: true, canSave: true });

    expect(element.querySelector('[role="status"]')?.textContent).toBe('Alterações não salvas');
  });

  it('sem configuração aberta, Remover fica desabilitado', async () => {
    const { element, button } = await render({ currentId: null, dirty: true, canSave: true });

    expect(element.querySelector('.bar__button')?.textContent).toContain('Configuração não salva');
    expect(button('Remover').disabled).toBe(true);
    expect(button('Salvar como novo').disabled).toBe(false);
  });

  it('sem Pokémon válido, não deixa salvar', async () => {
    const { button } = await render({ currentId: null, dirty: true, canSave: false });

    expect(button('Salvar como novo').disabled).toBe(true);
  });

  it('a lista mostra todos os salvos e emite o escolhido', async () => {
    const { fixture, element } = await render({ currentId: 'a', dirty: false, canSave: true });
    const opened: SavedPokemon[] = [];
    fixture.componentInstance.openSaved.subscribe((item) => opened.push(item));

    element.querySelector<HTMLButtonElement>('.bar__button')!.click();
    fixture.detectChanges();
    const options = element.querySelectorAll<HTMLElement>('[role="option"]');
    options[1].click();

    expect(options).toHaveLength(2);
    expect(opened.map((item) => item.id)).toEqual(['b']);
  });
});
