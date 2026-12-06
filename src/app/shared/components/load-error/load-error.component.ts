import { DOCUMENT } from '@angular/common';
import { Component, inject, input } from '@angular/core';

/**
 * Aviso de que os dados do jogo não carregaram, com o botão para tentar de novo. Tentar de novo
 * recarrega a página: os JSON são estáticos e a nova requisição já resolve.
 */
@Component({
  selector: 'app-load-error',
  standalone: false,
  templateUrl: './load-error.component.html',
  styleUrl: './load-error.component.scss',
})
export class LoadErrorComponent {
  private readonly document = inject(DOCUMENT);

  /** O que não carregou, já com o artigo: "o ranking", "os dados do jogo". */
  readonly subject = input.required<string>();

  retry(): void {
    this.document.location.reload();
  }
}
