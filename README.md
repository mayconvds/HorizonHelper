# HorizonHelper

Ranking dos Pokémon em evolução final do Poke Horizon Idle, por tipo, pelo poder dos golpes e pela nota de combate. Site estático em Angular 22, publicado na Vercel em <https://horizonhelper.webfacility.com.br>.

## Comandos

| Comando                | O que faz                                                          |
| ---------------------- | ------------------------------------------------------------------ |
| `npm start`            | Servidor local em `http://localhost:4200`                          |
| `npm run test:ci`      | Testes unitários (Vitest) uma vez                                  |
| `npm run test:tools`   | Testes do conversor de dados (`node --test`)                       |
| `npm run e2e`          | Testes de ponta a ponta (Playwright, desktop e celular)            |
| `npm run build`        | Build de produção em `dist/horizonhelper/browser`                  |
| `npm run format:check` | Confere a formatação (Prettier)                                    |
| `npm run data:export`  | Regenera `public/data/ranking.json` a partir do dataset do gerador |

## Dados

`public/data/ranking.json` vem do gerador em Python guardado em `../horizonhelper-seed/generator`. Depois de gerar um `dataset-raw.json` novo, rode `npm run data:export`.

`public/data/leveling.json` (página Onde upar) vem de uma cópia dos arquivos do jogo em `../horizonhelper-seed/leveling` (`game-data.js`, `boot.js` e `hunts.html`). Para atualizar, baixe os três de novo (o passo a passo está em `../docs/superpowers/plans/2026-12-05-onde-upar.md`, Tarefa 1, fora do repositório) e rode `npm run data:leveling`. Se o jogo mudar uma regra de combate, ajuste `src/app/leveling/models/combat-rules.ts` e os testes que citam o valor. A página Onde caçar (`/onde-cacar?pokemon=<slug>`) usa o mesmo `leveling.json`.

## Deploy

Todo push na `main` passa por testes, build e E2E no GitHub Actions e, se tudo passar, vai para produção na Vercel. Pull requests geram um deploy de preview. Veja `.github/workflows/pipeline.yml`.

## Documentação

- [`AGENTS.md`](AGENTS.md): regras de trabalho do agente.
- [`CONVENTIONS.md`](CONVENTIONS.md): convenções de código.
- [`DESIGN.md`](DESIGN.md): design system.
