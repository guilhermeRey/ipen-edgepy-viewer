# EdgePy Viewer

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

Visualizador web React/TypeScript para estudos DICOM, SPECT/PET, CT, máscaras, RTSTRUCT e mapas de dose MHD/RAW, com processamento Python local por PyScript/Pyodide.

Este repositório apresenta uma versão preliminar do software desenvolvido no contexto do Mestrado Profissional em Tecnologia das Radiações em Ciências da Saúde do IPEN. A aplicação é experimental e não deve ser usada automaticamente para diagnóstico ou decisão clínica.

## Versão publicada

A versão atual é **[v0.3.0](https://github.com/guilhermeRey/ipen-edgepy-viewer/releases/tag/v0.3.0)**. Ela acrescenta seleção retangular de ROI diretamente no viewport por `beginRectangularRoi()`, implementada no adaptador Cornerstone. Consulte as [notas da release](docs/release-0.3.0.md).

A primeira publicação pública foi extraída da versão implantada em [app.edgepy.dev](https://app.edgepy.dev), correspondente ao commit `a253423bf7d84b43b498a5e4acf69d0691a1de57` do repositório de desenvolvimento original.

O código funcional do viewer foi preservado. A distribuição pública usa histórico novo e exclui dados clínicos, mídia derivada de pacientes, artefatos internos e binários gerados sem documentação de redistribuição.

## Recursos

- Importação local de estudos DICOM e arquivos `.IMA`.
- Renderização de CT e imagens funcionais com Cornerstone.
- Máscaras, contornos RTSTRUCT e overlays de dose MHD/RAW.
- Integração hosted para aplicações Django ou outros hosts web.
- Painel de agentes Python executados no navegador.
- PyScript Lab com editor, exemplos, controle de worker e overlay 2D temporário.
- Layouts lateral, inferior e tela cheia para o editor.
- Processamento de pixels e voxels no cliente, sem backend Python obrigatório.
- API de seleção retangular no viewport para painéis de histograma e outras análises de regiões.

## Arquitetura

```text
apps/
  viewer-demo/          aplicação Vite/React e entrada hosted
  docs-site/            documentação MkDocs
packages/
  core/                 domínio clínico e casos de uso puros
  worker-runtime/       contratos de execução em Web Workers
  dicom/                leitura, inventário e adaptação DICOM
  renderer-cornerstone/ adapter de renderização Cornerstone
  react-viewer/         composição React do viewer
  design-system/        estilos e tokens visuais
  pyodide-agents/       runtime PyScript/Pyodide e agentes
  host-integration/     contratos para hosts e Django
```

`packages/core` deve permanecer independente de React, DOM, browser, Cornerstone, PyScript, Pyodide, pixels e voxels. Integrações externas entram por portas e adapters.

## Requisitos

- Node.js **24.23.0**, fixado em `.nvmrc` e usado na CI.
- npm **11.21.3**, distribuído com essa versão do Node.
- Python 3 para construir a documentação MkDocs.
- Navegador moderno com Web Workers e WebAssembly.

## Executar localmente

```bash
npm ci
npm run dev
```

Abra `http://localhost:5173`.

## Qualidade e testes

```bash
npm run typecheck
npm run test:unit
npm run test:coverage:core
npm run metrics:check
npm run verify-all
npm run build
```

`verify-all` executa lint, detecção de dependências circulares e orçamento de duplicação. Os limites de métricas ficam em `software-metrics.config.json` e `.jscpd.json`.

`test:unit` executa os oito workspaces de testes TypeScript. `test:coverage:core`
mede somente `packages/core/src/**/*.ts` com Vitest/V8, incluindo módulos não
importados pelos testes e excluindo `*.test.ts` e declarações `*.d.ts`. O limite
é **90% em cada dimensão: linhas, instruções, funções e ramos**. Qualquer
dimensão abaixo do limite faz o comando falhar.

A versão **0.3.0** reúne **181 testes aprovados em 45 arquivos**, incluindo
**45 testes do core**, com **100% de cobertura nas quatro dimensões**.
Os resultados e os arquivos de evidência estão no
[relatório de testes](docs/evidencias/testes-2026-12-01/relatorio.md).

Os relatórios HTML, JSON e LCOV ficam em `coverage/core/` (abra
`coverage/core/index.html`). O workflow
[Unit tests and core coverage](.github/workflows/unit-tests.yml) executa
tipagem, os oito workspaces e cobertura em `push`, `pull_request` e execução
manual, publicando os relatórios por 90 dias, inclusive se a cobertura falhar.
Consulte os [contratos, limites e reprodução da evidência](docs/testes-core.md).

`npm run test` continua executando todos os workspaces, inclusive a documentação
MkDocs, que requer `npm run docs:setup`. Os testes dos adaptadores usam
substitutos de APIs externas; não equivalem a uma execução completa no navegador
ou ao benchmark de leitura/decodificação. A cobertura tem comando próprio e
não integra `verify-all`.

## Build hosted

```bash
npm run package:hosted
```

Os assets estáticos são gerados em:

```text
apps/viewer-demo/dist-hosted/clinical-viewer/
```

Copie essa pasta para o static root do sistema host. O build inclui o bundle IIFE, CSS, workers e agentes Python. Consulte [Como integrar com Django](apps/docs-site/docs/how-to/integrar-django.md).

## PyScript Lab

O painel `Agents` executa Python localmente com PyScript 2026.7.2 e Pyodide 0.28.3. O editor recebe o contexto do estudo, o slice ativo e, mediante opção explícita, o volume de dose visível.

Consulte [Como usar o editor PyScript](apps/docs-site/docs/how-to/usar-pyscript.md) para os objetos disponíveis, exemplos e requisitos de CSP.

## Documentação

### Extensões e seleção de ROI

O handle público oferece `getCurrentImageData()` e, desde a v0.3.0, `beginRectangularRoi()`. Painéis podem receber as coordenadas da seleção sem acessar os objetos internos do Cornerstone. Consulte o [contrato e ciclo de vida da ROI](apps/docs-site/docs/how-to/selecionar-roi.md) e a trilha [Criando seu componente](https://docs.edgepy.dev/how-to/componentes/comece-aqui/).

### Reprodução do teste quantitativo

O pacote [PyScript × Cornerstone](benchmarks/pyscript-cornerstone/README.md) baixa a série pública de objeto simulador do TCIA, confere os pixels e executa o teste de leitura/decodificação no navegador. Requer Python 3.11, Node.js 22.12 ou superior e Chrome/Chromium:

```bash
python3.11 benchmarks/pyscript-cornerstone/reproduce.py
```

As dependências do teste são instaladas em seu próprio diretório. Cada execução produz novos registros e gráficos; consulte o README do pacote para o protocolo, as versões e a procedência dos dados.

### Documentação da aplicação

```bash
npm run docs:setup
npm run docs:dev
```

A documentação fica em `apps/docs-site/docs/`. Para validar o build estático:

```bash
npm run docs:test
```

## Dados clínicos e privacidade

Dados DICOM, identificadores, mapas de dose, máscaras, screenshots e datasets derivados de pacientes não fazem parte deste repositório nem da licença do código, salvo declaração escrita específica.

Leia a [política de dados](docs/data-policy.md) antes de contribuir. Exemplos e testes públicos devem usar somente dados sintéticos ou explicitamente redistribuíveis.

O modo padrão usa recursos externos para fontes, PyScript e Pyodide. Instalações com requisitos estritos de privacidade devem hospedar esses recursos em origem controlada e revisar CSP, telemetria de rede e logs do navegador.

## Segurança

Não publique vulnerabilidades ou dados clínicos em issues públicas. Consulte [SECURITY.md](SECURITY.md).

## Licença

O código-fonte e a documentação autoral deste repositório são disponibilizados sob a [Apache License 2.0](LICENSE). Veja também [NOTICE](NOTICE) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

A licença não concede direitos sobre marcas e não cobre datasets clínicos ou conteúdo de terceiros sem indicação expressa.

## Autoria

Desenvolvido por Guilherme Policicio Rey no contexto do Mestrado Profissional em Tecnologia das Radiações em Ciências da Saúde do IPEN, sob orientação do Prof. Dr. Orlando Rodrigues Junior.
