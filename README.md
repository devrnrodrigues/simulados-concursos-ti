# Simulados de Concursos de TI

Plataforma web frontend para estudo por provas anteriores de concursos públicos da área de Tecnologia da Informação e criação de simulados personalizados, com foco em cargos de instituições federais de ensino do Rio de Janeiro.

## Objetivo

O sistema reúne provas reais, gabaritos oficiais, editais, atribuições dos cargos e conteúdos programáticos em uma interface única, permitindo resolver avaliações no navegador com cronômetro, correção automática e acompanhamento de histórico sem necessidade de backend ou banco de dados externo.

## Funcionalidades principais

- **Catálogo e detalhes de provas:** consulta de provas cadastradas com informações de instituição, banca, edital, cargo, classe, nível, atribuições oficiais, conteúdo programático e acesso aos PDFs originais (caderno de questões, gabarito oficial e edital completo).
- **Simulador de provas originais:** resolução fiel das provas cadastradas com cronômetro, salvamento automático, interrupção, retomada, repetição com tentativas independentes e visualização de questões objetivas e discursivas.
- **Simulados personalizados:** criação de simulados com filtros por prova, banca e disciplina, sorteio aleatório de questões e exclusão automática de questões anuladas em novos simulados.
- **Correção e desempenho:** correção automática das questões objetivas conforme o gabarito e as regras da prova de origem, com histórico de tentativas, exclusão individual de resultados e painel de estatísticas.
- **Configurações e portabilidade:** seleção de tema (claro, escuro ou automático) e exportação/importação de backup em JSON dos dados armazenados no LocalStorage.

## Provas cadastradas

- **UFRJ:** Analista de Tecnologia da Informação (Sistemas), Edital 1.188/2025, banca SELECON.
- **UFRRJ:** Analista de Tecnologia da Informação (Sistemas), Edital 52/2026, banca UFRRJ.
- **UFF:** Técnico de Tecnologia da Informação, Edital 96/2025, banca COSEAC/UFF.
- **UFF:** Analista de Tecnologia da Informação (E-102), Edital 190/2022, banca COSEAC/UFF.
- **UFF:** Técnico em Tecnologia da Informação (D-209), Edital 190/2022, banca COSEAC/UFF.
- **CEFET/RJ:** Técnico de Tecnologia da Informação (Sistemas), Edital 03/2024, banca SELECON.
- **IFRJ:** Analista de Tecnologia da Informação, Edital 03/2022, banca SELECON.

## Tecnologias utilizadas

- React 19 e TypeScript
- Vite
- Tailwind CSS v4
- Zustand
- React Router DOM
- Lucide React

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

Todo o progresso do usuário, incluindo respostas, tentativas, simulados personalizados, resultados e configurações, é persistido localmente no navegador por meio do LocalStorage.
