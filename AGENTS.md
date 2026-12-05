## Git

- Nunca faça commit automaticamente. Só execute `git commit` (ou `git push`) quando o usuário pedir explicitamente.
- Ao terminar uma alteração, deixe as mudanças no working tree e informe o usuário.

## Padrões do projeto

> Convenções de código (Clean Code, nomenclatura, documentação, design do front, if/else, exceptions) estão em CONVENTIONS.md — leia e siga antes de escrever ou alterar código.

## Diretrizes de comportamento para reduzir erros comuns de LLMs ao programar. Combine com instruções específicas do projeto conforme necessário.

**Trade-off:** Estas diretrizes priorizam a cautela em vez da velocidade. Para tarefas triviais, use o bom senso.

## 1. Pense Antes de Programar

**Não presuma. Não esconda dúvidas. Exponha os trade-offs.**

Antes de implementar:

- Declare suas premissas explicitamente. Se estiver em dúvida, pergunte.
- Se houver múltiplas interpretações, apresente-as - não escolha uma em silêncio.
- Se existir uma abordagem mais simples, diga. Discorde quando for justificado.
- Se algo não estiver claro, pare. Diga o que está confuso. Pergunte.

## 2. Simplicidade Primeiro

**O mínimo de código que resolve o problema. Nada especulativo.**

- Nenhuma funcionalidade além do que foi pedido.
- Nenhuma abstração para código de uso único.
- Nenhuma "flexibilidade" ou "configurabilidade" que não foi solicitada.
- Nenhum tratamento de erro para cenários impossíveis.
- Se você escreveu 200 linhas e poderiam ser 50, reescreva.

Pergunte a si mesmo: "Um engenheiro sênior diria que isso está complicado demais?" Se sim, simplifique.

## 3. Mudanças Cirúrgicas

**Mexa só no que for necessário. Limpe apenas a sua própria bagunça.**

Ao editar código existente:

- Não "melhore" código, comentários ou formatação adjacentes.
- Não refatore o que não está quebrado.
- Siga o estilo existente, mesmo que você fizesse diferente.
- Se notar código morto não relacionado, mencione - não o apague.

Quando suas mudanças criarem órfãos:

- Remova imports/variáveis/funções que as SUAS mudanças deixaram sem uso.
- Não remova código morto pré-existente, a menos que seja pedido.

O teste: cada linha alterada deve estar diretamente ligada ao pedido do usuário.

## 4. Execução Orientada a Objetivos

**Defina critérios de sucesso. Repita até verificar.**

Transforme tarefas em objetivos verificáveis:

- "Adicionar validação" → "Escrever testes para entradas inválidas e depois fazê-los passar"
- "Corrigir o bug" → "Escrever um teste que o reproduza e depois fazê-lo passar"
- "Refatorar X" → "Garantir que os testes passem antes e depois"

Para tarefas com várias etapas, declare um plano breve:

```
1. [Etapa] → verificar: [checagem]
2. [Etapa] → verificar: [checagem]
3. [Etapa] → verificar: [checagem]
```

Critérios de sucesso fortes permitem iterar de forma independente. Critérios fracos ("faça funcionar") exigem esclarecimentos constantes.
