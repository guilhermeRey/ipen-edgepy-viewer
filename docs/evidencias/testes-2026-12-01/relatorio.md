# Evidência pós-banca — testes e cobertura do core

**Resultado:** 181 testes aprovados em 45 arquivos nos oito workspaces;
45 testes do core aprovados em cinco arquivos; **100% em linhas, instruções,
funções e ramos do core**. O limite de 90% em cada dimensão foi atendido
localmente e confirmado em uma execução efetiva do GitHub Actions.

## 1. Identificação e escopo

Esta evidência atende às seções 1–6 do checklist pós-banca do EdgePy, em
especial ao RNF2. A operacionalização em quatro dimensões e a coleta são
**pós-banca**; não comprovam retroativamente a cobertura mencionada na defesa.

| Marco | Commit completo | Conteúdo |
|---|---|---|
| Base pública v0.3.0 | [`9ead8fb57e1cfdd855615cab38a645c1630855c3`](https://github.com/guilhermeRey/ipen-edgepy-viewer/commit/9ead8fb57e1cfdd855615cab38a645c1630855c3) | Código e oito testes originais do core; cobertura ainda não configurada. |
| Medição inicial | [`96f93de3695e03de4ce3166c692aec1bfb419627`](https://github.com/guilhermeRey/ipen-edgepy-viewer/commit/96f93de3695e03de4ce3166c692aec1bfb419627) | Acrescenta provedor, configuração, comandos e Node fixado; mantém a suíte original. |
| Medição final | [`4d2544ea635cfbf19b25c9573109bb19d318bc41`](https://github.com/guilhermeRey/ipen-edgepy-viewer/commit/4d2544ea635cfbf19b25c9573109bb19d318bc41) | Acrescenta 37 casos comportamentais, workflow e documentação dos contratos. |

O manifesto continua em **0.3.0**. Para identificar esta revisão, citar o
**commit final**, não somente a tag v0.3.0. O commit posterior que adiciona
estes relatórios e metadados de preservação não altera código, testes,
lockfile ou configuração de cobertura do commit medido.

Escopo configurado: `packages/core/src/**/*.ts`, incluindo arquivos não
importados pelos testes, com exclusões explícitas de `src/**/*.test.ts` e
`src/**/*.d.ts`. O arquivo de produção efetivamente medido é
`packages/core/src/index.ts`. Declarações e interfaces TypeScript não geram
instruções executáveis. Esta medição não é a cobertura do monorepo.

## 2. Ambiente e comandos

| Item | Medições locais inicial e final |
|---|---|
| SO / arquitetura | macOS 26.6.2 / arm64 |
| Node / npm | 24.23.0 / 11.21.3 |
| Vitest / provedor V8 | 4.1.11 / `@vitest/coverage-v8` 4.1.11 |
| TypeScript | 5.9.3 |
| Ambiente dos testes do core | Node, sem DOM ou runtime de navegador |
| Início da cobertura inicial | `2026-12-01T02:34:14.369966+00:00` |
| Início da cobertura final | `2026-12-01T02:40:32.321857+00:00` |
| Árvore nas duas medições | Limpa, conforme `working_tree` nos registros |

A data da pasta usa **UTC**. No fuso UTC−03:00, as medições ocorreram em
30/11/2026, às 23:34 e 23:40. A inspeção anterior do checklist usou Node 25.7.0;
as duas medições comparadas aqui usam a mesma versão LTS fixada em `.nvmrc`.

Comandos da coleta:

```bash
nvm use
npm ci
npm run test:unit
npm run test:coverage --workspace=@pycom-next/core -- \
  --reporter=default --reporter=json \
  --outputFile=../../coverage/core/tests.json
```

`npm ci` foi executado com sucesso no commit inicial; lockfile e configuração
permaneceram idênticos na medição final. A CI reinstalou novamente o commit
final por `npm ci`. Os comandos, horários, códigos de saída e hashes estão
em [ambiente.json](ambiente.json) e [inicial/ambiente.json](inicial/ambiente.json).

| Arquivo | SHA-256, igual nas duas medições |
|---|---|
| `package-lock.json` | `8419836207fc42b73ac3de0c85a22f39b09624b0119cdd9f79839ff224bbea9a` |
| `packages/core/vitest.config.ts` | `df8cb15f77e98fa3eee2e541d49358cbe237ce9cb1e58089156691d3f262d734` |
| `packages/core/src/index.ts` | `2c14811013c6e929c53d6de3997cd0e1a171447315b53622311d6c9e4a4082cd` |

## 3. Resultados

### Cobertura do core

| Dimensão | Inicial: cobertos/total | Inicial | Final: cobertos/total | Final | Mínimo |
|---|---:|---:|---:|---:|---:|
| Linhas | 48/59 | 81,35% | 59/59 | **100%** | 90% |
| Instruções | 50/61 | 81,96% | 61/61 | **100%** | 90% |
| Funções | 23/25 | 92% | 25/25 | **100%** | 90% |
| Ramos | 27/44 | 61,36% | 44/44 | **100%** | 90% |

Fonte: [resumo inicial](inicial/coverage-summary.json) e
[resumo final](coverage-summary.json), emitidos pelo provedor. Os denominadores
e o código de produção são iguais; a diferença decorre da ampliação dos testes.

- Inicial: **oito testes aprovados**, mas comando de cobertura **reprovado,
  saída 1**, por linhas, instruções e ramos abaixo de 90%.
- Final: **45 testes aprovados**, zero reprovados, ignorados ou pendentes;
  comando de cobertura **aprovado, saída 0**.
- `success: true` no JSON inicial se refere aos testes; não anula a reprovação
  pelo gate de cobertura registrada no log e no código de saída.

### Suíte dos oito workspaces

| Workspace | Arquivos iniciais → finais | Testes iniciais → finais |
|---|---:|---:|
| `packages/core` | 1 → 5 | 8 → 45 |
| `packages/worker-runtime` | 1 → 1 | 2 → 2 |
| `packages/dicom` | 5 → 5 | 30 → 30 |
| `packages/renderer-cornerstone` | 9 → 9 | 20 → 20 |
| `packages/pyodide-agents` | 4 → 4 | 18 → 18 |
| `packages/host-integration` | 5 → 5 | 22 → 22 |
| `packages/react-viewer` | 5 → 5 | 20 → 20 |
| `apps/viewer-demo` | 11 → 11 | 24 → 24 |
| **Total** | **41 → 45** | **144 → 181** |

Não houve falhas nem testes ignorados reportados nessas execuções.
Fontes: [log inicial](inicial/testes-unitarios.log),
[log final](testes-unitarios.log) e [log de CI](ci/testes-unitarios.log).
A repetição dos 45 testes do core na coleta de cobertura **não é somada** ao
total de 181.

Os novos testes exercitam entradas vazias, normalização e ordenação de scans,
precedência de associação de overlays, substituição por UID e imutabilidade,
estados de fusão e metadados inteiros do snapshot. As regras existentes,
incluindo associação a scans já existentes e preservação de inteiros negativos,
estão documentadas em [Testes e cobertura do core](../../testes-core.md).

### Verificação do denominador e da reprovação

Foi acrescentado temporariamente um módulo de produção não importado,
`packages/core/src/coverageScopeProbe.ts`, com três funções contendo um
retorno condicional cada. Sem mudar os limites, o relatório incluiu o módulo
com zero cobertura e o comando falhou: **89,28% de funções e 88% de ramos**.
O módulo foi removido antes do commit e da medição final.

O [log](verificacoes/escopo-nao-importado.log), o
[resumo instrumental](verificacoes/escopo-nao-importado-summary.json) e os
[metadados](verificacoes/escopo-nao-importado.command.json) preservam esse
diagnóstico separado. Ele verifica que módulos não importados entram no
denominador; não é uma medição da versão final.

## 4. Verificações complementares

| Verificação | Resultado |
|---|---|
| `npm ci` | Aprovado localmente na preparação e na CI do commit final. |
| `npm run typecheck` | Aprovado nos nove workspaces com tipagem, localmente e na CI. |
| `npm run test:unit` | 181 testes aprovados; saída 0. |
| Cobertura do core | Quatro dimensões em 100%; saída 0. |
| `npm run verify-all` | Lint aprovado; zero ciclos no grafo resolvido; duplicação abaixo de 5%. |
| `node scripts/software-metrics.mjs --check --json` | Nenhuma violação; saída 0. |
| `npm run build` | TypeScript, Vite e MkDocs aprovados; saída 0. |
| `npm run docs:test` | Quatro páginas obrigatórias verificadas e MkDocs estrito aprovado; saída 0. |
| `npm audit --json` | **Saída 1**: 23 dependências sinalizadas, sendo 20 moderadas e três altas. |

As verificações de tipagem/lint anteriores ao commit final usaram o mesmo
conteúdo de código, testes e configuração. A tipagem também foi executada
na CI do commit final; os demais registros preservados identificam seu commit
em `ambiente.json`. Os logs adicionais ficam em [verificacoes/](verificacoes/).

Métricas finais do analisador nativo (TypeScript, com testes e declarações
excluídos): **111 arquivos, 10.108 linhas não vazias, 1.189 unidades de função**;
complexidade ciclomática máxima **10**, maior função **136 linhas**, maior
arquivo **259 linhas**. Limites: 12/140/260 no analisador; o ESLint também
aplica o limite mais estrito de complexidade **10**. A configuração de Vitest
é incluída pelo analisador de tamanho; não entra no escopo de cobertura.

O jscpd 4.2.4 encontrou dez clones, 85 linhas duplicadas (**0,55%**) e
1.014 tokens duplicados (**0,63%**) no escopo misto definido em `.jscpd.json`.
O resultado agregado é o orçamento do repositório; não é uma métrica exclusiva
de TypeScript nem de código executável.

**Observações efetivamente emitidas pelas ferramentas:**

- O Madge 8.0.0 não resolveu seis imports de workers com `?worker&url`, CSS
  ou plugin Vite. O resultado de zero ciclos se restringe ao grafo resolvido.
- O build Vite 7.3.6 emitiu avisos de externalização de `fs`/`path` nos codecs
  e de chunks acima de 500 kB. O build concluiu com sucesso.
- MkDocs 1.6.1 / Material 9.8.0, sob Python 3.11.7, emitiram aviso de ciclo
  de manutenção do Material.
- A [auditoria](verificacoes/npm-audit.json) é um diagnóstico informativo
  adicional, não um gate configurado deste PR. Ela inclui alertas na cadeia
  Vitest/provedor, Vite, ferramentas estáticas e dependências de renderização.
  Os resultados de testes não constituem aprovação de segurança.

## 5. Execução efetiva em CI

- Workflow: `Unit tests and core coverage`, evento `push`.
- Commit: `4d2544ea635cfbf19b25c9573109bb19d318bc41`.
- [Execução 46562875217](https://github.com/guilhermeRey/ipen-edgepy-viewer/actions/runs/46562875217):
  **concluída com sucesso**, de `2026-12-01T02:40:37Z` a `2026-12-01T02:42:09Z`.
- Runner: Ubuntu 24.04.5, imagem `ubuntu-24.04` versão `20261122.23.1`;
  Node 24.23.0 e npm 11.21.3.
- Tipagem, 181 testes e quatro dimensões de cobertura em 100% confirmados.
- [Artefato](https://github.com/guilhermeRey/ipen-edgepy-viewer/actions/runs/46562875217/artifacts/15447105549):
  `core-coverage-4d2544ea635cfbf19b25c9573109bb19d318bc41`, **51.368 bytes**.
- SHA-256 do ZIP, conferido após download:
  `729c1bf6e5d68423fcc6d1e3404a8651e3f9fd34f7382da02aac9cbe62cdfc25`.
- Metadados de retenção indicam expiração em `2027-03-01T02:40:38Z`.

O ZIP contém os resultados estruturados, JSON de cobertura, LCOV e relatório
HTML. O resumo de cobertura baixado é igual ao resumo local nas quatro
dimensões. [ci/](ci/) preserva os resultados selecionados, logs das etapas e
metadados da execução/artefato; os arquivos deste repositório permanecem
consultáveis mesmo após a expiração do artefato.

## 6. Reprodução e uso na dissertação

Para repetir a medição, fazer checkout do commit final indicado, selecionar
o Node de `.nvmrc` e executar os comandos da seção 2. A reprodução produz novos
horários/durações e caminhos absolutos; comparar escopo, resultados, totais e
percentuais, não os hashes dos arquivos de saída de execuções diferentes.

Arquivos desta evidência:

- `relatorio.md`: interpretação, escopo, comparação e limitações.
- `ambiente.json`: identidade do código, ferramentas, horários, comandos e hashes.
- `tests.json`: resultados estruturados dos testes do core.
- `coverage-summary.json`, `coverage-final.json`, `lcov.info`: saída instrumental.
- `testes-unitarios.log`, `cobertura.log`: saídas distintas das duas execuções.
- `inicial/`: os mesmos resultados antes da ampliação, incluindo a reprovação.
- `ci/`: evidência da execução remota.
- `verificacoes/`: controles complementares e diagnóstico de módulo não importado.
- `SHA256SUMS`: integridade dos arquivos preservados.

Sugestão de relato, a adaptar ao texto autoral:

> Na revisão pós-banca, a revisão `4d2544e` do EdgePy Viewer, identificada no
> manifesto como 0.3.0, foi avaliada com Vitest 4.1.11 e o provedor V8. Foram
> aprovados 181 testes em 45 arquivos de oito workspaces, incluindo 45 testes
> do núcleo. A coleta de 1º de dezembro de 2026 (UTC) mediu 100% de linhas
> (59/59), instruções (61/61), funções (25/25) e ramos (44/44) no código
> executável do core, atendendo ao limite operacionalizado de 90% em cada
> dimensão. Os resultados foram reproduzidos em integração contínua.

O uso de dados sintéticos e mocks em partes da suíte, o escopo restrito do
core e a ausência de validação clínica devem acompanhar a interpretação.
Esta rodada não mediu desempenho, cobertura dos demais pacotes, mutação ou
o funcionamento completo do visualizador em navegador.
