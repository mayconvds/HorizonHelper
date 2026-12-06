import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import dataset from '../../../../../public/data/leveling.json';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { LevelingModule } from '../../leveling.module';
import { LevelingDataset } from '../../models/leveling-dataset.model';
import { HuntRankingService } from '../../services/hunt-ranking.service';
import { HuntRowComponent } from './hunt-row.component';

const DATASET = dataset as LevelingDataset;

describe('HuntRowComponent', () => {
  const snorunt = () => {
    const ranking = TestBed.inject(HuntRankingService);
    const charizard = DATASET.species.find((entry) => entry.name === 'Charizard')!;
    const attacker = ranking.attacker(DATASET, charizard, {
      name: 'Charizard',
      level: 392,
      quality: 2.71,
      shiny: true,
      iv: { hp: 23, atk: 32, def: 24, spa: 27, spd: 27, spe: 28 },
    });
    return ranking
      .rank(DATASET, attacker, { trainerLevel: 434, skillId: '', region: '' })
      .find((result) => result.hunt.name === 'Geleira dos Snorunt')!;
  };

  const render = async (position: number) => {
    await TestBed.configureTestingModule({
      imports: [LevelingModule],
      providers: [{ provide: RankingDataService, useValue: { dataset: signal(undefined) } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(HuntRowComponent);
    fixture.componentRef.setInput('result', snorunt());
    fixture.componentRef.setInput('position', position);
    fixture.componentRef.setInput('skillId', 'scratch');
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('mostra vida, hits, abates, EXP com e sem VIP e gold/h', async () => {
    const element = await render(3);

    expect(element.textContent).toContain('Geleira dos Snorunt');
    expect(element.textContent).toContain('14.760 de vida');
    expect(element.querySelector('.row__hits')?.textContent).toContain('1');
    expect(element.textContent).toContain('1.029');
    expect(element.textContent).toContain('VIP: 7.701');
    expect(element.textContent).toContain('VIP: 7.921.029');
    const result = snorunt();
    expect(element.querySelector('.row__gold')?.textContent).toContain(
      `$${result.goldPerHour.toLocaleString('pt-BR')}`,
    );
    expect(element.querySelector('.row__gold')?.textContent).toContain('$/h');
  });

  it('mostra 4 habilidades e guarda as outras em "+10 habilidades"', async () => {
    const element = await render(3);

    expect(
      element.querySelectorAll(':scope > .row__life > .row__skills > .row__skill'),
    ).toHaveLength(4);
    expect(element.querySelector('.row__more summary')?.textContent).toContain('+10 habilidades');
  });

  it('destaca a habilidade escolhida e a primeira posição', async () => {
    const element = await render(1);

    expect(element.querySelector('.row__skill--chosen')?.textContent).toContain('Scratch');
    expect(element.classList).toContain('row--first');
  });
});
