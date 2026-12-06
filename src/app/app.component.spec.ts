import { TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
      declarations: [AppComponent],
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
});
