import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ClockService } from '../../../core/services/clock.service';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { SharedModule } from '../../shared.module';
import { ExpBonusStripComponent } from './exp-bonus-strip.component';

describe('ExpBonusStripComponent', () => {
  it('mostra os tipos do dia, a contagem e o link para a semana', async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        provideRouter([]),
        // 07/12/2026, segunda-feira, 22:12.
        { provide: ClockService, useValue: { now: signal(new Date(2026, 11, 7, 22, 12)) } },
        { provide: RankingDataService, useValue: { dataset: signal(undefined) } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ExpBonusStripComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(
      [...element.querySelectorAll('app-type-chip')].map((chip) => chip.textContent?.trim()),
    ).toEqual(['Fogo', 'Água', 'Normal']);
    expect(element.textContent).toContain('troca em 1 h 48 min');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/bonus-exp');
  });
});
