import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClockService } from '../../../core/services/clock.service';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { ExpBonusModule } from '../../exp-bonus.module';
import { ExpBonusPageComponent } from './exp-bonus-page.component';

describe('ExpBonusPageComponent', () => {
  const render = async () => {
    await TestBed.configureTestingModule({
      imports: [ExpBonusModule],
      providers: [
        provideRouter([]),
        // 07/12/2026, segunda-feira, 22:12.
        { provide: ClockService, useValue: { now: signal(new Date(2026, 11, 7, 22, 12)) } },
        { provide: RankingDataService, useValue: { dataset: signal(undefined) } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ExpBonusPageComponent);
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  };

  it('mostra hoje, a contagem, amanhã e a semana com hoje marcado', async () => {
    const { element } = await render();

    expect(element.querySelector('#today-title')?.textContent).toBe('Segunda-feira');
    expect(element.querySelector('.today__left')?.textContent).toContain('1 h 48 min');
    expect(element.querySelector('.today__next')?.textContent).toContain('terça-feira');
    expect(element.querySelectorAll('.week__day')).toHaveLength(7);
    expect(element.querySelector('.week__day--today .week__name')?.textContent).toBe('Segunda');
  });

  it('a busca por tipo diz o dia e marca a linha da semana', async () => {
    const { fixture, element } = await render();

    const fairy = [...element.querySelectorAll<HTMLButtonElement>('.finder__type')].find(
      (button) => button.textContent?.trim() === 'Fada',
    )!;
    fairy.click();
    fixture.detectChanges();

    expect(element.querySelector('.answer')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Fada: domingo, junto com Sombrio e Aço.',
    );
    expect(element.querySelector('.week__day--found .week__name')?.textContent).toBe('Domingo');
    expect(fairy.getAttribute('aria-pressed')).toBe('true');
  });
});
