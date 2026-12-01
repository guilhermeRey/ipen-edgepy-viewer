# Contributing

Obrigado por contribuir com o EdgePy Viewer.

## Arquitetura

- Mantenha `packages/core` livre de React, DOM, browser, Cornerstone, PyScript, Pyodide, pixels e voxels.
- Coloque integração externa em portas e adapters.
- Preserve a direção de dependências entre domínio, aplicação e infraestrutura.
- Não adicione compatibilidade retroativa sem contrato externo ou dado persistido que a justifique.

## Verificação

Antes de abrir um pull request:

```bash
nvm use
npm ci
npm run typecheck
npm run test:unit
npm run test:coverage:core
npm run metrics:check
npm run verify-all
npm run docs:setup
npm run build
npm run docs:test
```

`nvm use` seleciona o Node fixado em `.nvmrc`; outro gerenciador pode instalar a
mesma versão. `test:unit` cobre os oito workspaces TypeScript, enquanto
`test:coverage:core` exige pelo menos 90% de linhas, instruções, funções e ramos
de todo o código executável em `packages/core/src/**/*.ts`. São excluídos apenas
testes `*.test.ts` e declarações `*.d.ts` desse escopo; módulos não importados
também entram no denominador. Os relatórios ficam em `coverage/core/`.

Mantenha os testes do core em Node, exercitando a API pública e seus resultados,
sem dependência de React, DOM, Cornerstone ou Pyodide. Veja os
[contratos exercitados e o protocolo de evidências](docs/testes-core.md).
Testes de adaptadores com mocks, testes de navegador e o benchmark de leitura
são verificações distintas.

`verify-all` continua executando somente lint, ciclos e duplicação. O comando
`npm run test` continua disponível para todos os workspaces, incluindo MkDocs;
a cobertura é executada separadamente. A CI guarda os relatórios de cobertura
como artefatos por 90 dias; evidências de uma entrega devem ser versionadas
com o commit efetivamente medido.

## Dados clínicos

Não commite dados de pacientes, identificadores DICOM reais, arquivos volumétricos, screenshots derivados de pacientes ou datasets restritos. Use somente valores sintéticos ou amostras com redistribuição documentada.

Leia `docs/data-policy.md` antes de adicionar fixtures ou mídia.

## Pull requests

- Explique a mudança de comportamento e a motivação.
- Identifique os pacotes e limites arquiteturais afetados.
- Inclua testes ou explique por que não se aplicam.
- Informe riscos clínicos, de privacidade, segurança e interoperabilidade.
- Não reduza thresholds nem amplie exclusões apenas para fazer gates passarem.

Ao contribuir, você concorda que sua contribuição será licenciada sob Apache License 2.0, conforme a seção 5 da licença.
