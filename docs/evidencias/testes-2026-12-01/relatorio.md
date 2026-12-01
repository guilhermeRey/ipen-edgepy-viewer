# Evidência pós-banca — RNF2

**Resultado final:** 181 testes aprovados em 45 arquivos de oito workspaces,
incluindo 45 testes do core; **100% de linhas, instruções, funções e ramos
do core**, acima do mínimo de 90% em cada dimensão.

## Identificação e reprodução

O manifesto indica **0.3.0**; identificar esta revisão pelo commit medido,
pois os novos testes não pertencem à tag original v0.3.0.

| Medição | Commit | Coleta de cobertura em 01/12/2026, UTC | Saída |
|---|---|---|---:|
| Inicial | `96f93de3695e03de4ce3166c692aec1bfb419627` | 02:34:14–02:34:15 | 1 |
| Final | `4d2544ea635cfbf19b25c9573109bb19d318bc41` | 02:40:32–02:40:33 | 0 |

Ambas foram executadas com árvore limpa em **macOS 26.6.2 / arm64**,
**Node 24.23.0**, **npm 11.21.3**, **Vitest 4.1.11** e
**`@vitest/coverage-v8` 4.1.11**. No fuso UTC−03, ocorreram em 30/11/2026.

Escopo: `packages/core/src/**/*.ts`, incluindo módulos não importados;
exclusões explícitas: `src/**/*.test.ts` e `src/**/*.d.ts`. O arquivo de
produção medido é `packages/core/src/index.ts`. Tipos e interfaces não geram
instruções executáveis. A cobertura é do core, não do monorepo inteiro.

Para reproduzir, fazer checkout do commit escolhido e executar na raiz:

```bash
nvm use
npm ci
npm run test:unit
npm run test:coverage --workspace=@pycom-next/core -- \
  --reporter=default --reporter=json \
  --outputFile=../../coverage/core/tests.json
```

Configuração, lockfile e código de produção foram iguais nas duas medições:

| Arquivo | SHA-256 |
|---|---|
| `package-lock.json` | `8419836207fc42b73ac3de0c85a22f39b09624b0119cdd9f79839ff224bbea9a` |
| `packages/core/vitest.config.ts` | `df8cb15f77e98fa3eee2e541d49358cbe237ce9cb1e58089156691d3f262d734` |
| `packages/core/src/index.ts` | `2c14811013c6e929c53d6de3997cd0e1a171447315b53622311d6c9e4a4082cd` |

## Resultados inicial e final

| Dimensão | Inicial | Final | Mínimo |
|---|---:|---:|---:|
| Linhas | 48/59 — 81,35% | 59/59 — **100%** | 90% |
| Instruções | 50/61 — 81,96% | 61/61 — **100%** | 90% |
| Funções | 23/25 — 92% | 25/25 — **100%** | 90% |
| Ramos | 27/44 — 61,36% | 44/44 — **100%** | 90% |

Fontes: campo `coverageMap` de [inicial/tests.json](inicial/tests.json) e
[tests.json](tests.json), que também preservam os resultados individuais.
O core passou de oito para 45 testes aprovados, sem falhas, ignorados ou
pendentes. O `success: true` inicial indica aprovação dos testes; o comando
retornou **1** porque três dimensões de cobertura ficaram abaixo do limite.
A medição final retornou **0**.

| Workspace | Arquivos iniciais → finais | Testes iniciais → finais |
|---|---:|---:|
| core | 1 → 5 | 8 → 45 |
| worker-runtime | 1 → 1 | 2 → 2 |
| dicom | 5 → 5 | 30 → 30 |
| renderer-cornerstone | 9 → 9 | 20 → 20 |
| pyodide-agents | 4 → 4 | 18 → 18 |
| host-integration | 5 → 5 | 22 → 22 |
| react-viewer | 5 → 5 | 20 → 20 |
| viewer-demo | 11 → 11 | 24 → 24 |
| **Total** | **41 → 45** | **144 → 181** |

Fontes: [log inicial](inicial/testes-unitarios.log) e
[log final](testes-unitarios.log), ambos com saída 0. A execução de cobertura
repete os testes do core; essa repetição não é somada aos 181.

## CI e integridade

A [execução 46562875217](https://github.com/guilhermeRey/ipen-edgepy-viewer/actions/runs/46562875217)
do commit final foi concluída com sucesso em `2026-12-01T02:42:09Z`, em
Ubuntu 24.04.5, Node 24.23.0 e npm 11.21.3. Confirmou tipagem, 181 testes e
100% nas quatro dimensões. O [artefato](https://github.com/guilhermeRey/ipen-edgepy-viewer/actions/runs/46562875217/artifacts/15447105549)
foi baixado e conferido; sua retenção termina em 01/03/2027.

Os quatro arquivos brutos preservados são as saídas originais das medições.
`SHA256SUMS` permite conferir sua integridade e a deste relatório:

```bash
shasum -a 256 -c SHA256SUMS
```

Ambiente e procedência estão consolidados aqui. Formatos alternativos e logs
auxiliares podem ser consultados no
[snapshot completo original](https://github.com/guilhermeRey/ipen-edgepy-viewer/tree/04aa5246a83f1d29e295fe67ad49ece2bd2608b9/docs/evidencias/testes-2026-12-01).
Os controles complementares e os 23 alertas da auditoria de dependências
(20 moderados e três altos) estão registrados no [PR #6](https://github.com/guilhermeRey/ipen-edgepy-viewer/pull/6).

## Uso na dissertação

Tratar como **medição pós-banca**, sem atribuir retroativamente os percentuais
à defesa. Os testes usam dados sintéticos e parte dos adaptadores usa mocks;
não constituem validação clínica nem teste completo do navegador.
Os [contratos exercitados](../../testes-core.md) detalham a ampliação da suíte.
