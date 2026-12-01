# Testes e cobertura do core

## Escopo do RNF2 pós-banca

O RNF2 da dissertação prevê testes unitários no core com 90% de cobertura.
Esta revisão pós-banca operacionaliza o limite como **pelo menos 90% em cada
uma das quatro dimensões**: linhas, instruções, funções e ramos. Esse controle
é uma nova medição; não comprova retroativamente o percentual referido na defesa.

- Ambiente de reprodução: Node **24.23.0** e npm **11.21.3**; use `.nvmrc`.
- Vitest e `@vitest/coverage-v8`: **4.1.11**, reinstalados pelo lockfile.
- Ambiente dos testes: Node, sem navegador.
- Configuração: [`packages/core/vitest.config.ts`](../packages/core/vitest.config.ts).
- Inclusão: `src/**/*.ts`, relativa a `packages/core`, inclusive módulos que
  nenhum teste importa.
- Exclusões explícitas: `src/**/*.test.ts` e `src/**/*.d.ts`.
- Interfaces e tipos TypeScript não geram instruções executáveis.
- O limite é global para o core; não mede a cobertura do monorepo inteiro.

## Contratos exercitados

Os testes usam dados sintéticos e as funções públicas. Estas regras documentam
o comportamento existente nesta revisão; a ampliação da suíte não altera o
código de produção.

| API / comportamento | Regra |
|---|---|
| `assembleClinicalStudy` | Coleções omitidas viram listas vazias. Copia as listas recebidas, preservando seus elementos; não realiza cópia profunda. |
| Identificação de scans | Remove espaços externos e normaliza identificadores `scan` numéricos, como `SCAN 002` → `Scan2`. Identificadores personalizados preservam a grafia. Agrupa sem distinguir caixa, conservando a primeira grafia. |
| Scan de uma série | Usa `scanId`, depois um identificador numérico no rótulo, depois `Study`. Um `scanId` explicitamente em branco normaliza para `Study`. |
| Papéis de série | A primeira série `base` e a primeira `functional` de cada scan são selecionadas. Séries `dose` e `unknown` continuam na coleção, sem ocupar esses papéis. |
| Associação de overlay | Precedência: `scanId` explícito → `scanId` explícito da série-alvo encontrada → identificador no rótulo do overlay. A associação ao alvo não infere seu scan a partir do rótulo da série. |
| Overlay sem destino | Associa-se a todos os scans existentes no momento em que é processado. Sem scans, fica apenas na coleção do estudo. Não se associa retroativamente a um scan criado por um overlay posterior. |
| Duplicação | As referências de overlays em cada scan são únicas. A montagem em lote preserva as listas recebidas, inclusive entradas repetidas; não deduplica essas listas por UID. |
| Atualizações | `addSeries` e `addOverlay` substituem por UID, preservam os demais itens, colocam a atualização no fim da lista e recalculam as associações sem alterar o estudo anterior. A seleção da primeira série por papel considera essa nova ordem. |
| `addScan` | Substitui pelo identificador exato, preserva os outros scans e acrescenta a atualização ao fim. Não normaliza identificadores nem recalcula séries/overlays. |
| Ordenação de scans montados | Compara primeiro o componente numérico; em empate, o rótulo. Identificadores sem números vêm depois dos numéricos. Os testes de empate usam rótulos ASCII. |
| Snapshot do plano de controle | Sem base: `empty`; base sem camadas: `base-only`; base com funcional/overlays: `planned-overlays`. As camadas e seus papéis permanecem descritos mesmo sem base. |
| Índices e contagens do snapshot | Preserva inteiros, inclusive zero e negativos; descarta frações, `NaN`, infinitos e ausência. É sanitização de tipo, não validação de faixa. O chamador deve fornecer índices/contagens adequados ao volume. |

Qualquer futura mudança dessas regras deve ser acompanhada de uma decisão de
contrato e atualização dos testes. A cobertura de 100%, quando obtida, não
demonstra ausência de defeitos nem validação clínica.

## Comandos

Na raiz do repositório:

```bash
nvm use
npm ci
npm run typecheck
npm run test:unit
npm run test:coverage:core
```

`test:unit` executa core, worker-runtime, dicom, renderer-cornerstone,
pyodide-agents, host-integration, react-viewer e viewer-demo. A execução de
cobertura repete somente os testes do core: **não somar essa repetição ao total**.

Os adaptadores usam também mocks de APIs externas. O benchmark
[`pyscript-cornerstone`](../benchmarks/pyscript-cornerstone/README.md), o fluxo real
do visualizador no navegador e o build MkDocs possuem escopos próprios.
`verify-all` continua sendo lint, ciclos e duplicação.

## Relatórios e evidência de uma versão

O comando de cobertura produz HTML, JSON, JSON summary e LCOV em
`coverage/core/`. Para acrescentar os resultados estruturados dos testes:

```bash
npm run test:coverage --workspace=@pycom-next/core -- \
  --reporter=default --reporter=json \
  --outputFile=../../coverage/core/tests.json
```

1. Fixar o commit com código, testes, configuração e lockfile.
2. Executar os comandos sobre esse commit, registrando data/hora com fuso,
   sistema/arquitetura, versões e códigos de saída.
3. Guardar `tests.json` e o log separado de `test:unit` em
   `docs/evidencias/testes-AAAA-MM-DD/`. O JSON desta execução inclui
   `coverageMap`, com a cobertura detalhada; dispensa versionar também JSON
   de cobertura, LCOV e HTML. Consolidar ambiente, comandos, códigos de saída,
   commits e hashes do lockfile/configuração em `relatorio.md`.
4. Identificar o commit medido no relatório. O commit posterior que adiciona
   apenas a evidência não modifica a identidade do código testado.
5. Comparar a medição inicial e final com a mesma configuração e provedor,
   preservando em `inicial/` os dois arquivos brutos da primeira coleta.
   Registrar também a falha inicial de cobertura, se ocorrer.
6. Gerar `SHA256SUMS` para conferir os cinco arquivos preservados.

O [registro de 01/12/2026](evidencias/testes-2026-12-01/relatorio.md) usa esse
conjunto mínimo de seis arquivos.

`coverage/` permanece ignorada pelo Git. Os arquivos selecionados em
`docs/evidencias/` preservam a evidência da entrega independentemente da retenção
temporária dos artefatos da CI.

## Integração contínua

O [workflow](../.github/workflows/unit-tests.yml) roda em `push`, `pull_request`
e acionamento manual. Usa Ubuntu 24.04, o Node de `.nvmrc`, `npm ci`, tipagem,
os oito workspaces e cobertura do core. A falha de testes ou cobertura reprova
o job. Quando a etapa de cobertura é executada, seus relatórios são enviados
como artefato mesmo se ela falhar; a retenção é de 90 dias.

Uma evidência de CI deve citar a execução efetiva, seu commit e os resultados
consultáveis. Criar o workflow, isoladamente, não é evidência de execução.
