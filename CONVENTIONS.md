# Convenções de código — HorizonHelper

Padrões de código do projeto (`HorizonHelper` em .NET 8 e frontend Angular 22). Valem para **qualquer** contribuidor ou ferramenta. **Seguir exatamente.**

> Regras de fluxo de trabalho do agente (Git, validação E2E) ficam no [`AGENTS.md`](AGENTS.md).

## Clean Code

Escrever sempre **clean code**:

- **Nomes claros e intencionais** — variáveis, métodos e classes revelam o propósito; sem abreviações obscuras.
- **Métodos pequenos e com responsabilidade única** — cada função faz uma coisa; extrair quando crescer.
- **Sem duplicação (DRY)** — reutilizar/extrair em vez de copiar.
- **Sem números/strings mágicos** — usar constantes/enums nomeados.
- **Baixo aninhamento** — guard clauses (ver regra abaixo), early return, sem pirâmides de indentação.
- **Sem código morto** — remover comentários obsoletos, `using` e variáveis não usados.
- **Comentários explicam o "porquê"**, não o "o quê" (o código já diz o quê).
- Seguir os idiomas e o estilo já existentes no arquivo/pasta em que se está mexendo.

## Nomenclatura — INEGOCIÁVEL

- **Nomes de funções, variáveis e propriedades sempre em inglês** — em qualquer linguagem, sem exceção.
  Vale para variáveis locais, parâmetros, campos, métodos, propriedades, classes, interfaces, enums e
  **nomes de método de teste** (`RefreshSettled_ignores_payments_before_anchor`). A descrição de um teste
  não é identificador: o texto de `it('...')` e de `describe('...')` segue em pt-BR, como a documentação.
  Identificador em português é motivo de rejeição na revisão mesmo que o código
  funcione, mesmo em variável de uma linha e mesmo em código "temporário". Só texto voltado ao usuário
  final (mensagens de validação, labels da UI) fica em pt-BR — e comentários/documentação, que por
  regra própria são em português.
  - ❌ `var totalGasto = ...;` / `const diaVencimento = ...;` / `void CalcularFatura()`
  - ✅ `var totalSpent = ...;` / `const dueDay = ...;` / `void CalculateBill()`
- **C# — propriedades e métodos em `PascalCase`** (ex.: `TotalAmount`, `DueDate`); variáveis locais e parâmetros em `camelCase` (ex.: `totalAmount`, `dueDate`).
- **TypeScript — propriedades, variáveis e métodos em `camelCase`** (ex.: `totalAmount`, `dueDate`).
- **Banco de dados — nomes de tabela e coluna sempre em inglês** (ex.: `purchase_type`, **nunca** `tipo_compra`; `due_at`, não `vence_em`). Valores/enum armazenados também em inglês, como os já usados no schema (`paid`/`unpaid`, `expense`/`income`, `fixed`/`installments`, `FIXED`/`SITUATIONAL`). Só o rótulo exibido ao usuário é traduzido no front.

## Documentação de código — em português

Membros públicos **DEVEM** ter documentação em **pt-BR**. O identificador continua em inglês (regra acima); o **texto da documentação** é em português. A doc descreve o contrato e o "porquê" — não repete o óbvio do nome.

Documentar classes, métodos e propriedades **públicas** com `<summary>`; usar `<param>`, `<returns>` e `<exception>` quando houver.

```csharp
/// <summary>
/// Resolve a data de vencimento de uma assinatura para um mês de referência.
/// Usa apenas (modo, dia, mês), sem depender da ocorrência anterior — evita overflow e drift.
/// </summary>
/// <param name="dueMode">Modo de vencimento: <c>FIXED_DAY</c> ou <c>LAST_DAY</c>.</param>
/// <param name="dueDay">Dia do mês quando <c>FIXED_DAY</c>; nulo em <c>LAST_DAY</c>.</param>
/// <returns>A data-calendário do vencimento no mês informado.</returns>
/// <exception cref="ValidationsErrorException">Quando o modo de vencimento é desconhecido.</exception>
public DateOnly Resolve(string dueMode, int? dueDay, int year, int month)
```

### TypeScript — comentário JSDoc/TSDoc (`/** */`)

Documentar funções, métodos e classes **públicas** de `services/` e `models/` com `/** */`; usar `@param` e `@returns` quando ajudarem.

```ts
/**
 * Projeta as ocorrências de um conjunto de invoices (templates) para um mês.
 * Recorrentes repetem a partir do due_at; parceladas aparecem por `enrollments` meses.
 *
 * @param invoices Templates de conta a projetar.
 * @param year Ano de referência.
 * @param month0 Mês de referência com base zero (0 = janeiro).
 * @returns As ocorrências do mês, ordenadas por dia de vencimento.
 */
export function projectMonth(invoices: InvoiceModel[], year: number, month0: number): Occurrence[];
```

**Diretrizes:**

- Documentar o **contrato** (o que recebe, o que devolve, o que lança) e o **porquê** — nunca parafrasear o nome do método.
- Comentários inline dentro do corpo continuam explicando só o "porquê", como no Clean Code.
- Não documentar o trivial (getters/setters óbvios, DTOs autoexplicativos); o esforço vai para regra de negócio, resolvedores, services e contratos públicos.

## Front-end (Angular 22)

Stack: Angular (NgModules) + Ionic + Capacitor + SCSS. Segue os padrões da pasta em que se está mexendo.

### Design — sempre minimalista

O app é **minimalista por padrão**. Menos é mais: se um elemento não ajuda o usuário a decidir ou agir, ele não entra.

- **Um único destaque** — o verde da marca (`--ion-color-primary`) é o único realce. Não introduzir novas cores de acento; usar as semânticas de finanças (`success` = receita/pago, `danger` = despesa/atrasado) só para o significado delas.
- **Tokens são a fonte de verdade** — cor, forma e espaçamento vêm de `src/theme/variables.scss`. **Nunca** hardcodar cor, raio ou espaçamento no componente; usar as variáveis CSS (`var(--...)`). Cor nova/ajuste = editar o token, não o componente.
- **Respiro (whitespace)** — priorizar espaço em branco e agrupamento; nada de telas densas ou "cheias".
- **Hierarquia clara** — uma ação primária por tela; ações secundárias discretas. Tipografia comunica hierarquia (peso/tamanho), não caixas coloridas.
- **Componentes nativos do Ionic** — usar `ion-*` (list, item, card, button, fab…) em vez de recriar do zero; herdam tema e acessibilidade.
- **Tema claro E escuro** — validar nos dois; contraste AA. Não quebrar o suporte a dark do Ionic.
- **Sem enfeite gratuito** — sombras, gradientes, bordas e animações só quando comunicam algo (profundidade, estado, feedback). Movimento sutil e com propósito.
- **Consistência** — mesmos paddings, raios e ícones em telas equivalentes; reaproveitar padrões existentes antes de criar novos.
- **Mobile-first e responsivo** — pensar no toque (alvos ≥ 44px), conteúdo largo com scroll próprio; nada estoura a viewport.

### Padrão técnico

- **Tipar tudo** — sem `any`; interfaces/models em `models/`.
- **Lógica em services** — componentes cuidam de apresentação; regra/HTTP ficam em `services/`. HTTP via `HttpClient` tipado, retornando `Observable`.
- **SCSS enxuto** — estilos escopados ao componente; sem `!important`; sem seletores profundos frágeis. Reutilizar utilitários/tokens.
- **Sem estado morto** — remover imports, variáveis e estilos não usados.

### Exemplo — componente minimalista

Item de pagamento: um `ion-item`, valor colorido só pela **semântica** (receita/despesa), **uma** ação primária, tudo em tokens. Nada de cor/raio/espaçamento hardcodado.

```ts
// payment-item.component.ts
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { InvoiceModel } from '../models/invoice/invoice-model';

/** Item de pagamento na lista: exibe a conta e emite a ação de pagar. */
@Component({
  selector: 'app-payment-item',
  templateUrl: './payment-item.component.html',
  styleUrls: ['./payment-item.component.scss'],
})
export class PaymentItemComponent {
  @Input({ required: true }) payment!: InvoiceModel;
  @Output() pay = new EventEmitter<InvoiceModel>();
}
```

```html
<!-- payment-item.component.html -->
<!-- Guard no template com @if — nada de else; o "pago" é outro estado, tratado à parte -->
<div class="payment">
  <div class="payment__info">
    <h2 class="payment__title">{{ payment.description }}</h2>
    <p class="payment__due">Vence {{ payment.dueDate | date: 'dd/MM' }}</p>
  </div>

  <span class="payment__value" [class.payment__value--income]="payment.isIncome">
    {{ payment.value | currency: 'BRL' }}
  </span>

  @if (!payment.paid) {
  <button type="button" class="payment__action" (click)="pay.emit(payment)">Pagar</button>
  }
</div>
```

## Design System

Para **artefatos visuais** (componentes, estilos, cores, tipografia, layout, ícones), consultar sempre [`DESIGN.md`](DESIGN.md).

---

## Estrutura de Código

### Módulos

| Módulo         | Caminho           | Descrição                              |
| -------------- | ----------------- | -------------------------------------- |
| `CoreModule`   | `src/app/core/`   | Serviços singletons (auth, API, theme) |
| `SharedModule` | `src/app/shared/` | Componentes reutilizáveis              |
| `ChatModule`   | `src/app/chat/`   | Interface de chat                      |
| `PainelModule` | `src/app/painel/` | Painel administrativo                  |
| `LogsModule`   | `src/app/logs/`   | Análise de logs                        |

### Nomenclatura

| Tipo               | Padrão           | Exemplo                     |
| ------------------ | ---------------- | --------------------------- |
| Component          | `kebab-case`     | `chat-shell.component.ts`   |
| Component class    | `PascalCase`     | `ChatShellComponent`        |
| Component selector | `app-` prefixado | `app-chat-shell`            |
| Service            | `snake-case`     | `chat-api.service.ts`       |
| Service class      | `PascalCase`     | `ChatApiService`            |
| Model/Interface    | `snake-case`     | `chat-message.model.ts`     |
| SCSS               | `kebab-case`     | `chat-shell.component.scss` |

---

## Serviços

```typescript
// chat-api.service.ts
@Injectable({ providedIn: 'root' })
export class ChatApiService {
  constructor(private http: HttpClient) {}

  sendMessage(payload: AskRequest): Observable<AskResponse> {
    return this.http.post<AskResponse>('/api/chat/message', payload);
  }
}
```

---

## Models/Interfaces

```typescript
// chat-message.model.ts
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
  createdAt: Date;
}
```

---

## Estilos

### Design Tokens

**Sempre usar tokens CSS**, nunca valores hardcoded:

```scss
// ✅ Correto
.container {
  padding: var(--space-md);
  color: var(--color-on-surface);
}

// ❌ Errado
.container {
  padding: 16px;
  color: #e6e6e6;
}
```

### Componentes

Cada componente tem seu `.component.scss` com estilos isolados via Angular's view encapsulation.

```scss
// chat-shell.component.scss
:host {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--color-background);
}

.sidebar {
  width: var(--sidebar-width);
  border-right: 1px solid var(--color-outline);
}
```

---

## RxJS

- Usar `Observable` + operadores (`switchMap`, `catchError`, `finalize`)
- Sempre fazer `unsubscribe` (ngOnDestroy ou `async` pipe)
- Tratamento de erros com `catchError`

```typescript
// ✅ Correto
sendMessage(message: string): Observable<AskResponse> {
  return this.chatApi.ask({ message }).pipe(
    catchError(err => {
      console.error(err);
      return throwError(() => err);
    })
  );
}

// ❌ Errado - sem tratamento de erro
sendMessage(message: string): Observable<AskResponse> {
  return this.chatApi.ask({ message });
}
```

---
