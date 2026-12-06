# Design System — HorizonHelper

Fonte de verdade visual do HorizonHelper, o site de rankings do Poke Horizon Idle. Vale para todo componente, estilo, cor, tipografia, layout e ícone. Os valores abaixo foram tirados do site que já está publicado, para que a versão em Angular fique igual a ele.

> Regras de código ficam em [`CONVENTIONS.md`](CONVENTIONS.md); regras de fluxo de trabalho do agente, em [`AGENTS.md`](AGENTS.md).

## Voz e ideia

- **Voz:** tabela de campeonato da editoria de esportes. Direta, com números, sem exagero.
- **Ideia central:** cada Pokémon é uma barra feita dos próprios golpes, empilhados por poder e coloridos pelo tipo do golpe. Olhar a barra já diz de onde vem a força dele.
- **Texto:** pt-BR, frases curtas, números com vírgula decimal (`165,7`), milhar com ponto (`1.035`), níveis como `Nv. 50`, posições como `1º`.

## Princípios

1. **Os dados são o enfeite.** A cor que chama atenção vem dos tipos dos golpes nas barras. O resto da interface fica neutro.
2. **Um único destaque:** rosa `--color-accent` marca o 1º lugar e o foco do teclado. Nenhuma outra cor de destaque.
3. **Cada aba tem um ambiente.** A aba de tipo troca o fundo e a cor de apoio (`--color-theme`) para a família de cor daquele tipo. Esse tom fica ao fundo e não compete com o destaque.
4. **Hierarquia pela tipografia:** nomes e números em Exo 2 800; texto em Inter. Não use caixas coloridas para criar hierarquia.
5. **Respiro.** Cartões com 18px de padding, 12–16px entre blocos, nada encostado.
6. **Mobile-first.** Alvos de toque ≥ 44px; abaixo de 600px o gráfico vira duas linhas por Pokémon.
7. **Claro e escuro.** Todo token tem os dois valores via `light-dark()`; o tema segue o sistema operacional.

## Tokens

Todos ficam em `src/theme/variables.scss`. Componentes **nunca** usam valores literais de cor, raio, espaçamento ou fonte; usam `var(--…)`.

### Cor — base (aba Gelo e padrão)

| Token                  | Claro     | Escuro    | Uso                                                          |
| ---------------------- | --------- | --------- | ------------------------------------------------------------ |
| `--color-background`   | `#e9f6fb` | `#071820` | fundo da página, fundo de blocos dentro de cartões           |
| `--color-ink`          | `#0a2633` | `#e2f3f9` | texto principal, botão selecionado                           |
| `--color-muted`        | `#4a6873` | `#93b3bf` | texto secundário, legendas, posições                         |
| `--color-panel`        | `#ffffff` | `#0d2430` | cartões, painel do gráfico, tooltip                          |
| `--color-line`         | `#c9e2ec` | `#1d3b49` | bordas e divisórias                                          |
| `--color-theme`        | `#5cc3d6` | `#7fd8e6` | cor de apoio da aba: estágio atual da evolução, hover, setas |
| `--color-track`        | `#d7ecf3` | `#122e3b` | trilho vazio das barras, fundo do sprite grande              |
| `--color-accent`       | `#ff2e7e` | `#ff2e7e` | campeão (borda, posição, nome) e anel de foco                |
| `--color-on-type`      | `#10222a` | `#10222a` | texto sobre chip de tipo claro                               |
| `--color-on-type-dark` | `#ffffff` | `#ffffff` | texto sobre chip de tipo escuro                              |

### Cor — ambiente por aba

O `<body>` recebe `data-group="<id da aba>"` e o bloco correspondente redefine os 6 tokens de ambiente. Formato: claro / escuro.

| Aba (`data-group`) | `--color-background`  | `--color-ink`         | `--color-muted`       | `--color-panel`       | `--color-line`        | `--color-theme`       | `--color-track`       |
| ------------------ | --------------------- | --------------------- | --------------------- | --------------------- | --------------------- | --------------------- | --------------------- |
| `gelo`             | `#e9f6fb` / `#071820` | `#0a2633` / `#e2f3f9` | `#4a6873` / `#93b3bf` | `#ffffff` / `#0d2430` | `#c9e2ec` / `#1d3b49` | `#5cc3d6` / `#7fd8e6` | `#d7ecf3` / `#122e3b` |
| `fogo`             | `#fdf0e7` / `#1a0c07` | `#2e1108` / `#fbe9df` | `#7a4a36` / `#c79d88` | `#ffffff` / `#2a140b` | `#f1d3c1` / `#4a2617` | `#ee7a3a` / `#f39a5c` | `#f8e0d1` / `#3a1c10` |
| `agua`             | `#e9f0fe` / `#060f26` | `#0b1a3d` / `#e3ebff` | `#475a86` / `#9fb0d8` | `#ffffff` / `#0d1a38` | `#cfdcf8` / `#1e2f59` | `#3f7fe8` / `#6f9ff5` | `#dbe5fb` / `#14244a` |
| `planta`           | `#edf6e6` / `#08170b` | `#11290f` / `#e4f4de` | `#4d6a45` / `#a2c098` | `#ffffff` / `#0f2412` | `#d3e8c8` / `#21401f` | `#4f9e3a` / `#7cc965` | `#ddeed3` / `#16301a` |
| `eletrico`         | `#fbf6dc` / `#16130a` | `#2a2205` / `#f7f0d4` | `#6e6127` / `#c7b98a` | `#ffffff` / `#241f0f` | `#efe2a8` / `#433a19` | `#d1a300` / `#f0c93a` | `#f4ebc0` / `#2f2913` |
| `psiquico`         | `#f5eefc` / `#120a1c` | `#24113a` / `#efe5fb` | `#65508a` / `#b6a2d4` | `#ffffff` / `#1d1230` | `#e2d3f4` / `#38265a` | `#9a4fd6` / `#bb85ee` | `#ebdff8` / `#271a40` |
| `dragao`           | `#eceefb` / `#0a0b20` | `#141a45` / `#e5e8fc` | `#525a8c` / `#a5abd8` | `#ffffff` / `#13163a` | `#d4d8f4` / `#272c5e` | `#5848e0` / `#8a7ff0` | `#dfe2f8` / `#1b1f48` |
| `fantasma`         | `#efedf3` / `#0e0c14` | `#1f1a2c` / `#ebe7f3` | `#5d5670` / `#aaa2bd` | `#ffffff` / `#18141f` | `#dcd7e5` / `#2f2840` | `#735797` / `#a08bc4` | `#e4e0eb` / `#211b2d` |
| `sombrio`          | `#f1ede9` / `#110d0a` | `#241b14` / `#efe8e2` | `#66574b` / `#b3a597` | `#ffffff` / `#1c1612` | `#e0d6cd` / `#3a2f27` | `#705746` / `#a88d78` | `#e8e0d8` / `#261e19` |
| `lutador`          | `#fbeceb` / `#1a0a09` | `#2f0f0d` / `#f9e6e4` | `#7a4440` / `#c99a96` | `#ffffff` / `#271210` | `#f0d1ce` / `#4a201d` | `#c22e28` / `#e3625c` | `#f6dedc` / `#341714` |
| `pedra`            | `#f2eee5` / `#13110c` | `#29241a` / `#f0ebdf` | `#6b624f` / `#b5ab95` | `#ffffff` / `#1e1b14` | `#e1d9c8` / `#3a3425` | `#9a8732` / `#c4b05a` | `#e9e2d3` / `#29251b` |
| `terra`            | `#f8eddc` / `#171009` | `#2d1f0e` / `#f6eadb` | `#755d3e` / `#c2a785` | `#ffffff` / `#231a10` | `#ecd9bc` / `#44331d` | `#b5782f` / `#d9a05a` | `#f2e2c8` / `#2f2314` |
| `voador`           | `#eef0fb` / `#0c0d1c` | `#1a1d3c` / `#e7e9fa` | `#575c8a` / `#a8acd6` | `#ffffff` / `#15172e` | `#d8dbf3` / `#2a2d52` | `#8a70e0` / `#a996f0` | `#e2e5f8` / `#1d2040` |
| `inseto`           | `#f2f5e3` / `#10120a` | `#222a0c` / `#eef2dc` | `#5e6a36` / `#adb98a` | `#ffffff` / `#1a1e10` | `#dfe6c2` / `#343b1d` | `#8a9a14` / `#b3c43c` | `#e8eecf` / `#252b15` |
| `veneno`           | `#f7ecf5` / `#160a14` | `#2e0f2a` / `#f5e4f2` | `#6e4a69` / `#bf9bb9` | `#ffffff` / `#211020` | `#ead3e6` / `#3f2139` | `#a3449c` / `#d27ccb` | `#f0dfed` / `#2d1629` |
| `aco`              | `#eef0f1` / `#0d1012` | `#1c2328` / `#e6ebee` | `#56626a` / `#a3aeb5` | `#ffffff` / `#171c20` | `#d8dde0` / `#2e363c` | `#5f7c8c` / `#9cb6c4` | `#e3e7ea` / `#21282d` |
| `normal`           | `#f4f2ee` / `#121110` | `#26231e` / `#efece6` | `#68625a` / `#b3ada4` | `#ffffff` / `#1c1a18` | `#e2ded6` / `#36332f` | `#8c8270` / `#c2b8a5` | `#ebe8e1` / `#282623` |
| `fada`             | `#fcf0f4` / `#1a0c11` | `#3a1524` / `#f8e6ed` | `#7a5062` / `#c9a3b3` | `#ffffff` / `#25121a` | `#f2d8e2` / `#44222f` | `#c75a86` / `#ec93b6` | `#f7e3eb` / `#321821` |
| `geral`, `melhor`  | `#f6f3ea` / `#13110b` | `#29230f` / `#f1ecdc` | `#6b6347` / `#b8ae8d` | `#ffffff` / `#1d1a11` | `#e6dfc8` / `#3a3422` | `#b08a1e` / `#dcb54a` | `#eee8d6` / `#2a2518` |

### Cor — tipos de Pokémon e de golpe

Usadas **só** em dados: blocos das barras, chips de tipo, bolinhas da tabela de golpes e da legenda. Nome do token: `--type-<id da aba>`.

| Token             | Valor                                                                  | Texto do chip                        |
| ----------------- | ---------------------------------------------------------------------- | ------------------------------------ |
| `--type-gelo`     | `#96d9d6`                                                              | escuro                               |
| `--type-fogo`     | `#ee8130`                                                              | escuro                               |
| `--type-agua`     | `#6390f0`                                                              | claro                                |
| `--type-planta`   | `#7ac74c`                                                              | escuro                               |
| `--type-eletrico` | `#f7d02c`                                                              | escuro                               |
| `--type-psiquico` | `#f95587`                                                              | escuro                               |
| `--type-dragao`   | `#6f35fc`                                                              | claro                                |
| `--type-fantasma` | `#735797`                                                              | claro                                |
| `--type-sombrio`  | `#705746`                                                              | claro                                |
| `--type-lutador`  | `#c22e28`                                                              | claro                                |
| `--type-pedra`    | `#b6a136`                                                              | escuro                               |
| `--type-terra`    | `#e2bf65`                                                              | escuro                               |
| `--type-voador`   | `#a98ff3`                                                              | escuro                               |
| `--type-inseto`   | `#a6b91a`                                                              | escuro                               |
| `--type-veneno`   | `#a33ea1`                                                              | claro                                |
| `--type-aco`      | `#b7b7ce`                                                              | escuro                               |
| `--type-normal`   | `#a8a77a`                                                              | escuro                               |
| `--type-fada`     | `#d685ad`                                                              | escuro                               |
| `--type-melhor`   | `#c9a227`                                                              | — (bolinha da aba "Melhor por tipo") |
| `--type-geral`    | `conic-gradient(#ee8130, #f7d02c, #7ac74c, #6390f0, #a33ea1, #ee8130)` | — (bolinha da aba "Geral")           |

"Texto claro" usa `--color-on-type-dark` (branco); "texto escuro" usa `--color-on-type`.

### Tipografia

| Token            | Valor                                                |
| ---------------- | ---------------------------------------------------- |
| `--font-display` | `"Exo 2", Inter, sans-serif` (pesos 600 e 800)       |
| `--font-text`    | `Inter, system-ui, sans-serif` (pesos 400, 500, 600) |

| Papel                  | Fonte   | Tamanho / peso                                                                        |
| ---------------------- | ------- | ------------------------------------------------------------------------------------- |
| Título da aba (`h1`)   | display | `clamp(32px, 4.6vw, 50px)` / 800, `line-height 1.05`, máx. 20ch, `text-wrap: balance` |
| Título de seção (`h2`) | display | 28px / 800 (22px no topo do gráfico)                                                  |
| Nome no cartão (`h3`)  | display | 26px / 800 (22px no celular)                                                          |
| Número de destaque     | display | 30px / 800                                                                            |
| Posição no cartão      | display | 30px / 800                                                                            |
| Valor no gráfico       | display | 16px / 800, `tabular-nums`                                                            |
| Texto corrido          | text    | 16px / 400, `line-height 1.55`                                                        |
| Botões e rótulos       | text    | 14px / 600 (abas: 16px)                                                               |
| Legendas e notas       | text    | 12–13px / 500                                                                         |

Todo título usa `letter-spacing: -0.02em`. Números em tabelas e estatísticas usam `font-variant-numeric: tabular-nums`.

### Espaçamento, raio e sombra

| Token            | Valor                    |     | Token              | Valor                                                  |
| ---------------- | ------------------------ | --- | ------------------ | ------------------------------------------------------ |
| `--space-2xs`    | 2px                      |     | `--radius-xs`      | 4px (trilho da barra)                                  |
| `--space-xs`     | 4px                      |     | `--radius-sm`      | 10px (chips, blocos internos, tooltip)                 |
| `--space-sm`     | 8px                      |     | `--radius-md`      | 12px (números de destaque, estágio da evolução)        |
| `--space-md`     | 12px                     |     | `--radius-lg`      | 14px (cartões, painel do gráfico)                      |
| `--space-lg`     | 16px                     |     | `--radius-pill`    | 22px (botões, busca)                                   |
| `--space-xl`     | 18px                     |     | `--shadow-tooltip` | `0 8px 24px rgba(0, 0, 0, 0.18)`                       |
| `--space-2xl`    | 24px                     |     | `--focus-ring`     | `3px solid var(--color-accent)`, `outline-offset: 2px` |
| `--page-gutter`  | `max(5vw, 16px)`         |     | `--page-max`       | 1240px                                                 |
| `--band-padding` | `clamp(28px, 4vw, 56px)` |     | `--touch-target`   | 44px                                                   |

A única sombra do site é a do tooltip, porque ele flutua sobre o conteúdo.

## Layout

- Página em **faixas** (`band`): padding vertical `--band-padding`, lateral `--page-gutter`, conteúdo centralizado em `--page-max`.
- Ordem: abas → ordem → busca → título e subtítulo → 4 números de destaque → painel do gráfico → cartões → "Como foi calculado".
- Números de destaque: grade `repeat(auto-fit, minmax(12em, 1fr))`.
- Cartões: grade `repeat(auto-fill, minmax(min(100%, 520px), 1fr))`, gap 16px.
- **Breakpoint único:** 600px. Abaixo dele, a linha do gráfico vira duas linhas (posição, sprite, nome e valor em cima; barra embaixo), o sprite do cartão cai para 72px e as estatísticas passam para 2 colunas.

## Componentes

### Botões segmentados (abas, ordem, medida)

- Pílula: `min-height: var(--touch-target)`, padding `0 14px` (abas `0 18px`), borda `1px var(--color-line)`, fundo transparente.
- Selecionado: fundo `--color-ink`, texto `--color-background`, `aria-pressed="true"`.
- Hover: borda `--color-theme`. Foco: `--focus-ring`.
- Aba: ícone do tipo 20px (pixelado) ou bolinha 10px, nome e contagem em `<small>` com opacidade 0,75.

### Busca

- `input type="search"` em pílula, largura `min(340px, 100%)`, fundo `--color-panel`.
- Contagem ao lado ("3 de 18 nesta aba") em `aria-live="polite"`.
- Sem resultado: mensagem em `--color-muted` com links para as abas onde o nome aparece.

### Número de destaque

- Cartão `--color-panel`, borda `--color-line`, raio `--radius-md`, sprite 52px, número em display 30px e legenda em 13px muted.

### Gráfico

- Linha: grade `2.6em 40px 9em 1fr 3.4em` → posição, sprite, nome, barra, valor.
- Barra: trilho `--color-track`, altura 22px (14px no cartão e no celular), raio `--radius-xs`.
- Blocos da barra: um por golpe (ou por parcela de dano), na cor `--type-*` do golpe, separados por 1px `--color-panel`. Largura animada em 0,5s; sem animação com `prefers-reduced-motion`.
- 1º lugar: posição, nome e valor em `--color-accent`.
- Na aba "Melhor por tipo", o nome leva o ícone 18px do tipo que o Pokémon representa.

### Cartão do Pokémon

- `--color-panel`, borda `--color-line`, raio `--radius-lg`, padding 18px, gap 12px. Campeão da medida: borda 2px `--color-accent`.
- Cabeçalho: sprite 96px sobre `--color-track` com raio `--radius-md`; nome, chips de tipo e raridade; posição "Nº lugar" à direita.
- Linha evolutiva: caixas de estágio de 88px (sprite 52px + nome), estágio atual com borda 2px `--color-theme`; entre elas, seta `→` em `--color-theme`, `Nv. N` e pedras com ícone 16px e quantidade.
- Estatísticas: 4 blocos (2 no celular) com fundo `--color-background`, número em display 20px.
- Blocos de texto "Nota de combate" e "Só golpes do tipo": fundo `--color-background`, raio `--radius-sm`, 14px.
- Tabela de golpes dentro de `<details>`: cabeçalho 12px muted, golpes descartados (fora dos 16) com opacidade 0,45.

### Chip de tipo

- Raio `--radius-sm`, 12px/600, padding `2px 9px`, fundo `--type-*`, texto conforme a tabela de tipos. Chip de raridade: transparente com borda `--color-line`.

### Tooltip

- Fixo, `--color-panel`, borda `--color-line`, raio `--radius-sm`, `--shadow-tooltip`, 170–260px de largura, 13px.
- Golpe: ícone do tipo + nome; lista Tipo, Nível, Poder, Recarga.
- Pokémon: nome; chips com ícone de todos os tipos; Nível do selvagem; "Evolui de X no Nv. N" e pedras, ou "Forma inicial".
- Abre com mouse, toque ou foco do teclado; fecha ao sair, ao perder o foco e ao rolar a página. `role="tooltip"`.

## Imagens

- **Sprites:** uma folha única `sprites/sheet.png` (26 colunas, células de 96px), recortada via `background-position`. Sempre `image-rendering: pixelated`.
- **Ícones de tipo e de pedra:** PNG em `icons/types/` e `icons/stones/`, sempre pixelados, com `alt` vazio quando o texto ao lado já diz o nome.
- Nada de imagem decorativa, gradiente de fundo ou ilustração.

## Movimento

- Só quatro: largura das barras (0,5s ease), troca de fundo entre abas (0,3s), hover dos blocos (`brightness(1.15)` + contorno) e o slide do Roteiro de upar (altura em 0,2s ease, via Web Animations). Tudo desligado com `prefers-reduced-motion: reduce`.

## Acessibilidade

- Contraste AA nos dois temas. O texto sobre chip segue a tabela de tipos.
- Grupos de botões com `role="group"` e `aria-label`; estado em `aria-pressed`.
- Sprite do cartão: `role="img"` com `aria-label="Sprite de <nome>"`; estágios da evolução com `tabindex="0"`.
- Foco visível em tudo que é interativo (`--focus-ring`).
- Alvos de toque de 44px no mínimo.

## Onde upar

Página `/onde-upar`. Usa o ambiente padrão (sem `data-group` no `body`), porque não pertence a nenhuma aba de tipo.

**Estrutura, de cima para baixo**

1. Navegação "Seções" (pílulas; a página atual fica preenchida).
2. Título e lede.
3. Barra de recentes.
4. Formulário em painel.
5. "Roteiro de upar" (fechado ao abrir a página).
6. "Seu Pokémon".
7. "Ranking de hunts": o destaque do melhor lugar, depois "Ordenar por", depois a lista.
8. "Como o cálculo funciona".

**Tokens próprios** (em `variables.scss`)

| Token              | Uso                                                                 |
| ------------------ | ------------------------------------------------------------------- |
| `--color-positive` | VIP, "Salvo", super efetivo, fatias da barra de vida                |
| `--color-caution`  | "Alterações não salvas", pouco efetivo, última fatia da barra, gold |
| `--color-save`     | Salvar                                                              |
| `--color-info-*`   | Salvar como novo                                                    |
| `--color-danger-*` | Remover, quase imune                                                |
| `--color-stat-*`   | Barras de IV, como na tela do jogo                                  |
| `--shadow-popover` | Listas suspensas                                                    |

**Componentes**

- **Botões de ação (`.action`):** cada ação tem uma cor e um ícone SVG de traço.
  - Salvar: verde preenchido, ícone de disquete. É a ação principal.
  - Salvar como novo: azul, ícone de cópia com "+".
  - Remover: só o contorno vermelho, ícone de lixeira.
  - Ação discreta (`.action--quiet`): sem cor; ganha a borda rosa no hover.
- **Combobox com foto:** lista suspensa (`.popover-list`) com sprite de 36 px, nome, nível e qualidade. Funciona pelo teclado: setas, Home, End, Enter e Esc.
- **Campo do Pokémon:** mostra a foto à esquerda do texto, autocompleta até 8 nomes (primeiro os que começam com o texto) e tem o botão "Ver todos os Pokémon" abaixo.
- **Modal "Todos os Pokémon":** usa o `<dialog>` nativo. Tem busca por nome, faixa de nível do selvagem ("de / até") e um botão por tipo, na cor do tipo, que fica mais apagado quando não está ativo. Os cards têm sprite de 72 px.
- **Destaque do melhor lugar:** fundo em gradiente rosa e cinco números (hits, abates/h, EXP/abate, EXP/h e gold/h). O valor VIP aparece em verde, 12 px, abaixo do número; o gold/h e o gold por abate em `--color-caution`. Cada número tem no mínimo 8,5em e os que não cabem quebram de linha. Abaixo de 1100 px os números vão para baixo do título; abaixo de 560 px ficam em 2 colunas.
- **Linha do ranking:**
  - barra de vida fatiada em até 12 hits;
  - até 4 habilidades com hits e as demais em "+N habilidades" (`<details>`);
  - a habilidade escolhida fica com a borda rosa;
  - última coluna: gold/h em `--color-caution`, com o gold por abate e "$/h" embaixo;
  - abaixo de 760 px a linha vira quatro faixas (o gold fica na última).
- **Gold:** sempre com `# Design System — HorizonHelper

Fonte de verdade visual do HorizonHelper, o site de rankings do Poke Horizon Idle. Vale para todo componente, estilo, cor, tipografia, layout e ícone. Os valores abaixo foram tirados do site que já está publicado, para que a versão em Angular fique igual a ele.

> Regras de código ficam em [`CONVENTIONS.md`](CONVENTIONS.md); regras de fluxo de trabalho do agente, em [`AGENTS.md`](AGENTS.md).

## Voz e ideia

- **Voz:** tabela de campeonato da editoria de esportes. Direta, com números, sem exagero.
- **Ideia central:** cada Pokémon é uma barra feita dos próprios golpes, empilhados por poder e coloridos pelo tipo do golpe. Olhar a barra já diz de onde vem a força dele.
- **Texto:** pt-BR, frases curtas, números com vírgula decimal (`165,7`), milhar com ponto (`1.035`), níveis como `Nv. 50`, posições como `1º`.

## Princípios

1. **Os dados são o enfeite.** A cor que chama atenção vem dos tipos dos golpes nas barras. O resto da interface fica neutro.
2. **Um único destaque:** rosa `--color-accent` marca o 1º lugar e o foco do teclado. Nenhuma outra cor de destaque.
3. **Cada aba tem um ambiente.** A aba de tipo troca o fundo e a cor de apoio (`--color-theme`) para a família de cor daquele tipo. Esse tom fica ao fundo e não compete com o destaque.
4. **Hierarquia pela tipografia:** nomes e números em Exo 2 800; texto em Inter. Não use caixas coloridas para criar hierarquia.
5. **Respiro.** Cartões com 18px de padding, 12–16px entre blocos, nada encostado.
6. **Mobile-first.** Alvos de toque ≥ 44px; abaixo de 600px o gráfico vira duas linhas por Pokémon.
7. **Claro e escuro.** Todo token tem os dois valores via `light-dark()`; o tema segue o sistema operacional.

## Tokens

Todos ficam em `src/theme/variables.scss`. Componentes **nunca** usam valores literais de cor, raio, espaçamento ou fonte; usam `var(--…)`.

### Cor — base (aba Gelo e padrão)

| Token                  | Claro     | Escuro    | Uso                                                          |
| ---------------------- | --------- | --------- | ------------------------------------------------------------ |
| `--color-background`   | `#e9f6fb` | `#071820` | fundo da página, fundo de blocos dentro de cartões           |
| `--color-ink`          | `#0a2633` | `#e2f3f9` | texto principal, botão selecionado                           |
| `--color-muted`        | `#4a6873` | `#93b3bf` | texto secundário, legendas, posições                         |
| `--color-panel`        | `#ffffff` | `#0d2430` | cartões, painel do gráfico, tooltip                          |
| `--color-line`         | `#c9e2ec` | `#1d3b49` | bordas e divisórias                                          |
| `--color-theme`        | `#5cc3d6` | `#7fd8e6` | cor de apoio da aba: estágio atual da evolução, hover, setas |
| `--color-track`        | `#d7ecf3` | `#122e3b` | trilho vazio das barras, fundo do sprite grande              |
| `--color-accent`       | `#ff2e7e` | `#ff2e7e` | campeão (borda, posição, nome) e anel de foco                |
| `--color-on-type`      | `#10222a` | `#10222a` | texto sobre chip de tipo claro                               |
| `--color-on-type-dark` | `#ffffff` | `#ffffff` | texto sobre chip de tipo escuro                              |

### Cor — ambiente por aba

O `<body>` recebe `data-group="<id da aba>"` e o bloco correspondente redefine os 6 tokens de ambiente. Formato: claro / escuro.

| Aba (`data-group`) | `--color-background`  | `--color-ink`         | `--color-muted`       | `--color-panel`       | `--color-line`        | `--color-theme`       | `--color-track`       |
| ------------------ | --------------------- | --------------------- | --------------------- | --------------------- | --------------------- | --------------------- | --------------------- |
| `gelo`             | `#e9f6fb` / `#071820` | `#0a2633` / `#e2f3f9` | `#4a6873` / `#93b3bf` | `#ffffff` / `#0d2430` | `#c9e2ec` / `#1d3b49` | `#5cc3d6` / `#7fd8e6` | `#d7ecf3` / `#122e3b` |
| `fogo`             | `#fdf0e7` / `#1a0c07` | `#2e1108` / `#fbe9df` | `#7a4a36` / `#c79d88` | `#ffffff` / `#2a140b` | `#f1d3c1` / `#4a2617` | `#ee7a3a` / `#f39a5c` | `#f8e0d1` / `#3a1c10` |
| `agua`             | `#e9f0fe` / `#060f26` | `#0b1a3d` / `#e3ebff` | `#475a86` / `#9fb0d8` | `#ffffff` / `#0d1a38` | `#cfdcf8` / `#1e2f59` | `#3f7fe8` / `#6f9ff5` | `#dbe5fb` / `#14244a` |
| `planta`           | `#edf6e6` / `#08170b` | `#11290f` / `#e4f4de` | `#4d6a45` / `#a2c098` | `#ffffff` / `#0f2412` | `#d3e8c8` / `#21401f` | `#4f9e3a` / `#7cc965` | `#ddeed3` / `#16301a` |
| `eletrico`         | `#fbf6dc` / `#16130a` | `#2a2205` / `#f7f0d4` | `#6e6127` / `#c7b98a` | `#ffffff` / `#241f0f` | `#efe2a8` / `#433a19` | `#d1a300` / `#f0c93a` | `#f4ebc0` / `#2f2913` |
| `psiquico`         | `#f5eefc` / `#120a1c` | `#24113a` / `#efe5fb` | `#65508a` / `#b6a2d4` | `#ffffff` / `#1d1230` | `#e2d3f4` / `#38265a` | `#9a4fd6` / `#bb85ee` | `#ebdff8` / `#271a40` |
| `dragao`           | `#eceefb` / `#0a0b20` | `#141a45` / `#e5e8fc` | `#525a8c` / `#a5abd8` | `#ffffff` / `#13163a` | `#d4d8f4` / `#272c5e` | `#5848e0` / `#8a7ff0` | `#dfe2f8` / `#1b1f48` |
| `fantasma`         | `#efedf3` / `#0e0c14` | `#1f1a2c` / `#ebe7f3` | `#5d5670` / `#aaa2bd` | `#ffffff` / `#18141f` | `#dcd7e5` / `#2f2840` | `#735797` / `#a08bc4` | `#e4e0eb` / `#211b2d` |
| `sombrio`          | `#f1ede9` / `#110d0a` | `#241b14` / `#efe8e2` | `#66574b` / `#b3a597` | `#ffffff` / `#1c1612` | `#e0d6cd` / `#3a2f27` | `#705746` / `#a88d78` | `#e8e0d8` / `#261e19` |
| `lutador`          | `#fbeceb` / `#1a0a09` | `#2f0f0d` / `#f9e6e4` | `#7a4440` / `#c99a96` | `#ffffff` / `#271210` | `#f0d1ce` / `#4a201d` | `#c22e28` / `#e3625c` | `#f6dedc` / `#341714` |
| `pedra`            | `#f2eee5` / `#13110c` | `#29241a` / `#f0ebdf` | `#6b624f` / `#b5ab95` | `#ffffff` / `#1e1b14` | `#e1d9c8` / `#3a3425` | `#9a8732` / `#c4b05a` | `#e9e2d3` / `#29251b` |
| `terra`            | `#f8eddc` / `#171009` | `#2d1f0e` / `#f6eadb` | `#755d3e` / `#c2a785` | `#ffffff` / `#231a10` | `#ecd9bc` / `#44331d` | `#b5782f` / `#d9a05a` | `#f2e2c8` / `#2f2314` |
| `voador`           | `#eef0fb` / `#0c0d1c` | `#1a1d3c` / `#e7e9fa` | `#575c8a` / `#a8acd6` | `#ffffff` / `#15172e` | `#d8dbf3` / `#2a2d52` | `#8a70e0` / `#a996f0` | `#e2e5f8` / `#1d2040` |
| `inseto`           | `#f2f5e3` / `#10120a` | `#222a0c` / `#eef2dc` | `#5e6a36` / `#adb98a` | `#ffffff` / `#1a1e10` | `#dfe6c2` / `#343b1d` | `#8a9a14` / `#b3c43c` | `#e8eecf` / `#252b15` |
| `veneno`           | `#f7ecf5` / `#160a14` | `#2e0f2a` / `#f5e4f2` | `#6e4a69` / `#bf9bb9` | `#ffffff` / `#211020` | `#ead3e6` / `#3f2139` | `#a3449c` / `#d27ccb` | `#f0dfed` / `#2d1629` |
| `aco`              | `#eef0f1` / `#0d1012` | `#1c2328` / `#e6ebee` | `#56626a` / `#a3aeb5` | `#ffffff` / `#171c20` | `#d8dde0` / `#2e363c` | `#5f7c8c` / `#9cb6c4` | `#e3e7ea` / `#21282d` |
| `normal`           | `#f4f2ee` / `#121110` | `#26231e` / `#efece6` | `#68625a` / `#b3ada4` | `#ffffff` / `#1c1a18` | `#e2ded6` / `#36332f` | `#8c8270` / `#c2b8a5` | `#ebe8e1` / `#282623` |
| `fada`             | `#fcf0f4` / `#1a0c11` | `#3a1524` / `#f8e6ed` | `#7a5062` / `#c9a3b3` | `#ffffff` / `#25121a` | `#f2d8e2` / `#44222f` | `#c75a86` / `#ec93b6` | `#f7e3eb` / `#321821` |
| `geral`, `melhor`  | `#f6f3ea` / `#13110b` | `#29230f` / `#f1ecdc` | `#6b6347` / `#b8ae8d` | `#ffffff` / `#1d1a11` | `#e6dfc8` / `#3a3422` | `#b08a1e` / `#dcb54a` | `#eee8d6` / `#2a2518` |

### Cor — tipos de Pokémon e de golpe

Usadas **só** em dados: blocos das barras, chips de tipo, bolinhas da tabela de golpes e da legenda. Nome do token: `--type-<id da aba>`.

| Token             | Valor                                                                  | Texto do chip                        |
| ----------------- | ---------------------------------------------------------------------- | ------------------------------------ |
| `--type-gelo`     | `#96d9d6`                                                              | escuro                               |
| `--type-fogo`     | `#ee8130`                                                              | escuro                               |
| `--type-agua`     | `#6390f0`                                                              | claro                                |
| `--type-planta`   | `#7ac74c`                                                              | escuro                               |
| `--type-eletrico` | `#f7d02c`                                                              | escuro                               |
| `--type-psiquico` | `#f95587`                                                              | escuro                               |
| `--type-dragao`   | `#6f35fc`                                                              | claro                                |
| `--type-fantasma` | `#735797`                                                              | claro                                |
| `--type-sombrio`  | `#705746`                                                              | claro                                |
| `--type-lutador`  | `#c22e28`                                                              | claro                                |
| `--type-pedra`    | `#b6a136`                                                              | escuro                               |
| `--type-terra`    | `#e2bf65`                                                              | escuro                               |
| `--type-voador`   | `#a98ff3`                                                              | escuro                               |
| `--type-inseto`   | `#a6b91a`                                                              | escuro                               |
| `--type-veneno`   | `#a33ea1`                                                              | claro                                |
| `--type-aco`      | `#b7b7ce`                                                              | escuro                               |
| `--type-normal`   | `#a8a77a`                                                              | escuro                               |
| `--type-fada`     | `#d685ad`                                                              | escuro                               |
| `--type-melhor`   | `#c9a227`                                                              | — (bolinha da aba "Melhor por tipo") |
| `--type-geral`    | `conic-gradient(#ee8130, #f7d02c, #7ac74c, #6390f0, #a33ea1, #ee8130)` | — (bolinha da aba "Geral")           |

"Texto claro" usa `--color-on-type-dark` (branco); "texto escuro" usa `--color-on-type`.

### Tipografia

| Token            | Valor                                                |
| ---------------- | ---------------------------------------------------- |
| `--font-display` | `"Exo 2", Inter, sans-serif` (pesos 600 e 800)       |
| `--font-text`    | `Inter, system-ui, sans-serif` (pesos 400, 500, 600) |

| Papel                  | Fonte   | Tamanho / peso                                                                        |
| ---------------------- | ------- | ------------------------------------------------------------------------------------- |
| Título da aba (`h1`)   | display | `clamp(32px, 4.6vw, 50px)` / 800, `line-height 1.05`, máx. 20ch, `text-wrap: balance` |
| Título de seção (`h2`) | display | 28px / 800 (22px no topo do gráfico)                                                  |
| Nome no cartão (`h3`)  | display | 26px / 800 (22px no celular)                                                          |
| Número de destaque     | display | 30px / 800                                                                            |
| Posição no cartão      | display | 30px / 800                                                                            |
| Valor no gráfico       | display | 16px / 800, `tabular-nums`                                                            |
| Texto corrido          | text    | 16px / 400, `line-height 1.55`                                                        |
| Botões e rótulos       | text    | 14px / 600 (abas: 16px)                                                               |
| Legendas e notas       | text    | 12–13px / 500                                                                         |

Todo título usa `letter-spacing: -0.02em`. Números em tabelas e estatísticas usam `font-variant-numeric: tabular-nums`.

### Espaçamento, raio e sombra

| Token            | Valor                    |     | Token              | Valor                                                  |
| ---------------- | ------------------------ | --- | ------------------ | ------------------------------------------------------ |
| `--space-2xs`    | 2px                      |     | `--radius-xs`      | 4px (trilho da barra)                                  |
| `--space-xs`     | 4px                      |     | `--radius-sm`      | 10px (chips, blocos internos, tooltip)                 |
| `--space-sm`     | 8px                      |     | `--radius-md`      | 12px (números de destaque, estágio da evolução)        |
| `--space-md`     | 12px                     |     | `--radius-lg`      | 14px (cartões, painel do gráfico)                      |
| `--space-lg`     | 16px                     |     | `--radius-pill`    | 22px (botões, busca)                                   |
| `--space-xl`     | 18px                     |     | `--shadow-tooltip` | `0 8px 24px rgba(0, 0, 0, 0.18)`                       |
| `--space-2xl`    | 24px                     |     | `--focus-ring`     | `3px solid var(--color-accent)`, `outline-offset: 2px` |
| `--page-gutter`  | `max(5vw, 16px)`         |     | `--page-max`       | 1240px                                                 |
| `--band-padding` | `clamp(28px, 4vw, 56px)` |     | `--touch-target`   | 44px                                                   |

A única sombra do site é a do tooltip, porque ele flutua sobre o conteúdo.

## Layout

- Página em **faixas** (`band`): padding vertical `--band-padding`, lateral `--page-gutter`, conteúdo centralizado em `--page-max`.
- Ordem: abas → ordem → busca → título e subtítulo → 4 números de destaque → painel do gráfico → cartões → "Como foi calculado".
- Números de destaque: grade `repeat(auto-fit, minmax(12em, 1fr))`.
- Cartões: grade `repeat(auto-fill, minmax(min(100%, 520px), 1fr))`, gap 16px.
- **Breakpoint único:** 600px. Abaixo dele, a linha do gráfico vira duas linhas (posição, sprite, nome e valor em cima; barra embaixo), o sprite do cartão cai para 72px e as estatísticas passam para 2 colunas.

## Componentes

### Botões segmentados (abas, ordem, medida)

- Pílula: `min-height: var(--touch-target)`, padding `0 14px` (abas `0 18px`), borda `1px var(--color-line)`, fundo transparente.
- Selecionado: fundo `--color-ink`, texto `--color-background`, `aria-pressed="true"`.
- Hover: borda `--color-theme`. Foco: `--focus-ring`.
- Aba: ícone do tipo 20px (pixelado) ou bolinha 10px, nome e contagem em `<small>` com opacidade 0,75.

### Busca

- `input type="search"` em pílula, largura `min(340px, 100%)`, fundo `--color-panel`.
- Contagem ao lado ("3 de 18 nesta aba") em `aria-live="polite"`.
- Sem resultado: mensagem em `--color-muted` com links para as abas onde o nome aparece.

### Número de destaque

- Cartão `--color-panel`, borda `--color-line`, raio `--radius-md`, sprite 52px, número em display 30px e legenda em 13px muted.

### Gráfico

- Linha: grade `2.6em 40px 9em 1fr 3.4em` → posição, sprite, nome, barra, valor.
- Barra: trilho `--color-track`, altura 22px (14px no cartão e no celular), raio `--radius-xs`.
- Blocos da barra: um por golpe (ou por parcela de dano), na cor `--type-*` do golpe, separados por 1px `--color-panel`. Largura animada em 0,5s; sem animação com `prefers-reduced-motion`.
- 1º lugar: posição, nome e valor em `--color-accent`.
- Na aba "Melhor por tipo", o nome leva o ícone 18px do tipo que o Pokémon representa.

### Cartão do Pokémon

- `--color-panel`, borda `--color-line`, raio `--radius-lg`, padding 18px, gap 12px. Campeão da medida: borda 2px `--color-accent`.
- Cabeçalho: sprite 96px sobre `--color-track` com raio `--radius-md`; nome, chips de tipo e raridade; posição "Nº lugar" à direita.
- Linha evolutiva: caixas de estágio de 88px (sprite 52px + nome), estágio atual com borda 2px `--color-theme`; entre elas, seta `→` em `--color-theme`, `Nv. N` e pedras com ícone 16px e quantidade.
- Estatísticas: 4 blocos (2 no celular) com fundo `--color-background`, número em display 20px.
- Blocos de texto "Nota de combate" e "Só golpes do tipo": fundo `--color-background`, raio `--radius-sm`, 14px.
- Tabela de golpes dentro de `<details>`: cabeçalho 12px muted, golpes descartados (fora dos 16) com opacidade 0,45.

### Chip de tipo

- Raio `--radius-sm`, 12px/600, padding `2px 9px`, fundo `--type-*`, texto conforme a tabela de tipos. Chip de raridade: transparente com borda `--color-line`.

### Tooltip

- Fixo, `--color-panel`, borda `--color-line`, raio `--radius-sm`, `--shadow-tooltip`, 170–260px de largura, 13px.
- Golpe: ícone do tipo + nome; lista Tipo, Nível, Poder, Recarga.
- Pokémon: nome; chips com ícone de todos os tipos; Nível do selvagem; "Evolui de X no Nv. N" e pedras, ou "Forma inicial".
- Abre com mouse, toque ou foco do teclado; fecha ao sair, ao perder o foco e ao rolar a página. `role="tooltip"`.

## Imagens

- **Sprites:** uma folha única `sprites/sheet.png` (26 colunas, células de 96px), recortada via `background-position`. Sempre `image-rendering: pixelated`.
- **Ícones de tipo e de pedra:** PNG em `icons/types/` e `icons/stones/`, sempre pixelados, com `alt` vazio quando o texto ao lado já diz o nome.
- Nada de imagem decorativa, gradiente de fundo ou ilustração.

## Movimento

- Só quatro: largura das barras (0,5s ease), troca de fundo entre abas (0,3s), hover dos blocos (`brightness(1.15)` + contorno) e o slide do Roteiro de upar (altura em 0,2s ease, via Web Animations). Tudo desligado com `prefers-reduced-motion: reduce`.

## Acessibilidade

- Contraste AA nos dois temas. O texto sobre chip segue a tabela de tipos.
- Grupos de botões com `role="group"` e `aria-label`; estado em `aria-pressed`.
- Sprite do cartão: `role="img"` com `aria-label="Sprite de <nome>"`; estágios da evolução com `tabindex="0"`.
- Foco visível em tudo que é interativo (`--focus-ring`).
- Alvos de toque de 44px no mínimo.

## Onde upar

Página `/onde-upar`. Usa o ambiente padrão (sem `data-group` no `body`), porque não pertence a nenhuma aba de tipo.

**Estrutura, de cima para baixo**

1. Navegação "Seções" (pílulas; a página atual fica preenchida).
2. Título e lede.
3. Barra de recentes.
4. Formulário em painel.
5. "Roteiro de upar" (fechado ao abrir a página).
6. "Seu Pokémon".
7. "Ranking de hunts": o destaque do melhor lugar, depois "Ordenar por", depois a lista.
8. "Como o cálculo funciona".

**Tokens próprios** (em `variables.scss`)

| Token              | Uso                                                                 |
| ------------------ | ------------------------------------------------------------------- |
| `--color-positive` | VIP, "Salvo", super efetivo, fatias da barra de vida                |
| `--color-caution`  | "Alterações não salvas", pouco efetivo, última fatia da barra, gold |
| `--color-save`     | Salvar                                                              |
| `--color-info-*`   | Salvar como novo                                                    |
| `--color-danger-*` | Remover, quase imune                                                |
| `--color-stat-*`   | Barras de IV, como na tela do jogo                                  |
| `--shadow-popover` | Listas suspensas                                                    |

**Componentes**

- **Botões de ação (`.action`):** cada ação tem uma cor e um ícone SVG de traço.
  - Salvar: verde preenchido, ícone de disquete. É a ação principal.
  - Salvar como novo: azul, ícone de cópia com "+".
  - Remover: só o contorno vermelho, ícone de lixeira.
  - Ação discreta (`.action--quiet`): sem cor; ganha a borda rosa no hover.
- **Combobox com foto:** lista suspensa (`.popover-list`) com sprite de 36 px, nome, nível e qualidade. Funciona pelo teclado: setas, Home, End, Enter e Esc.
- **Campo do Pokémon:** mostra a foto à esquerda do texto, autocompleta até 8 nomes (primeiro os que começam com o texto) e tem o botão "Ver todos os Pokémon" abaixo.
- **Modal "Todos os Pokémon":** usa o `<dialog>` nativo. Tem busca por nome, faixa de nível do selvagem ("de / até") e um botão por tipo, na cor do tipo, que fica mais apagado quando não está ativo. Os cards têm sprite de 72 px.
- **Destaque do melhor lugar:** fundo em gradiente rosa e cinco números (hits, abates/h, EXP/abate, EXP/h e gold/h). O valor VIP aparece em verde, 12 px, abaixo do número; o gold/h e o gold por abate em `--color-caution`. Cada número tem no mínimo 8,5em e os que não cabem quebram de linha. Abaixo de 1100 px os números vão para baixo do título; abaixo de 560 px ficam em 2 colunas.
- **Linha do ranking:**
  - barra de vida fatiada em até 12 hits;
  - até 4 habilidades com hits e as demais em "+N habilidades" (`<details>`);
  - a habilidade escolhida fica com a borda rosa;
    na frente e milhar com ponto (`$42.101`). Vem dos drops vendidos na loja, sem o Adupoke; o VIP não muda o gold.
- **Roteiro de upar:** painel `--color-panel` com borda 2px rosa suave (`--color-accent` misturado a `--color-line`) e raio `--radius-lg`.
  - O botão `.pill` preenchido (`--color-ink`) alterna "Mostrar roteiro ▾" e "Esconder roteiro" (seta virada). Estado em `aria-expanded`.
  - Abre e fecha com slide de altura de 200 ms (`ease`), via Web Animations. Sem animação com `prefers-reduced-motion: reduce`. Fechado, o corpo fica `inert`.
  - O cálculo só começa ao abrir. Enquanto roda, uma barra de progresso em `--color-theme`; ao recalcular, o roteiro anterior fica com opacidade 0,5.
  - Cinco números em cartões `--color-background`: tempo total, tempo que falta, etapa atual, próxima troca (em `--color-accent`) e gold/h agora com o gold por abate (em `--color-caution`). 5 colunas acima de 1200 px, 3 + 2 abaixo disso e 1 coluna abaixo de 600 px.
  - Linha do tempo: uma faixa por hunt, na cor do tipo do selvagem, com marcador "você · Nv. N" em `--color-accent`. Escala por nível ou por tempo. Hover destaca a faixa e a etapa.
  - Etapas em lista: níveis, sprite de 64 px, hunt, região, chips de tipo e quatro números (EXP/h, gold/h em `--color-caution`, hits e tempo, com o gold total da etapa embaixo do tempo). A etapa atual mostra a linha "Agora, no Nv. N" (hits, golpe e dano por hit, abates/h, EXP/h e gold/h) e as marcas de mudança de hits: ★ golpe novo que o jogo usa, ↓ dano maior com o nível. Etapa atual com borda 2px `--color-accent` e selo "você está aqui"; etapas já feitas com opacidade 0,5.
  - Entre etapas, a faixa de troca: "No Nv. N troque de hunt" com o ganho em `--color-positive` e o motivo ao lado. Níveis sem a habilidade escolhida aparecem como aviso de buraco (faixa vazia na linha do tempo e texto "Sem a habilidade escolhida…").
  - Abaixo de 1360 px os números da etapa vão para uma faixa embaixo, em 4 colunas; abaixo de 1000 px, em 2 colunas. Abaixo de 600 px os níveis sobem para o lado do sprite, EXP/h e gold/h ganham uma linha cada e o rodapé fica em 1 coluna.

## Onde caçar

Página `/onde-cacar?pokemon=<slug>`, aberta numa nova aba pela foto do card do Ranking por tipo ou por um Pokémon da linha evolutiva. Usa o ambiente padrão, como o Onde upar.

**Estrutura, de cima para baixo**

1. Navegação "Seções", com "Onde caçar" como a página atual.
2. Título "Onde caçar {Pokémon}" e lede.
3. Ficha do alvo: foto de 120 px, nome, Nº, tipos e quatro caixas (mapa e região, treinador para liberar, vida, EXP por abate com VIP em verde). Quando o Pokémon está em mais de uma hunt, as outras aparecem numa linha abaixo; sem hunt, a ficha diz isso.
4. "Melhores Pokémon para caçar": o destaque do 1º lugar (borda rosa, sprite de 96 px), a lista de 25 e "Mostrar todos os 649".

**Regras**

- O ranking é geral: sem campos de nível, qualidade ou IV, e todos lutam nas mesmas condições (nível do selvagem, IV 16, qualidade 1).
- A tela não mostra hits, abates por hora nem EXP por hora; cada linha tem só o Pokémon, o golpe principal e a efetividade.
- **No card do ranking:** a foto e as etapas da linha evolutiva são links com a etiqueta "Onde caçar ↗", que aparece no hover e no foco.
  - O tooltip continua no hover. Nesses links, o toque abre a página em vez do tooltip (`[tooltipOnTap]="false"`).

## Diferenças em relação ao CONVENTIONS.md

O `CONVENTIONS.md` foi escrito para um app de finanças com Ionic. Neste site:

- O destaque é o rosa `--color-accent`, e não o verde da marca: o site já publicado usa rosa e a cor faz parte da leitura do ranking.
- Não usamos Ionic. A stack definida é Angular 22 puro, só web, sem app nativo. Os componentes são HTML semântico estilizado com os tokens acima.
- As cores semânticas de finanças (`success`/`danger`) não existem aqui.
