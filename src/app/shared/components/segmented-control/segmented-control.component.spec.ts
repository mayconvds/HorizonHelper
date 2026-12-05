import { TestBed } from '@angular/core/testing';
import { SegmentedControlComponent } from './segmented-control.component';

describe('SegmentedControlComponent', () => {
  async function render(value: string) {
    await TestBed.configureTestingModule({
      declarations: [SegmentedControlComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SegmentedControlComponent<string>);
    fixture.componentRef.setInput('label', 'Ordem da lista');
    fixture.componentRef.setInput('options', [
      { value: 'desc', label: 'Do mais forte ao mais fraco' },
      { value: 'asc', label: 'Do mais fraco ao mais forte' },
    ]);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
    return fixture;
  }

  it('marca só a opção selecionada com aria-pressed', async () => {
    const fixture = await render('desc');
    const pressed = [...fixture.nativeElement.querySelectorAll('button')].map(
      (button: HTMLElement) => button.getAttribute('aria-pressed'),
    );

    expect(pressed).toEqual(['true', 'false']);
  });

  it('emite o valor do botão clicado', async () => {
    const fixture = await render('desc');
    const emitted: string[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => emitted.push(value));

    fixture.nativeElement.querySelector('[data-value="asc"]').click();

    expect(emitted).toEqual(['asc']);
  });
});
