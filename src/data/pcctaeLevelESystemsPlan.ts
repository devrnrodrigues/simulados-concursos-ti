export type StudyPriorityTier = 'P1' | 'P2' | 'P3' | 'P4';

export interface PcctaeSubtopic {
  id: string;
  title: string;
  infoTitle?: string;
  infoBadge?: string;
  infoItems?: string[];
}

export interface PcctaeTopic {
  key: string;
  title: string;
  priority: StudyPriorityTier;
  recurrenceBadge: string;
  infoTitle: string;
  infoItems: string[];
  subtopics: PcctaeSubtopic[];
}

export interface PcctaeDiscipline {
  id: string;
  title: string;
  category: 'specific' | 'basic';
  priority: StudyPriorityTier;
  weeklyShareLabel: string;
  recurrenceBadge: string;
  infoTitle: string;
  infoItems: string[];
  topics: PcctaeTopic[];
}

export const PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES: PcctaeDiscipline[] = [
  {
    id: 'programacao-oo-estruturas-web',
    title: 'Programação, Orientação a Objetos, Estruturas de Dados e Web',
    category: 'specific',
    priority: 'P1',
    weeklyShareLabel: '25% do tempo semanal',
    recurrenceBadge: '18/18 Classe E · 100%',
    infoTitle: 'Recorrência e Estratégia: Programação e Web',
    infoItems: [
      'Presente em 100% das provas de Nível E (18/18) e 100% das provas de Sistemas/Desenvolvimento (6/6).',
      'POO e Estruturas de Dados lideram a cobrança prática; em Desenvolvimento Web, HTML5/CSS3 e APIs REST/JSON são o núcleo.',
      'Sugestão de carga: 25% do tempo semanal (5h/sem em uma rotina de 20h).',
    ],
    topics: [
      {
        key: 'pcctae-e-poo',
        title: 'Programação Orientada a Objetos (POO)',
        priority: 'P1',
        recurrenceBadge: '38/39 provas · 17/18 E · 6/6 Sist.',
        infoTitle: 'Recorrência: Orientação a Objetos',
        infoItems: [
          'Assunto de TI nº 1 em recorrência geral: 38/39 provas (97,4%), 17/18 Classe E (94,4%) e 6/6 E-Sistemas (100,0%).',
          '59 questões no acervo (33 em provas Classe E).',
          'Foco das bancas: diferença entre abstração e encapsulamento, sobrecarga vs. sobrescrita, polimorfismo dinâmico, classes abstratas vs. interfaces e associação/agregação/composição.',
        ],
        subtopics: [
          {
            id: 'pilares-poo',
            title: 'Pilares da POO: Abstração, Encapsulamento, Herança e Polimorfismo',
            infoTitle: 'O que mais cai',
            infoItems: [
              'Questões conceituais e trechos de código em Java/PHP pedindo para identificar o pilar aplicado ou o resultado de ligação tardia (dynamic dispatch).',
            ],
          },
          {
            id: 'classes-interfaces',
            title: 'Classes Abstratas, Interfaces, Modificadores de Acesso e Membros Estáticos',
          },
          {
            id: 'polimorfismo-sobrecarga',
            title: 'Sobrecarga (Overloading) vs. Sobrescrita (Overriding) e Ligação Dinâmica',
          },
          {
            id: 'relacionamentos-objetos',
            title: 'Associação, Agregação, Composição e Coesão/Acoplamento',
          },
        ],
      },
      {
        key: 'pcctae-e-estruturas-dados',
        title: 'Estruturas de Dados, Algoritmos e Complexidade',
        priority: 'P1',
        recurrenceBadge: '36/39 provas · 16/18 E · 6/6 Sist.',
        infoTitle: 'Recorrência: Estruturas de Dados e Algoritmos',
        infoItems: [
          'Presente em 36/39 provas (92,3%), 16/18 Classe E (88,9%) e 6/6 E-Sistemas (100,0%).',
          '69 questões objetivas no acervo (33 em Classe E) e tema recorrente em provas técnicas da PR-4/UFRJ e SELECON.',
          'Priorize percursos em árvores binárias (pré-ordem, em-ordem, pós-ordem), pilhas/filas, grafos (BFS/DFS) e complexidade Big-O de ordenação.',
        ],
        subtopics: [
          {
            id: 'lineares-listas-pilhas-filas',
            title: 'Listas (Estáticas, Encadeadas, Duplamente Encadeadas), Pilhas (LIFO) e Filas (FIFO)',
          },
          {
            id: 'arvores-binarias-bst-avl',
            title: 'Árvores Binárias, Árvores Binárias de Busca (BST), AVL e Percursos (Pré, Em e Pós-ordem)',
            infoTitle: 'Dica de prova',
            infoItems: [
              'A PR-4/UFRJ cobra frequentemente reconstrução ou leitura de percursos em árvores binárias e propriedades de balanceamento.',
            ],
          },
          {
            id: 'grafos-tabelas-hash',
            title: 'Grafos (Representação, Busca em Largura e Profundidade) e Tabelas Hash (Colisões)',
          },
          {
            id: 'ordenacao-busca-big-o',
            title: 'Algoritmos de Busca e Ordenação (QuickSort, MergeSort, HeapSort, Busca Binária) e Notação Big-O',
          },
        ],
      },
      {
        key: 'pcctae-e-html-css',
        title: 'HTML5, CSS3 e Desenvolvimento Web Responsivo',
        priority: 'P1',
        recurrenceBadge: '32/39 provas · 14/18 E · 5/6 Sist.',
        infoTitle: 'Recorrência: HTML5 e CSS3',
        infoItems: [
          'Presente em 32/39 provas (82,1%), 14/18 Classe E (77,8%) e 5/6 E-Sistemas (83,3%).',
          'As bancas cobram tags semânticas do HTML5, seletores/especificidade CSS, Flexbox/Grid, Media Queries e atributos de acessibilidade (ARIA).',
        ],
        subtopics: [
          {
            id: 'html5-semantico-dom',
            title: 'HTML5 Semântico, Formulários, APIs Web (LocalStorage/SessionStorage) e Árvore DOM',
          },
          {
            id: 'css3-layout-responsivo',
            title: 'CSS3: Box Model, Especificidade, Flexbox, CSS Grid e Media Queries',
          },
        ],
      },
      {
        key: 'pcctae-e-webservices-apis',
        title: 'Web Services, APIs RESTful, SOAP, JSON e XML',
        priority: 'P2',
        recurrenceBadge: '30/39 provas · 12/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: Web Services e APIs',
        infoItems: [
          'Presente em 30/39 provas (76,9%) e 12/18 Classe E (66,7%), com 36 questões no acervo.',
          'Foco em princípios REST (verbos HTTP, idempotência, códigos de status 2xx/4xx/5xx), JSON vs. XML/XSD e padrões SOAP/WSDL/WS-*.',
        ],
        subtopics: [
          {
            id: 'rest-http-status',
            title: 'Arquitetura REST / RESTful: Recursos, Verbos HTTP (GET, POST, PUT, PATCH, DELETE) e Status Codes',
            infoTitle: 'Ponto clássico de prova',
            infoItems: [
              'Idempotência (PUT vs. POST) e distinção entre códigos 401 Unauthorized, 403 Forbidden, 404 Not Found e 409 Conflict.',
            ],
          },
          {
            id: 'json-xml-openapi',
            title: 'Serialização e Contratos: JSON, XML, XML Schema (XSD), XSLT e OpenAPI/Swagger',
          },
          {
            id: 'soap-wsdl-ws',
            title: 'Web Services SOAP, WSDL, UDDI e Padrões WS-* (WS-Security, WS-BPEL)',
          },
        ],
      },
      {
        key: 'pcctae-e-compiladores-paradigmas',
        title: 'Compiladores, Autômatos e Paradigmas de Linguagens',
        priority: 'P3',
        recurrenceBadge: '14/39 provas · 7/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: Compiladores e Paradigmas',
        infoItems: [
          'Presente em 7/18 Classe E (38,9%), mas sobe para 4/6 (66,7%) nas provas focadas em Sistemas/Desenvolvimento.',
          'Foco em etapas da compilação (léxica, sintática, semântica, geração de código) e comparação entre paradigmas (imperativo, funcional, lógico, OO).',
        ],
        subtopics: [
          {
            id: 'etapas-compilacao',
            title: 'Fases do Compilador: Análise Léxica, Sintática, Semântica, Otimização e Geração de Código',
          },
          {
            id: 'paradigmas-linguagens',
            title: 'Paradigmas de Programação: Imperativo, Declarativo, Funcional, Lógico e Orientado a Objetos',
          },
        ],
      },
    ],
  },
  {
    id: 'engenharia-software-arquitetura',
    title: 'Engenharia de Software e Arquitetura',
    category: 'specific',
    priority: 'P1',
    weeklyShareLabel: '20% do tempo semanal',
    recurrenceBadge: '18/18 Classe E · 100%',
    infoTitle: 'Recorrência e Estratégia: Engenharia de Software',
    infoItems: [
      'Disciplina âncora de Analista de Sistemas: Processos (94,4% E), Requisitos (83,3% E), Ágil (83,3% E), Padrões/Arquitetura (77,8% E) e Testes (72,2% E).',
      'Também foi tema de questão discursiva na SELECON/UFRJ 1188/2025 (Análise de Requisitos).',
      'Sugestão de carga: 20% do tempo semanal (4h/sem em uma rotina de 20h).',
    ],
    topics: [
      {
        key: 'pcctae-e-processos-ciclo-vida',
        title: 'Processos de Software e Modelos de Ciclo de Vida',
        priority: 'P1',
        recurrenceBadge: '23/39 provas · 17/18 E · 5/6 Sist.',
        infoTitle: 'Recorrência: Processos e Ciclos de Vida',
        infoItems: [
          'Presente em 17/18 provas Classe E (94,4%) e 5/6 E-Sistemas (83,3%).',
          'As bancas comparam Cascata, Espiral (análise de riscos), Prototipação, Incremental e RUP (fases: Concepção, Elaboração, Construção e Transição).',
        ],
        subtopics: [
          {
            id: 'modelos-tradicionais',
            title: 'Modelo Cascata, Incremental, Evolucionário, Prototipação e Modelo Espiral de Boehm',
          },
          {
            id: 'rup-fases-disciplinas',
            title: 'Processo Unificado (RUP): Fases (Concepção, Elaboração, Construção, Transição) e Disciplinas',
          },
        ],
      },
      {
        key: 'pcctae-e-requisitos',
        title: 'Engenharia de Requisitos',
        priority: 'P1',
        recurrenceBadge: '32/39 provas · 15/18 E · 5/6 Sist.',
        infoTitle: 'Recorrência: Engenharia de Requisitos',
        infoItems: [
          'Maior volume de questões de Engenharia de Software na Classe E: 43 questões em 15/18 provas (83,3%).',
          'Cobrança intensa em Requisitos Funcionais vs. Não Funcionais, técnicas de elicitação, rastreabilidade e validação.',
        ],
        subtopics: [
          {
            id: 'classificacao-requisitos',
            title: 'Requisitos Funcionais, Não Funcionais (Qualidade/Restrição) e Regras de Negócio',
          },
          {
            id: 'elicitacao-analise',
            title: 'Técnicas de Elicitação (Entrevistas, Workshops, JAD, Prototipação, Brainstorming, Etnografia)',
          },
          {
            id: 'especificacao-rastreabilidade',
            title: 'Especificação (Casos de Uso, Histórias de Usuário, Critérios de Aceite) e Rastreabilidade',
          },
        ],
      },
      {
        key: 'pcctae-e-ageis',
        title: 'Metodologias Ágeis (Scrum, Kanban, XP)',
        priority: 'P1',
        recurrenceBadge: '24/39 provas · 15/18 E · 5/6 Sist.',
        infoTitle: 'Recorrência: Metodologias Ágeis',
        infoItems: [
          'Presente em 15/18 Classe E (83,3%) e 5/6 E-Sistemas (83,3%), com 24 questões na Classe E.',
          'Domine os 3 pilares do Scrum, papéis (PO, Scrum Master, Developers), eventos (time-box) e artefatos (Product/Sprint Backlog, Incremento).',
        ],
        subtopics: [
          {
            id: 'manifesto-agil',
            title: 'Manifesto Ágil: 4 Valores e 12 Princípios',
          },
          {
            id: 'scrum-completo',
            title: 'Scrum: Pilares Empíricos (Transparência, Inspeção, Adaptação), Papéis, Eventos e Artefatos',
            infoTitle: 'Detalhe importante',
            infoItems: [
              'Atenção às atualizações do Scrum Guide 2020 (Developers no lugar de Development Team, Compromissos: Meta do Produto, Meta da Sprint e Definition of Done).',
            ],
          },
          {
            id: 'kanban-xp',
            title: 'Kanban (WIP, Lead Time, Cycle Time) e Extreme Programming (XP: Pair Programming, Refatoração, Entregas Curtas)',
          },
        ],
      },
      {
        key: 'pcctae-e-padroes-arquitetura',
        title: 'Padrões de Projeto e Arquitetura de Software',
        priority: 'P1',
        recurrenceBadge: '25/39 provas · 14/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: Padrões e Arquitetura',
        infoItems: [
          'Presente em 14/18 Classe E (77,8%) e 4/6 E-Sistemas (66,7%).',
          'Padrões GoF (Singleton, Factory, Builder, Adapter, Decorator, Facade, Observer, Strategy) e princípios SOLID são campeões absolutos.',
        ],
        subtopics: [
          {
            id: 'solid-grasp',
            title: 'Princípios SOLID (SRP, OCP, LSP, ISP, DIP) e Padrões GRASP',
          },
          {
            id: 'gof-criacionais-estruturais-comportamentais',
            title: 'Padrões GoF: Criacionais, Estruturais e Comportamentais',
            infoTitle: 'Os mais cobrados',
            infoItems: [
              'Criacionais: Singleton, Factory Method, Abstract Factory, Builder. Estruturais: Adapter, Facade, Decorator, Proxy. Comportamentais: Observer, Strategy, Command, Template Method.',
            ],
          },
          {
            id: 'arquitetura-mvc-soa-microsservicos',
            title: 'Estilos Arquiteturais: Camadas, MVC, SOA, Microsserviços, Event-Driven e Clean Architecture',
          },
        ],
      },
      {
        key: 'pcctae-e-testes-software',
        title: 'Testes de Software, Verificação e Validação',
        priority: 'P2',
        recurrenceBadge: '19/39 provas · 13/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: Testes de Software',
        infoItems: [
          'Presente em 13/18 Classe E (72,2%) e 4/6 E-Sistemas (66,7%).',
          'Foco em níveis de teste (Unitário, Integração, Sistema, Aceitação), técnicas Caixa-Branca (cobertura de caminhos/ramos) vs. Caixa-Preta (partição de equivalência, análise de valor limite) e TDD/BDD.',
        ],
        subtopics: [
          {
            id: 'niveis-tipos-teste',
            title: 'Níveis (Unitário, Integração, Sistema, Aceitação) e Tipos (Regressão, Fumaça, Carga, Estresse)',
          },
          {
            id: 'tecnicas-caixa-branca-preta',
            title: 'Técnicas Caixa-Branca (Cobertura, Complexidade Ciclomática) e Caixa-Preta (Equivalência, Valor Limite)',
          },
          {
            id: 'tdd-bdd-automacao',
            title: 'TDD (Red-Green-Refactor), BDD, Mocks/Stubs e Automação de Testes',
          },
        ],
      },
      {
        key: 'pcctae-e-uml',
        title: 'UML e Modelagem Orientada a Objetos',
        priority: 'P2',
        recurrenceBadge: '24/39 provas · 12/18 E · 1/6 Sist.',
        infoTitle: 'Recorrência: UML',
        infoItems: [
          'Presente em 12/18 Classe E (66,7%), com 23 questões na Classe E (48 no acervo total).',
          'Diagramas estruturais (Classes, Componentes, Implantação) e comportamentais (Casos de Uso, Sequência, Atividades, Máquinas de Estado).',
        ],
        subtopics: [
          {
            id: 'uml-estruturais',
            title: 'Diagramas Estruturais: Classes (Multiplicidade, Navegabilidade, Estereótipos), Objetos, Componentes e Implantação',
          },
          {
            id: 'uml-comportamentais',
            title: 'Diagramas Comportamentais: Casos de Uso (include/extend), Sequência, Atividades e Estados',
          },
        ],
      },
      {
        key: 'pcctae-e-gerencia-projetos',
        title: 'Gerência de Projetos de Software (PMBOK)',
        priority: 'P2',
        recurrenceBadge: '23/39 provas · 14/18 E · 3/6 Sist.',
        infoTitle: 'Recorrência: Gerência de Projetos',
        infoItems: [
          'Presente em 14/18 Classe E (77,8%) e 3/6 E-Sistemas (50,0%).',
          'Foco em EAP/WBS, Caminho Crítico (CPM/PERT), gestão de riscos, análise de valor agregado (EVA) e grupos de processos.',
        ],
        subtopics: [
          {
            id: 'pmbok-escopo-cronograma',
            title: 'Escopo (EAP/WBS), Cronograma (PERT/CPM, Caminho Crítico, Folga) e Custos (Valor Agregado)',
          },
          {
            id: 'pmbok-riscos-qualidade',
            title: 'Gestão de Riscos, Partes Interessadas e Ciclos Preditivo vs. Adaptativo (PMBOK 6/7)',
          },
        ],
      },
      {
        key: 'pcctae-e-devops-git-containers',
        title: 'Versionamento, CI/CD, DevOps e Containers',
        priority: 'P2',
        recurrenceBadge: '18/39 provas · 9/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: Git, DevOps e Containers',
        infoItems: [
          'Tendência forte nas provas recentes de Nível E Sistemas (4/6 = 66,7%, como UFRJ 490/2023 e SELECON/UFRJ 2025).',
          'Domine fluxo Git (merge vs. rebase, cherry-pick, stash, branches), pipelines CI/CD e conceitos de Docker/Kubernetes.',
        ],
        subtopics: [
          {
            id: 'git-controle-versao',
            title: 'Controle de Versão Distribuído (Git): Branching, Merge, Rebase, Cherry-pick e GitFlow',
          },
          {
            id: 'cicd-docker-kubernetes',
            title: 'DevOps, Integração/Entrega Contínua (CI/CD), Containers (Docker/Dockerfile) e Orquestração (Kubernetes)',
          },
        ],
      },
    ],
  },
  {
    id: 'banco-de-dados',
    title: 'Banco de Dados',
    category: 'specific',
    priority: 'P1',
    weeklyShareLabel: '15% do tempo semanal',
    recurrenceBadge: '18/18 Classe E · 100%',
    infoTitle: 'Recorrência e Estratégia: Banco de Dados',
    infoItems: [
      'Disciplina universal em Sistemas: SQL (94,4% E / 100% E-Sistemas), Modelagem ER (77,8% E / 100% E-Sistemas), SGBDs (83,3% E) e ACID/Transações (77,8% E).',
      'Foi tema de questão discursiva na SELECON/UFRJ 1188/2025 (Diagrama ER e MySQL).',
      'Sugestão de carga: 15% do tempo semanal (3h/sem em uma rotina de 20h).',
    ],
    topics: [
      {
        key: 'pcctae-e-sql',
        title: 'Linguagem SQL (DDL, DML, DQL, DCL, DTL)',
        priority: 'P1',
        recurrenceBadge: '37/39 provas · 17/18 E · 6/6 Sist.',
        infoTitle: 'Recorrência: SQL',
        infoItems: [
          '92 questões objetivas no acervo (34 em Classe E), maior volume de questões dentro de Banco de Dados.',
          'Atenção especial a JOINs (INNER, LEFT, RIGHT, FULL), GROUP BY + HAVING, subconsultas, lógica de 3 valores (NULL), Views (materializadas) e Triggers.',
        ],
        subtopics: [
          {
            id: 'sql-ddl-dml-dql',
            title: 'Comandos DDL (CREATE/ALTER/DROP), DML (INSERT/UPDATE/DELETE) e DQL (SELECT, WHERE, ORDER BY)',
          },
          {
            id: 'sql-joins-agregacoes',
            title: 'JOINs (INNER, LEFT, RIGHT, FULL, CROSS), GROUP BY, HAVING, Subconsultas e Lógica de 3 Valores (NULL)',
          },
          {
            id: 'sql-views-triggers-procedures',
            title: 'Views (Comuns e Materializadas), Índices, Triggers, Stored Procedures e Funções de Janela',
          },
        ],
      },
      {
        key: 'pcctae-e-modelagem-er',
        title: 'Modelagem Conceitual (ER/MER) e Projeto Relacional',
        priority: 'P1',
        recurrenceBadge: '33/39 provas · 14/18 E · 6/6 Sist.',
        infoTitle: 'Recorrência: Modelagem ER e Relacional',
        infoItems: [
          'Presente em 100% das provas Nível E Sistemas (6/6) e 77,8% da Classe E (14/18).',
          'As bancas cobram conversão de MER para tabelas relacionais, cardinalidades (1:1, 1:N, N:N), entidades fracas, especialização/generalização e integridade referencial.',
        ],
        subtopics: [
          {
            id: 'mer-entidades-cardinalidade',
            title: 'Entidades Fortes e Fracas, Atributos (Compostos/Multivalorados), Relacionamentos e Cardinalidade',
          },
          {
            id: 'modelo-relacional-chaves',
            title: 'Mapeamento ER → Relacional, Chaves (Primária, Estrangeira, Candidata, Alternativa) e Integridade Referencial',
          },
        ],
      },
      {
        key: 'pcctae-e-sgbds',
        title: 'SGBDs Específicos (PostgreSQL, MySQL, Oracle, SQL Server)',
        priority: 'P1',
        recurrenceBadge: '32/39 provas · 15/18 E · 5/6 Sist.',
        infoTitle: 'Recorrência: SGBDs Específicos',
        infoItems: [
          'Presente em 15/18 Classe E (83,3%) e 5/6 E-Sistemas (83,3%), com 68 questões no acervo.',
          'PostgreSQL e MySQL são os SGBDs mais recorrentes nas universidades federais (UFRJ, UFF, UNIRIO, UFRRJ).',
        ],
        subtopics: [
          {
            id: 'postgresql-recursos',
            title: 'PostgreSQL: Tipos de Dados (JSONB, Array), PL/pgSQL, MVCC, Vacuum e Controle de Acesso (pg_hba.conf)',
          },
          {
            id: 'mysql-oracle-recursos',
            title: 'MySQL/MariaDB (Motores InnoDB vs. MyISAM) e Fundamentos de Oracle / SQL Server',
          },
        ],
      },
      {
        key: 'pcctae-e-acid-transacoes',
        title: 'Transações, ACID, Controle de Concorrência e Índices',
        priority: 'P1',
        recurrenceBadge: '26/39 provas · 14/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: Transações e Concorrência',
        infoItems: [
          'Presente em 14/18 Classe E (77,8%) e 4/6 E-Sistemas (66,7%).',
          'Propriedades ACID, níveis de isolamento SQL (Read Uncommitted, Read Committed, Repeatable Read, Serializable), dirty/phantom read e índices B-Tree/Hash.',
        ],
        subtopics: [
          {
            id: 'acid-niveis-isolamento',
            title: 'Propriedades ACID, Níveis de Isolamento SQL e Anomalias (Dirty Read, Non-Repeatable, Phantom Read)',
          },
          {
            id: 'concorrencia-indices-btree',
            title: 'Controle de Concorrência (Bloqueios/2PL, Timestamp, MVCC), Deadlock, Árvore B/B+ e Planos de Execução',
          },
        ],
      },
      {
        key: 'pcctae-e-normalizacao',
        title: 'Normalização de Dados (1FN a 5FN e BCNF)',
        priority: 'P3',
        recurrenceBadge: '16/39 provas · 7/18 E · 2/6 Sist.',
        infoTitle: 'Recorrência: Normalização',
        infoItems: [
          'Presente em 7/18 Classe E (38,9%).',
          'Foco principal em 1FN (atomicidade), 2FN (dependência funcional total), 3FN (dependência transitiva), BCNF e noções de 4FN/5FN.',
        ],
        subtopics: [
          {
            id: 'dependencias-formas-normais',
            title: 'Dependência Funcional, 1FN, 2FN, 3FN, Forma Normal de Boyce-Codd (BCNF), 4FN e 5FN',
          },
        ],
      },
    ],
  },
  {
    id: 'seguranca-redes-so-cloud',
    title: 'Segurança da Informação, Redes, Sistemas Operacionais e Nuvem',
    category: 'specific',
    priority: 'P2',
    weeklyShareLabel: '10% do tempo semanal',
    recurrenceBadge: '18/18 Classe E · Base Infra',
    infoTitle: 'Recorrência e Estratégia: Base de Infraestrutura e Segurança',
    infoItems: [
      'Mesmo em vagas de Sistemas, Segurança (94,4% E em Autenticação/Acesso e 72,2% E em Cripto) e Redes (83,3% E em TCP/IP e Protocolos) aparecem com alta frequência.',
      'Também foi tema de questão discursiva na SELECON/UFRJ 1188/2025 (Decreto nº 12.572/2025: Política Nacional de Segurança da Informação).',
      'Sugestão de carga: 10% do tempo semanal (2h/sem em uma rotina de 20h).',
    ],
    topics: [
      {
        key: 'pcctae-e-seguranca-acesso',
        title: 'Controles de Acesso, Autenticação e Segurança de Redes',
        priority: 'P1',
        recurrenceBadge: '36/39 provas · 17/18 E · 5/6 Sist.',
        infoTitle: 'Recorrência: Controles de Acesso e Autenticação',
        infoItems: [
          'Presente em 17/18 Classe E (94,4%) e 5/6 E-Sistemas (83,3%).',
          'Para Sistemas, priorize OAuth 2.0, OpenID Connect, JWT, SAML, LDAP, MFA e funcionamento de Firewall/VPN/WAF.',
        ],
        subtopics: [
          {
            id: 'autenticacao-oauth-jwt-ldap',
            title: 'Autenticação e Autorização: MFA, OAuth 2.0, OpenID Connect, JWT, SAML e LDAP/Active Directory',
          },
          {
            id: 'firewall-vpn-ids-backup',
            title: 'Firewall, WAF, IDS/IPS, VPN, DMZ e Estratégias de Backup (Completo, Incremental, Diferencial)',
          },
        ],
      },
      {
        key: 'pcctae-e-criptografia-pki',
        title: 'Criptografia, Hash, Assinatura e Certificação Digital (ICP-Brasil)',
        priority: 'P2',
        recurrenceBadge: '29/39 provas · 13/18 E · 3/6 Sist.',
        infoTitle: 'Recorrência: Criptografia e Certificação Digital',
        infoItems: [
          'Presente em 13/18 Classe E (72,2%), com 37 questões no acervo.',
          'Diferença entre criptografia simétrica (AES), assimétrica (RSA/ECC), funções hash (SHA-256), assinatura digital (integridade + autenticidade + não repúdio) e ICP-Brasil.',
        ],
        subtopics: [
          {
            id: 'cripto-simetrica-assimetrica-hash',
            title: 'Criptografia Simétrica (AES), Assimétrica (RSA, ECC) e Funções Hash (SHA-256)',
          },
          {
            id: 'assinatura-certificado-icp',
            title: 'Assinatura Digital vs. Certificado Digital (X.509), PKI, ICP-Brasil e TLS/HTTPS',
          },
        ],
      },
      {
        key: 'pcctae-e-redes-protocolos',
        title: 'Redes de Computadores: Modelo OSI, TCP/IP e Protocolos Web',
        priority: 'P1',
        recurrenceBadge: '35/39 provas · 15/18 E · 3/6 Sist.',
        infoTitle: 'Recorrência: Redes e Protocolos',
        infoItems: [
          'Presente em 15/18 Classe E (83,3%) e 35/39 provas gerais (89,7%), com 92 questões no acervo.',
          'Para foco em Sistemas, priorize camadas OSI/TCP-IP, HTTP/HTTPS, DNS, DHCP, SMTP, SSH e endereçamento IPv4/IPv6.',
        ],
        subtopics: [
          {
            id: 'osi-tcpip-protocolos',
            title: 'Modelos OSI e TCP/IP, Portas e Protocolos (HTTP/HTTPS, DNS, DHCP, SSH, SMTP, FTP/SFTP)',
          },
          {
            id: 'ipv4-ipv6-subredes-equipamentos',
            title: 'IPv4/IPv6, Máscaras e Sub-redes CIDR, VLAN, Switching, Roteamento e Wi-Fi',
          },
        ],
      },
      {
        key: 'pcctae-e-so-linux',
        title: 'Sistemas Operacionais (Linux, Processos, Threads, Memória)',
        priority: 'P2',
        recurrenceBadge: '32/39 provas · 13/18 E · 3/6 Sist.',
        infoTitle: 'Recorrência: Sistemas Operacionais',
        infoItems: [
          'Presente em 13/18 Classe E (72,2%), com 27 questões na Classe E.',
          'Comandos e permissões Linux (chmod/chown, processos, redirecionamento), processos vs. threads, escalonamento, deadlock e paginação.',
        ],
        subtopics: [
          {
            id: 'so-processos-threads-memoria',
            title: 'Processos vs. Threads, Escalonamento de CPU, Deadlock, Memória Virtual e Paginação',
          },
          {
            id: 'linux-administracao-shell',
            title: 'Linux/Unix: Sistema de Arquivos, Permissões (chmod/chown), Gerenciamento de Processos e Shell Script',
          },
        ],
      },
      {
        key: 'pcctae-e-cloud-virtualizacao',
        title: 'Computação em Nuvem (IaaS, PaaS, SaaS) e Virtualização',
        priority: 'P2',
        recurrenceBadge: '25/39 provas · 12/18 E · 3/6 Sist.',
        infoTitle: 'Recorrência: Cloud Computing',
        infoItems: [
          'Presente em 12/18 Classe E (66,7%) e 3/6 E-Sistemas (50,0%).',
          'Modelos de serviço (IaaS, PaaS, SaaS, Serverless/FaaS), modelos de implantação (Pública, Privada, Híbrida) e hipervisores Tipo 1 vs. Tipo 2.',
        ],
        subtopics: [
          {
            id: 'cloud-modelos-servico',
            title: 'Modelos de Serviço (IaaS, PaaS, SaaS, FaaS) e Implantação (Pública, Privada, Híbrida, Comunitária)',
          },
          {
            id: 'virtualizacao-hipervisores',
            title: 'Virtualização (Hipervisores Tipo 1 e Tipo 2) vs. Containers e Escalabilidade Elástica',
          },
        ],
      },
      {
        key: 'pcctae-e-owasp-iso27000',
        title: 'Segurança Web (OWASP Top 10) e Normas ISO/IEC 27001/27002',
        priority: 'P3',
        recurrenceBadge: '21/39 OWASP · 9/18 E ISO 27k',
        infoTitle: 'Recorrência: OWASP e Normas ISO 27000',
        infoItems: [
          'Ataques Web (SQL Injection, XSS, CSRF) e malwares aparecem em 21/39 provas (53,8%); normas ISO 27001/27002/27005 aparecem em 9/18 Classe E (50,0%).',
        ],
        subtopics: [
          {
            id: 'owasp-vulnerabilidades-web',
            title: 'Vulnerabilidades Web (OWASP): SQL Injection, XSS, CSRF, Broken Access Control e Mitigação',
          },
          {
            id: 'iso-27001-27002-27005',
            title: 'Gestão de Segurança: ABNT NBR ISO/IEC 27001, 27002 (Controles) e 27005 (Riscos)',
          },
        ],
      },
    ],
  },
  {
    id: 'lingua-portuguesa',
    title: 'Língua Portuguesa',
    category: 'basic',
    priority: 'P1',
    weeklyShareLabel: '15% do tempo semanal',
    recurrenceBadge: '17/18 Classe E · 25,9% da prova',
    infoTitle: 'Recorrência e Estratégia: Língua Portuguesa',
    infoItems: [
      'Presente em 37/39 provas (94,9%) e 17/18 Classe E (94,4%), com 571 questões no acervo (268 em Classe E).',
      'Responde em média por 25,9% da prova quando cobrada (10 a 20 questões por exame).',
      'Sugestão de carga: 15% do tempo semanal (3h/sem em uma rotina de 20h), com estudo majoritariamente por resolução de questões.',
    ],
    topics: [
      {
        key: 'pcctae-e-pt-interpretacao-coesao',
        title: 'Interpretação, Tipologia Textual, Coesão, Coerência e Reescrita',
        priority: 'P1',
        recurrenceBadge: '17/18 Classe E · 94,4%',
        infoTitle: 'Recorrência: Texto e Reescrita',
        infoItems: [
          'Base de quase metade das questões de Português em bancas como PR-4/UFRJ, COSEAC/UFF, AOCP e Cesgranrio.',
        ],
        subtopics: [
          {
            id: 'pt-compreensao-tipologia',
            title: 'Compreensão e Interpretação de Textos, Tipologia e Gêneros Textuais, Pressupostos e Subentendidos',
          },
          {
            id: 'pt-coesao-coerencia-reescrita',
            title: 'Coesão Referencial/Sequencial, Coerência Textual e Reescrita de Períodos sem Prejuízo de Sentido',
          },
        ],
      },
      {
        key: 'pcctae-e-pt-morfossintaxe',
        title: 'Morfossintaxe (Classes de Palavras, Concordância, Regência e Colocação)',
        priority: 'P1',
        recurrenceBadge: '17/18 Classe E · 94,4%',
        infoTitle: 'Recorrência: Morfossintaxe',
        infoItems: [
          'Presente em 37/39 provas (94,9%). Foco em conjunções (valores semânticos), pronomes relativos, vozes verbais, concordância e regência.',
        ],
        subtopics: [
          {
            id: 'pt-classes-conjuncoes-verbos',
            title: 'Morfologia: Emprego de Conjunções, Pronomes (Relativos/Pessoais), Tempos e Vozes Verbais',
          },
          {
            id: 'pt-sintaxe-concordancia-regencia',
            title: 'Sintaxe: Análise Sintática, Concordância Verbal/Nominal, Regência e Colocação Pronominal',
          },
        ],
      },
      {
        key: 'pcctae-e-pt-pontuacao-crase-ortografia',
        title: 'Pontuação, Crase, Semântica e Ortografia/Acentuação',
        priority: 'P1',
        recurrenceBadge: '16/18 Classe E · 88,9%',
        infoTitle: 'Recorrência: Pontuação e Crase',
        infoItems: [
          'Pontuação (88,9% E), Semântica (88,9% E), Ortografia/Acentuação (83,3% E) e Crase (66,7% E) completam os blocos gramaticais mais cobrados.',
        ],
        subtopics: [
          {
            id: 'pt-pontuacao-virgula',
            title: 'Pontuação (Emprego da Vírgula, Ponto e Vírgula, Dois-Pontos e Travessão)',
          },
          {
            id: 'pt-crase-ortografia-semantica',
            title: 'Emprego do Sinal Indicativo de Crase, Acentuação Gráfica, Ortografia e Semântica (Denotação/Conotação)',
          },
        ],
      },
    ],
  },
  {
    id: 'legislacao-adm-publica',
    title: 'Legislação e Administração Pública',
    category: 'basic',
    priority: 'P1',
    weeklyShareLabel: '15% do tempo semanal',
    recurrenceBadge: '18/18 Classe E · 100%',
    infoTitle: 'Recorrência e Estratégia: Legislação e Adm. Pública',
    infoItems: [
      'Presente em 100% das provas (39/39 e 18/18 Classe E), com 397 questões no acervo (179 em Classe E, ~16,5% da prova).',
      'Quatro normas formam o núcleo obrigatório: Lei 8.112/90 (94,4% E), CF/88 (88,9% E), Lei 9.784/99 (83,3% E) e Decreto 1.171/94 (77,8% E).',
      'Sugestão de carga: 15% do tempo semanal (3h/sem em uma rotina de 20h), com leitura de lei seca + questões.',
    ],
    topics: [
      {
        key: 'pcctae-e-leg-8112',
        title: 'Lei nº 8.112/1990 (Regime Jurídico dos Servidores Públicos Federais)',
        priority: 'P1',
        recurrenceBadge: '36/39 provas · 17/18 E · 43 qs E',
        infoTitle: 'Recorrência: Lei nº 8.112/1990',
        infoItems: [
          'Norma nº 1 absoluta de Legislação: 36/39 provas (92,3%) e 17/18 Classe E (94,4%), somando 80 questões no acervo (43 em Classe E).',
          'Priorize provimento/vacância, estágio probatório, licenças/afastamentos, acumulação de cargos, penalidades e PAD.',
        ],
        subtopics: [
          {
            id: '8112-provimento-vacancia',
            title: 'Provimento, Posse, Exercício, Estágio Probatório, Estabilidade, Vacância, Remoção e Redistribuição',
          },
          {
            id: '8112-direitos-vantagens-licencas',
            title: 'Direitos, Vantagens, Adicionais, Férias, Licenças e Afastamentos',
          },
          {
            id: '8112-regime-disciplinar-pad',
            title: 'Regime Disciplinar (Deveres, Proibições, Acumulação, Penalidades) e Processo Administrativo Disciplinar (PAD)',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-cf88',
        title: 'Constituição Federal de 1988 (Administração Pública e Direitos)',
        priority: 'P1',
        recurrenceBadge: '34/39 provas · 16/18 E · 33 qs E',
        infoTitle: 'Recorrência: Constituição Federal de 1988',
        infoItems: [
          'Presente em 34/39 provas (87,2%) e 16/18 Classe E (88,9%), com 75 questões no acervo (33 em Classe E).',
          'Foco nos artigos 37 a 41 (princípios LIMPE, concursos, teto, estabilidade, previdência) e artigos 5º, 205–219 (Educação e C&T).',
        ],
        subtopics: [
          {
            id: 'cf88-art37-41',
            title: 'Da Administração Pública (Art. 37 a 41): Princípios (LIMPE), Cargos, Acumulação e Estabilidade',
          },
          {
            id: 'cf88-direitos-educacao-ct',
            title: 'Direitos e Garantias Fundamentais (Art. 5º), Educação (Art. 205–214) e Ciência, Tecnologia e Inovação (Art. 218–219-B)',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-9784-etica',
        title: 'Lei nº 9.784/1999 (Processo Administrativo) e Decreto nº 1.171/1994 (Ética)',
        priority: 'P1',
        recurrenceBadge: '15/18 E (9.784) · 14/18 E (1.171)',
        infoTitle: 'Recorrência: Processo Administrativo e Ética',
        infoItems: [
          'Lei 9.784/1999 aparece em 15/18 Classe E (83,3%, 17 questões); Decreto 1.171/1994 aparece em 14/18 Classe E (77,8%, 10 questões).',
          'Foco em prazos, competência/delegação/avocação, motivação, anulação vs. revogação (Súmula 473) e regras/vedações éticas.',
        ],
        subtopics: [
          {
            id: 'lei-9784-processo-adm',
            title: 'Lei nº 9.784/1999: Princípios, Competência (Delegação/Avocação), Impedimento/Suspeição, Prazos e Recursos',
          },
          {
            id: 'dec-1171-etica',
            title: 'Decreto nº 1.171/1994 (Código de Ética) e Decreto nº 6.029/2007 (Sistema de Gestão da Ética)',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-lgpd-lai',
        title: 'LGPD (Lei nº 13.709/2018) e LAI (Lei nº 12.527/2011)',
        priority: 'P2',
        recurrenceBadge: '9/18 E TI · 8/18 E Leg.',
        infoTitle: 'Recorrência: LGPD e LAI',
        infoItems: [
          'Cobradas tanto em Conhecimentos Gerais/Legislação quanto dentro de Conhecimentos Específicos de TI (9/18 Classe E = 50,0%, com 18 questões na Classe E).',
          'Em LGPD, domine dados pessoais vs. sensíveis, bases legais, direitos do titular, papéis (controlador, operador, encarregado/DPO) e ANPD.',
        ],
        subtopics: [
          {
            id: 'lgpd-13709',
            title: 'Lei nº 13.709/2018 (LGPD): Princípios, Dados Sensíveis, Bases Legais, Direitos do Titular, Agentes e Sanções',
          },
          {
            id: 'lai-12527-7724',
            title: 'Lei nº 12.527/2011 (LAI) e Decreto nº 7.724/2012: Transparência Ativa/Passiva, Prazos e Classificação de Sigilo',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-improbidade-licitacoes',
        title: 'Improbidade Administrativa (Lei 8.429/92), Licitações (Lei 14.133/21) e Adm. Pública',
        priority: 'P2',
        recurrenceBadge: '9/18 E (8.429) · 8/18 E (Licitações)',
        infoTitle: 'Recorrência: Improbidade, Licitações e Direito Adm.',
        infoItems: [
          'Lei 8.429/1992 (atualizada pela Lei 14.230/2021): 9/18 Classe E (50,0%, 15 questões).',
          'Licitações (Lei 14.133/2021): 8/18 Classe E (44,4%, 10 questões).',
        ],
        subtopics: [
          {
            id: 'lei-8429-improbidade',
            title: 'Lei nº 8.429/1992 (Improbidade Administrativa): Modalidades Dolosas, Sujeitos e Sanções',
          },
          {
            id: 'lei-14133-licitacoes',
            title: 'Lei nº 14.133/2021 (Nova Lei de Licitações): Princípios, Modalidades, Dispensa/Inexigibilidade e Contratos',
          },
          {
            id: 'adm-direta-indireta-atos',
            title: 'Organização Administrativa (Adm. Direta e Indireta: Autarquias/Fundações), Poderes e Atos Administrativos',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-pcctae-inclusao',
        title: 'PCCTAE (Lei 11.091/05), Acessibilidade, Igualdade Racial e Normas Locais',
        priority: 'P4',
        recurrenceBadge: '4/18 Classe E · 22,2%',
        infoTitle: 'Recorrência: Normas Complementares',
        infoItems: [
          'Aparecem em cerca de 22% das provas de Classe E (4/18), com cobrança pontual (ex.: SELECON/UFRJ e AOCP/IFF).',
          'Ideal para estudo rápido no pós-edital.',
        ],
        subtopics: [
          {
            id: 'lei-11091-pcctae',
            title: 'Lei nº 11.091/2005: Plano de Carreira dos Cargos Técnico-Administrativos em Educação (PCCTAE)',
          },
          {
            id: 'acessibilidade-inclusao-igualdade',
            title: 'Acessibilidade e Inclusão (Leis 10.048/00, 10.098/00, 10.436/02, 13.146/15) e Igualdade Racial (Lei 12.288/10)',
          },
        ],
      },
    ],
  },
  {
    id: 'eventuais-governanca-basicas',
    title: 'Disciplinas Eventuais e Pós-Edital (Governança de TI, Java/Spring, JS/TS, PHP, Python, CMS, BI/NoSQL, RLM, Informática e Inglês)',
    category: 'basic',
    priority: 'P3',
    weeklyShareLabel: 'Sob demanda / Pós-edital',
    recurrenceBadge: '11% a 89% Classe E',
    infoTitle: 'Recorrência e Estratégia: Disciplinas Eventuais',
    infoItems: [
      'Agrupa matérias eventuais ou de pós-edital para Nível E Sistemas: Java/JEE/Spring (88,9%), JS/TS/Frameworks (77,8%), Governança de TI (ITIL/COBIT 33,3%, Contratações de TI 22,2%), PHP (61,1%), Python (44,4%), BI/DW/NoSQL (33,3%), CMS e Portais Corporativos (11,1%), Informática Básica (38,9%), Raciocínio Lógico (27,8%) e Inglês (11,1%).',
      'Não devem consumir carga horária fixa no pré-edital enquanto P1 e P2 não estiverem consolidados.',
    ],
    topics: [
      {
        key: 'pcctae-e-java-spring',
        title: 'Java, Ecossistema JEE e Spring Framework',
        priority: 'P3',
        recurrenceBadge: '29/39 provas · 16/18 E · 6/6 Sist.',
        infoTitle: 'Recorrência: Java / JEE / Spring',
        infoItems: [
          'Linguagem nº 1 no Nível E: 16/18 Classe E (88,9%) e 6/6 E-Sistemas (100,0%), com 71 questões no acervo (33 em Classe E).',
          'Movido para estudo no pós-edital. Atenção especial a Java 8+ (expressões lambda, Streams, interfaces funcionais, Collections), JPA/Hibernate e Injeção de Dependência no Spring.',
        ],
        subtopics: [
          {
            id: 'java-core-colecoes',
            title: 'Java Core, Tratamento de Exceções, Generics e Collections Framework (List, Set, Map)',
          },
          {
            id: 'java-8-funcional',
            title: 'Java 8+: Expressões Lambda, Interfaces Funcionais, Stream API e Optional',
            infoTitle: 'Cobrança recente',
            infoItems: [
              'Tópico explícito na prova UFRJ 490/2023 (Analista Desenvolvimento) e recorrente em questões de código Java.',
            ],
          },
          {
            id: 'spring-ioc-di-boot',
            title: 'Spring Framework / Spring Boot: Inversão de Controle (IoC), Injeção de Dependência (@Autowired, @Bean) e MVC',
          },
          {
            id: 'persistencia-jdbc-jpa',
            title: 'Persistência em Java: JDBC, JPA e Hibernate (Entidades, Ciclo de Vida e Lazy/Eager)',
          },
        ],
      },
      {
        key: 'pcctae-e-js-ts-frontend',
        title: 'JavaScript, TypeScript e Frameworks Front-end',
        priority: 'P3',
        recurrenceBadge: '30/39 provas · 14/18 E · 6/6 Sist.',
        infoTitle: 'Recorrência: JavaScript / TypeScript / Frameworks',
        infoItems: [
          'Presente em 30/39 provas (76,9%), 14/18 Classe E (77,8%) e 6/6 E-Sistemas (100,0%).',
          'Movido para estudo no pós-edital. Foco em ES6+ (Promises, async/await, escopo let/const, closures), manipulação de DOM e arquitetura de componentes (Angular/React).',
        ],
        subtopics: [
          {
            id: 'js-es6-assincrono',
            title: 'JavaScript ES6+: Escopo (var/let/const), Closures, Arrow Functions, Promises e Async/Await',
          },
          {
            id: 'typescript-tipagem',
            title: 'TypeScript: Tipagem Estática, Interfaces, Generics e Decorators',
          },
          {
            id: 'frameworks-angular-react',
            title: 'Frameworks Baseados em Componentes (Angular CLI, React, Vue) e Node.js',
          },
        ],
      },
      {
        key: 'pcctae-e-php',
        title: 'Desenvolvimento Server-side com PHP',
        priority: 'P2',
        recurrenceBadge: '28/39 provas · 11/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: PHP',
        infoItems: [
          'Presente em 28/39 provas (71,8%) e 11/18 Classe E (61,1%), com 48 questões no acervo.',
          'Muito forte em editais da UFRJ e IFF/CEFET: PDO, sessões/cookies, POO em PHP, superglobais e prevenção contra SQL Injection/XSS.',
        ],
        subtopics: [
          {
            id: 'php-sintaxe-poo',
            title: 'Sintaxe PHP, Tipagem, Arrays, Funções, Namespaces e POO em PHP',
          },
          {
            id: 'php-web-pdo-seguranca',
            title: 'Sessões, Cookies, Superglobais ($_GET, $_POST, $_SESSION) e Acesso a Dados com PDO',
          },
        ],
      },
      {
        key: 'pcctae-e-python',
        title: 'Programação com Python',
        priority: 'P3',
        recurrenceBadge: '20/39 provas · 8/18 E · 2/6 Sist.',
        infoTitle: 'Recorrência: Python',
        infoItems: [
          'Presente em 20/39 provas (51,3%) e 8/18 Classe E (44,4%), com 35 questões no acervo.',
          'Questões típicas cobram fatiamento (slicing), compreensão de listas (list comprehension), dicionários/tuplas e mutabilidade.',
        ],
        subtopics: [
          {
            id: 'python-estruturas-slicing',
            title: 'Tipos Nativos (Listas, Tuplas, Conjuntos, Dicionários), Slicing e List Comprehensions',
          },
          {
            id: 'python-funcoes-poo',
            title: 'Funções, Decorators, Geradores e Orientação a Objetos em Python',
          },
        ],
      },
      {
        key: 'pcctae-e-cms-portais',
        title: 'CMS e Portais Corporativos (WordPress, Drupal, Plone)',
        priority: 'P4',
        recurrenceBadge: '5/39 provas · 2/18 E · 1/6 Sist.',
        infoTitle: 'Recorrência: CMS / Portais',
        infoItems: [
          'Baixa recorrência geral: 5/39 provas (12,8%) e 2/18 Classe E (11,1%).',
          'Estudar apenas no pós-edital caso a universidade especifique WordPress (ex.: wp-config.php) ou Plone/Drupal.',
        ],
        subtopics: [
          {
            id: 'cms-arquitetura-config',
            title: 'Configuração, Temas, Plugins e Segurança em CMS (WordPress / Drupal / Plone)',
          },
        ],
      },
      {
        key: 'pcctae-e-bi-dw-nosql',
        title: 'BI, Data Warehouse, OLAP e Bancos NoSQL / Big Data',
        priority: 'P3',
        recurrenceBadge: '13/39 provas · 6/18 E · 0/6 Sist.',
        infoTitle: 'Recorrência: BI, DW e NoSQL',
        infoItems: [
          'Presente em 6/18 Classe E (33,3%), mais comum em editais de Analista de TI Geral do que nos específicos de Sistemas.',
          'Modelagem dimensional (Star Schema / Snowflake), operações OLAP (Roll-up, Drill-down, Slice, Dice) e famílias NoSQL (Chave-Valor, Documento, Colunar, Grafo).',
        ],
        subtopics: [
          {
            id: 'dw-olap-etl',
            title: 'Data Warehouse, Data Mart, ETL, Esquemas Estrela/Floco de Neve e Operações OLAP',
          },
          {
            id: 'nosql-teorema-cap',
            title: 'Bancos NoSQL (Documento/MongoDB, Chave-Valor/Redis, Colunar, Grafo) e Teorema CAP / BASE',
          },
        ],
      },
      {
        key: 'pcctae-e-governanca-itil-cobit',
        title: 'Governança e Gestão de TI (ITIL, COBIT, Governança de Dados e IN 94/2022)',
        priority: 'P3',
        recurrenceBadge: '6/18 E (ITIL/COBIT) · 4/18 E (IN TI)',
        infoTitle: 'Recorrência: Governança e Contratações de TI',
        infoItems: [
          'ITIL e COBIT aparecem em 6/18 Classe E (33,3%), sendo 0/6 nas provas exclusivas de Sistemas/Desenvolvimento.',
          'Contratação de Soluções de TI (IN SGD/ME nº 94/2022, ETP, Termo de Referência) aparece em 4/18 Classe E (22,2%).',
          'Governança de Dados / DMBOK apareceu em 2/18 Classe E (11,1%), com tendência de atenção em editais novos após a reestruturação da nomenclatura de cargos.',
        ],
        subtopics: [
          {
            id: 'itil-v4-servicos',
            title: 'ITIL (Gerenciamento de Serviços de TI): Práticas, Cadeia de Valor, Incidentes, Problemas e Mudanças',
          },
          {
            id: 'cobit-governanca',
            title: 'COBIT (Governança Corporativa de TI): Princípios, Objetivos de Governança vs. Gestão',
          },
          {
            id: 'governanca-dados-dmbok',
            title: 'Governança de Dados (Pós-Edital): DAMA-DMBOK, Qualidade de Dados, Metadados, Catálogo e Papéis (Data Owner/Steward)',
          },
          {
            id: 'ia-generativa-llms',
            title: 'Inteligência Artificial Generativa (Pós-Edital): LLMs, Chatbots no Setor Público, Alucinações, Segurança e Ética',
          },
          {
            id: 'contratacoes-ti-in94',
            title: 'Contratação de Soluções de TI (IN SGD/ME nº 94/2022): Planejamento (ETP, TR), Seleção e Gestão Contratual',
          },
        ],
      },
      {
        key: 'pcctae-e-usabilidade-acessibilidade',
        title: 'Usabilidade, IHC/UX e Acessibilidade Web (WCAG / eMAG)',
        priority: 'P3',
        recurrenceBadge: '16/39 provas · 8/18 E · 4/6 Sist.',
        infoTitle: 'Recorrência: IHC/UX e Acessibilidade',
        infoItems: [
          'Presente em 8/18 Classe E (44,4%) e 4/6 E-Sistemas (66,7%).',
          'Movido para estudo no pós-edital. Heurísticas de Nielsen, princípios de WCAG 2.1 (Perceptível, Operável, Compreensível, Robusto) e eMAG (modelo brasileiro).',
        ],
        subtopics: [
          {
            id: 'ihc-nielsen-prototipacao',
            title: '10 Heurísticas de Nielsen, Design de Interação, Prototipação de Baixa/Alta Fidelidade',
          },
          {
            id: 'wcag-emag-aria',
            title: 'Acessibilidade Digital: Princípios WCAG, Recomendações eMAG e WAI-ARIA',
          },
        ],
      },
      {
        key: 'pcctae-e-qualidade-metricas',
        title: 'Qualidade de Software e Métricas (ISO 25010, CMMI, MPS.BR)',
        priority: 'P3',
        recurrenceBadge: '13/39 provas · 8/18 E · 2/6 Sist.',
        infoTitle: 'Recorrência: Qualidade e Métricas',
        infoItems: [
          'Presente em 8/18 Classe E (44,4%).',
          'Movido para estudo no pós-edital. Características de qualidade ISO/IEC 25010 (sucessora da 9126), níveis de maturidade CMMI/MPS.BR e Análise de Pontos de Função (APF).',
        ],
        subtopics: [
          {
            id: 'iso-25010-9126',
            title: 'Modelos de Qualidade de Produto: ISO/IEC 25010 e ISO/IEC 9126',
          },
          {
            id: 'cmmi-mpsbr-apf',
            title: 'Modelos de Maturidade (CMMI e MPS.BR) e Métricas (Análise de Pontos de Função / APF)',
          },
        ],
      },
      {
        key: 'pcctae-e-rlm',
        title: 'Raciocínio Lógico e Matemática',
        priority: 'P4',
        recurrenceBadge: '5/18 Classe E · 27,8%',
        infoTitle: 'Recorrência: Raciocínio Lógico / Matemática',
        infoItems: [
          'Caiu em apenas 5/18 provas Classe E (AOCP/UNIRIO, Cesgranrio/CEFET-RJ, CPII 2018/2023 e UFRRJ 2009).',
          'Quando cai, representa ~12,7% da prova, com foco em Porcentagem/Razão/Conjuntos, Análise Combinatória/Probabilidade e Lógica Proposicional.',
        ],
        subtopics: [
          {
            id: 'rlm-logica-proposicional',
            title: 'Lógica Proposicional: Conectivos, Tabelas-Verdade, Equivalências Lógicas, Negações e Argumentação',
          },
          {
            id: 'rlm-matematica-basica',
            title: 'Conjuntos, Porcentagem, Razão e Proporção, Regra de Três, Análise Combinatória e Probabilidade',
          },
        ],
      },
      {
        key: 'pcctae-e-informatica-ingles',
        title: 'Informática Básica (Escritório) e Língua Inglesa',
        priority: 'P4',
        recurrenceBadge: '7/18 E (Info) · 2/18 E (Inglês)',
        infoTitle: 'Recorrência: Informática Básica e Inglês',
        infoItems: [
          'Informática Básica aparece em 7/18 Classe E (38,9%), mas a maior parte sobrepõe-se a Redes/Segurança/SO, restando apenas suítes de escritório.',
          'Língua Inglesa apareceu em apenas 2/18 Classe E (UFRRJ 2022 e UFRRJ 2026), com foco em interpretação de textos técnicos e gramática básica.',
        ],
        subtopics: [
          {
            id: 'info-basica-escritorio',
            title: 'Suítes de Escritório (LibreOffice Writer/Calc e MS Word/Excel), Navegadores e Correio Eletrônico',
          },
          {
            id: 'ingles-tecnico-leitura',
            title: 'Língua Inglesa: Interpretação de Textos Técnicos, Falsos Cognatos, Conectivos e Tempos Verbais',
          },
        ],
      },
    ],
  },
];
