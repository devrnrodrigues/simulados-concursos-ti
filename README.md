# Simulados de Concursos de TI

Plataforma web frontend para estudo por provas anteriores de concursos públicos da área de Tecnologia da Informação (foco em Desenvolvimento e Sistemas) e criação de simulados personalizados, direcionada a cargos de instituições federais de ensino do Rio de Janeiro.

Demo: https://simulados-concursos-ti.vercel.app/

## Objetivo

O sistema reúne provas reais, gabaritos oficiais, editais, atribuições dos cargos e conteúdos programáticos em uma interface única, permitindo resolver avaliações no navegador com cronômetro, correção automática, planejamento de pré-edital e acompanhamento de histórico sem necessidade de backend ou banco de dados externo.

## Funcionalidades principais

- **Catálogo e detalhes de provas:** consulta de provas cadastradas com busca e filtros persistentes por banca, instituição, nível, ano e formato. Exibe salário inicial, vagas por localidade e modalidade, datas e critérios de pontuação do edital, disciplinas e pesos com layout responsivo, atribuições oficiais, conteúdo programático e acesso aos PDFs originais (caderno de questões, gabarito oficial e edital completo).
- **Aba de Editais:** página dedicada para consulta rápida dos editais cadastrados, com busca por instituição, ano, número do edital, banca ou cargo, acesso direto ao download do PDF oficial e navegação para os detalhes de cada prova.
- **Aba de Conteúdos e pré-edital PCCTAE:** trilha pré-edital PCCTAE Nível E (Sistemas) definida como padrão, organização de tópicos eventuais e de pós-edital (com opção de ignorar eventuais no cálculo do progresso), checklist de estudos por tópico e subtópico em ciclo de três estados (Não iniciado, Estudando e Concluído), exibição de prioridade dos tópicos no popover informativo e no PDF do plano de estudos, aba de atribuições dos cargos, download do PDF de descrição de cargos do PCCTAE e comparador de compatibilidade entre provas por subtópico.
- **Simulador de provas originais:** cabeçalho fixo unificado durante a realização da prova, cronômetro, salvamento automático, interrupção, retomada, repetição com tentativas independentes, modal de confirmação, bloqueio de saída acidental, acesso ao PDF da questão, filtro de revisão e suporte a questões objetivas, discursivas e anuladas.
- **Simulados personalizados:** criação de simulados com busca, filtro por prova, banca, nível e ano, filtro opcional por tópicos do pré-edital, definição da quantidade de questões por tópico, sorteio aleatório sem repetição, exclusão automática de questões anuladas, persistência de rascunho e gestão de simulados salvos.
- **Correção e desempenho:** cálculo automático de pontuação e aprovação conforme as regras do edital de cada prova, gabarito das questões não acertadas oculto por padrão com botão individual para exibir a alternativa correta, histórico de tentativas, exclusão individual de resultados e painel de estatísticas.
- **Interface, navegação e portabilidade:** menu lateral fixo e responsivo, popover informativo renderizado via portal (modal no mobile e posicionamento dinâmico no desktop), persistência de rolagem e filtros entre páginas, seleção de tema (claro, escuro ou automático) e exportação/importação de backup em JSON dos dados armazenados no LocalStorage.

## Acervo de provas cadastradas

Atualmente o catálogo conta com **47 provas** de **8 instituições federais de ensino do Rio de Janeiro** e **9 bancas organizadoras**, somando **2.818 questões objetivas** (2.761 válidas e 57 anuladas) e **10 questões discursivas**.

| Instituição | Provas | Período dos editais | Bancas |
| --- | :---: | :---: | --- |
| UFRJ | 12 | 2012 a 2025 | PR-4/UFRJ, SELECON |
| UFRRJ | 5 | 2009 a 2026 | UFRRJ |
| UFF | 10 | 2011 a 2025 | COSEAC/UFF |
| CEFET/RJ | 3 | 2014 a 2024 | SELECON, Fundação Cesgranrio |
| IFRJ | 3 | 2015 a 2022 | SELECON, Fundação Bio-Rio |
| UNIRIO | 6 | 2014 a 2025 | Instituto AOCP, Fundação Cesgranrio, COSEA/UNIRIO |
| IFF | 2 | 2022 | Instituto AOCP |
| CPII | 6 | 2017 a 2023 | Banca Própria (CPII) |

## Tecnologias utilizadas

- React 19 e TypeScript
- Vite
- Tailwind CSS v4
- Zustand
- React Router DOM
- Lucide React

## Deploy

O projeto possui configuração em `vercel.json` com rewrite SPA para garantir o funcionamento correto das rotas do React Router na Vercel.

## Execução local

```bash
npm install
npm run dev
```

Para validar tipagem e gerar a build de produção:

```bash
npm run typecheck
npm run build
```

## Armazenamento

Todo o progresso do usuário, incluindo respostas, tentativas, rascunhos, simulados personalizados, checklist de estudos, resultados, filtros e configurações, é persistido localmente no navegador por meio do LocalStorage.
