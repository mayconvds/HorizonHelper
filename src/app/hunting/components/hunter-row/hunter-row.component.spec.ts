import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import dataset from '../../../../../public/data/leveling.json';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { LevelingDataset } from '../../../leveling/models/leveling-dataset.model';
import { HuntingModule } from '../../hunting.module';
import { HunterRankingService } from '../../services/hunter-ranking.service';
import { HunterRowComponent } from './hunter-row.component';

const DATASET = dataset as LevelingDataset;

describe('HunterRowComponent', () => {
  it('mostra posição, Pokémon, golpe principal e efetividade, sem hits nem EXP', async () => {
    await TestBed.configureTestingModule({
      imports: [HuntingModule],
      providers: [{ provide: RankingDataService, useValue: { dataset: signal(undefined) } }],
    }).compileComponents();
    const breloom = DATASET.species.find((entry) => entry.name === 'Breloom')!;
    const [best] = TestBed.inject(HunterRankingService).rank(DATASET, breloom);
    const fixture = TestBed.createComponent(HunterRowComponent);
    fixture.componentRef.setInput('result', best);
    fixture.componentRef.setInput('position', 1);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent!.replace(/\s+/g, ' ');

    expect(text).toContain('1');
    expect(text).toContain('Rayquaza');
    expect(text).toContain('Nº 384');
    expect(text).toContain('Hurricane');
    expect(text).toContain('Super efetivo ×5,5');
    expect(text).not.toMatch(/hits?\b|abates|EXP/);
  });
});
