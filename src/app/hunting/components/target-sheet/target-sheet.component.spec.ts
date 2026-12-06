import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import dataset from '../../../../../public/data/leveling.json';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { LevelingDataset } from '../../../leveling/models/leveling-dataset.model';
import { HuntRankingService } from '../../../leveling/services/hunt-ranking.service';
import { HuntingModule } from '../../hunting.module';
import { HunterRankingService } from '../../services/hunter-ranking.service';
import { TargetSheetComponent } from './target-sheet.component';

const DATASET = dataset as LevelingDataset;

describe('TargetSheetComponent', () => {
  const render = async (name: string) => {
    await TestBed.configureTestingModule({
      imports: [HuntingModule],
      providers: [{ provide: RankingDataService, useValue: { dataset: signal(undefined) } }],
    }).compileComponents();
    const target = DATASET.species.find((entry) => entry.name === name)!;
    const fixture = TestBed.createComponent(TargetSheetComponent);
    fixture.componentRef.setInput('species', target);
    fixture.componentRef.setInput(
      'hunts',
      TestBed.inject(HunterRankingService).huntsOf(DATASET, target),
    );
    fixture.componentRef.setInput('wildHp', TestBed.inject(HuntRankingService).wild(target).hp);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent!.replace(/\s+/g, ' ');
  };

  it('mostra mapa, região, treinador, vida e EXP com VIP', async () => {
    const text = await render('Breloom');

    expect(text).toContain('Breloom');
    expect(text).toContain('Nº 286');
    expect(text).toContain('Floresta dos Breloom');
    expect(text).toContain('Mapa · Hoenn');
    expect(text).toContain('Nv. 500');
    expect(text).toContain('Treinador para liberar');
    expect(text).toContain('27.600');
    expect(text).toContain('7.315');
    expect(text).toContain('VIP: 10.973');
  });

  it('lista as outras hunts quando aparece em mais de uma', async () => {
    const text = await render('Burmy');

    expect(text).toContain('Bosque dos Burmy');
    expect(text).toContain('Também aparece em Colmeia dos Burmy (Sinnoh, treinador Nv. 600).');
  });

  it('avisa quando o Pokémon não aparece em nenhuma hunt', async () => {
    const text = await render('Ditto');

    expect(text).toContain('Ditto não aparece em nenhuma hunt.');
    expect(text).not.toContain('Treinador para liberar');
  });
});
