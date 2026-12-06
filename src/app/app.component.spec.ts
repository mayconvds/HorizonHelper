import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { RankingDataService } from './core/services/ranking-data.service';
import { SharedModule } from './shared/shared.module';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([]), SharedModule],
      declarations: [AppComponent],
      providers: [{ provide: RankingDataService, useValue: { dataset: signal(undefined) } }],
    }).compileComponents();
  });

  it('cria a casca com a barra do topo e o router-outlet', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('router-outlet')).not.toBeNull();
    expect(element.querySelector('nav[aria-label="Seções"]')?.textContent).toContain('Onde upar');
  });

  it('mostra sempre as três seções', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const links = [...fixture.nativeElement.querySelectorAll('.site-nav a')].map((link) =>
      link.textContent.trim(),
    );

    expect(links).toEqual(['Ranking por tipo', 'Onde upar', 'Onde caçar']);
  });

  it('reserva o lugar do sprite enquanto o ranking.json não chega', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('span.site-nav__sprite')).toHaveLength(3);
    expect(element.querySelector('app-sprite')).toBeNull();
  });
});
