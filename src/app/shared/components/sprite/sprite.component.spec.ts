import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SpriteComponent } from './sprite.component';
import { RankingDataService } from '../../../core/services/ranking-data.service';

describe('SpriteComponent', () => {
  it('posiciona o recorte pela coluna e linha do índice', async () => {
    await TestBed.configureTestingModule({
      declarations: [SpriteComponent],
      providers: [
        {
          provide: RankingDataService,
          useValue: { dataset: signal({ spriteIndex: { mewtwo: 53 } }) },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(SpriteComponent);
    fixture.componentRef.setInput('slug', 'mewtwo');
    fixture.componentRef.setInput('size', 52);

    fixture.detectChanges();
    const style = (fixture.nativeElement as HTMLElement).style;

    expect(style.getPropertyValue('--sprite-column')).toBe('1');
    expect(style.getPropertyValue('--sprite-row')).toBe('2');
    expect(style.getPropertyValue('--sprite-size')).toBe('52px');
  });
});
