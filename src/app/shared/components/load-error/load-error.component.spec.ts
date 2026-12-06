import { TestBed } from '@angular/core/testing';
import { LoadErrorComponent } from './load-error.component';

describe('LoadErrorComponent', () => {
  it('diz o que não carregou e oferece tentar de novo', async () => {
    await TestBed.configureTestingModule({
      declarations: [LoadErrorComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(LoadErrorComponent);
    fixture.componentRef.setInput('subject', 'o ranking');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('[role="alert"] h2')?.textContent).toBe(
      'Não deu para carregar o ranking',
    );
    expect(element.querySelector('button')?.textContent).toContain('Tentar de novo');
  });
});
