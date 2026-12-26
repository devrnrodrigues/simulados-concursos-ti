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
    weeklyShareLabel: 'Bloco de 1h (Enxuto)',
    recurrenceBadge: '18/18 Classe E · 100%',
    infoTitle: 'Estratégia: Programação, OO, ED e Web',
    infoItems: [
      'Ordem recomendada no bloco (1h): Estruturas de Dados (conceitual) -> POO -> HTML5/REST.',
      'Foco no núcleo de alto retorno alinhado ao cargo Analista em Educação: Governança de Dados e TI (Decreto nº 13.141/2026).',
      'CSS3 detalhado, SOAP/WSDL, OpenAPI e frameworks específicos ficaram reservados para o pós-edital.',
    ],
    topics: [
      {
        key: 'pcctae-e-poo',
        title: 'Programação Orientada a Objetos (POO)',
        priority: 'P1',
        recurrenceBadge: '38/39 provas · 17/18 E',
        infoTitle: 'Prioridade Muito Alta: POO',
        infoItems: [
          'Assunto de TI nº 1 em recorrência geral: 38/39 provas (97,4%) e 17/18 Classe E (94,4%).',
          'Foco das bancas: diferença entre abstração e encapsulamento, sobrecarga vs. sobrescrita, polimorfismo dinâmico, classes abstratas vs. interfaces e associação/agregação/composição.',
        ],
        subtopics: [
          {
            id: 'pilares-poo',
            title: 'Pilares da POO: Abstração, Encapsulamento, Herança e Polimorfismo',
            infoTitle: 'O que mais cai',
            infoItems: [
              'Questões conceituais e trechos de código pedindo para identificar o pilar aplicado ou o resultado de ligação tardia (dynamic dispatch).',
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
        title: 'Estruturas de Dados, Algoritmos e Complexidade (Foco Conceitual)',
        priority: 'P1',
        recurrenceBadge: '36/39 provas · 16/18 E',
        infoTitle: 'Prioridade Muito Alta: Estruturas de Dados',
        infoItems: [
          'Presente em 36/39 provas (92,3%) e 16/18 Classe E (88,9%).',
          'Foco conceitual: listas, pilhas, filas, árvores binárias/BST e percursos, grafos (BFS/DFS), hash, busca binária, comparação conceitual de QuickSort/MergeSort e Big-O.',
        ],
        subtopics: [
          {
            id: 'lineares-listas-pilhas-filas',
            title: 'Listas (Estáticas, Encadeadas e Duplamente Encadeadas), Pilhas (LIFO) e Filas (FIFO)',
          },
          {
            id: 'arvores-binarias-bst-avl',
            title: 'Árvores Binárias, BST e Percursos (Pré, Em e Pós-ordem)',
          },
          {
            id: 'grafos-tabelas-hash',
            title: 'Grafos (conceito, representação, BFS e DFS) e Tabelas Hash (conceito e colisões)',
          },
          {
            id: 'ordenacao-busca-big-o',
            title: 'Busca Binária, comparação conceitual de ordenação (QuickSort, MergeSort) e Notação Big-O',
          },
        ],
      },
      {
        key: 'pcctae-e-html-css',
        title: 'HTML5 Básico e APIs RESTful',
        priority: 'P2',
        recurrenceBadge: 'Alta · Versão enxuta v3',
        infoTitle: 'Prioridade Alta: HTML5 Básico e REST',
        infoItems: [
          'Mantido no pré-edital apenas o núcleo de HTML5 semântico, formulários, DOM conceitual e arquitetura REST/RESTful.',
          'CSS3 detalhado (Flexbox, Grid, Media Queries), LocalStorage/SessionStorage, OpenAPI/Swagger e SOAP/WSDL foram movidos para o pós-edital.',
        ],
        subtopics: [
          {
            id: 'html5-semantico-dom',
            title: 'HTML5 Semântico, Formulários e Árvore DOM (conceito)',
          },
          {
            id: 'rest-http-status',
            title: 'Arquitetura REST/RESTful: Recursos, Verbos HTTP (GET, POST, PUT, PATCH, DELETE), Status Codes, JSON e XML básico',
            infoTitle: 'Ponto clássico de prova',
            infoItems: [
              'Idempotência (PUT vs. POST) e distinção entre códigos 401 Unauthorized, 403 Forbidden, 404 Not Found e 409 Conflict.',
            ],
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
    weeklyShareLabel: 'Bloco de 1h ou 1h30*',
    recurrenceBadge: '17/18 Classe E · Foco COSEAC/UFF',
    infoTitle: 'Estratégia: Língua Portuguesa (COSEAC/UFF)',
    infoItems: [
      'Ordem recomendada no bloco: Morfossintaxe -> Pontuação/Crase -> Interpretação/Coesão/Reescrita.',
      'Priorize baterias de questões da própria COSEAC/UFF para calibrar a cobrança técnica de gramática normativa e reescrita.',
      'Se estiver abaixo de 75% de acerto na COSEAC, rode este bloco com 1h30.',
    ],
    topics: [
      {
        key: 'pcctae-e-pt-morfossintaxe',
        title: 'Morfossintaxe (Classes de Palavras, Concordância, Regência e Colocação)',
        priority: 'P1',
        recurrenceBadge: '17/18 Classe E · 94,4%',
        infoTitle: 'Prioridade Muito Alta: Morfossintaxe',
        infoItems: [
          'Presente em 37/39 provas (94,9%). Foco em conjunções, pronomes relativos, tempos e vozes verbais, concordância, regência e colocação pronominal.',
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
        infoTitle: 'Prioridade Muito Alta: Pontuação e Crase',
        infoItems: [
          'Pontuação (88,9% E), Semântica (88,9% E), Ortografia/Acentuação (83,3% E) e Crase (66,7% E).',
        ],
        subtopics: [
          {
            id: 'pt-pontuacao-virgula',
            title: 'Pontuação (Vírgula, Ponto e Vírgula, Dois-Pontos e Travessão)',
          },
          {
            id: 'pt-crase-ortografia-semantica',
            title: 'Emprego do Sinal Indicativo de Crase, Acentuação Gráfica, Ortografia e Semântica (Denotação/Conotação)',
          },
        ],
      },
      {
        key: 'pcctae-e-pt-interpretacao-coesao',
        title: 'Interpretação, Tipologia Textual, Coesão, Coerência e Reescrita',
        priority: 'P1',
        recurrenceBadge: '17/18 Classe E · 94,4%',
        infoTitle: 'Prioridade Muito Alta: Texto e Reescrita',
        infoItems: [
          'Base recorrente de questões de Português na COSEAC/UFF e em bancas de universidades federais.',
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
    ],
  },
  {
    id: 'banco-de-dados',
    title: 'Banco de Dados e Governança de Dados',
    category: 'specific',
    priority: 'P1',
    weeklyShareLabel: 'Bloco de 1h30 (Prioridade ampliada)',
    recurrenceBadge: '18/18 Classe E · Decreto 13.141/2026',
    infoTitle: 'Estratégia: Banco de Dados e Governança de Dados',
    infoItems: [
      'Disciplina com prioridade ampliada na versão 3 devido às novas atribuições de governança e proteção de dados institucionais.',
      'Ordem recomendada no bloco (1h30): SQL -> Modelagem ER -> Normalização -> Gov. de Dados (DAMA) -> ACID/Transações -> BI/DW/NoSQL.',
    ],
    topics: [
      {
        key: 'pcctae-e-sql',
        title: 'Linguagem SQL (Essencial ANSI)',
        priority: 'P1',
        recurrenceBadge: '37/39 provas · 17/18 E',
        infoTitle: 'Prioridade Muito Alta: SQL ANSI',
        infoItems: [
          '92 questões objetivas no acervo. Foco no padrão ANSI essencial: DDL, DML, DQL, DCL, DTL, JOINs, GROUP BY, HAVING, NULL, Views e Índices.',
          'Recursos específicos de PostgreSQL, Triggers, Stored Procedures, Funções de Janela e Planos de Execução foram movidos para o pós-edital.',
        ],
        subtopics: [
          {
            id: 'sql-ddl-dml-dql',
            title: 'DDL (CREATE/ALTER/DROP), DML (INSERT/UPDATE/DELETE), DQL (SELECT, WHERE, ORDER BY), DCL e DTL',
          },
          {
            id: 'sql-joins-agregacoes',
            title: 'JOINs (INNER, LEFT, RIGHT, FULL, CROSS), GROUP BY, HAVING, Subconsultas e Lógica de 3 Valores (NULL)',
          },
          {
            id: 'sql-views-indices',
            title: 'Views e Índices (conceito e finalidade)',
          },
        ],
      },
      {
        key: 'pcctae-e-modelagem-er',
        title: 'Modelagem Conceitual (ER/MER) e Projeto Relacional',
        priority: 'P1',
        recurrenceBadge: '33/39 provas · 14/18 E',
        infoTitle: 'Prioridade Muito Alta: Modelagem ER',
        infoItems: [
          'Cobrança intensa em entidades fortes/fracas, atributos compostos/multivalorados, cardinalidade, mapeamento ER -> Relacional e integridade referencial.',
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
        key: 'pcctae-e-normalizacao',
        title: 'Normalização de Dados (1FN, 2FN e 3FN)',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): Normalização',
        infoItems: [
          'Foco enxuto em dependência funcional e 1FN, 2FN e 3FN.',
          'BCNF, 4FN e 5FN ficaram reservados para o pós-edital.',
        ],
        subtopics: [
          {
            id: 'dependencias-formas-normais',
            title: 'Dependência Funcional e Formas Normais: 1FN, 2FN e 3FN',
          },
        ],
      },
      {
        key: 'pcctae-e-governanca-dados',
        title: 'Governança de Dados (DAMA-DMBOK)',
        priority: 'P1',
        recurrenceBadge: 'Muito alta, promovida · Decreto 13.141/2026',
        infoTitle: 'Prioridade Muito Alta: Governança de Dados',
        infoItems: [
          'Promovida para P1 na versão 3 após o Decreto nº 13.141/2026 reforçar governança e proteção dos dados institucionais nas atribuições do cargo.',
          'Domine áreas de conhecimento do DAMA-DMBOK, papéis (Data Owner, Data Steward e Data Custodian), qualidade, metadados, linhagem e catálogo de dados.',
        ],
        subtopics: [
          {
            id: 'dmbok-papeis-areas',
            title: 'DAMA-DMBOK: Áreas de Conhecimento e Papéis (Data Owner, Data Steward e Data Custodian)',
          },
          {
            id: 'qualidade-metadados-catalogo',
            title: 'Qualidade de Dados (Dimensões), Metadados, Linhagem, Catálogo de Dados e Ciclo de Vida da Informação',
          },
        ],
      },
      {
        key: 'pcctae-e-acid-transacoes',
        title: 'Transações, ACID e Controle de Concorrência',
        priority: 'P1',
        recurrenceBadge: '26/39 provas · 14/18 E',
        infoTitle: 'Prioridade Muito Alta: Transações e ACID',
        infoItems: [
          'Propriedades ACID, níveis de isolamento SQL, anomalias (Dirty, Non-Repeatable, Phantom Read), 2PL, MVCC conceitual, Deadlock e Árvore B/B+.',
        ],
        subtopics: [
          {
            id: 'acid-niveis-isolamento',
            title: 'Propriedades ACID, Níveis de Isolamento SQL e Anomalias (Dirty Read, Non-Repeatable, Phantom Read)',
          },
          {
            id: 'concorrencia-indices-btree',
            title: 'Controle de Concorrência (Bloqueios/2PL e MVCC conceitual), Deadlock e Árvore B/B+ (conceito)',
          },
        ],
      },
      {
        key: 'pcctae-e-bi-dw-nosql',
        title: 'Conceitos de BI, Data Warehouse, OLAP e NoSQL',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): BI, DW, OLAP e NoSQL',
        infoItems: [
          'Promovido do pós-edital para o pré-edital em formato enxuto na v3 pelo peso estratégico em Governança de Dados.',
        ],
        subtopics: [
          {
            id: 'dw-olap-etl',
            title: 'Data Warehouse vs. Data Mart, ETL vs. ELT, Esquemas Estrela e Floco de Neve e Operações OLAP',
          },
          {
            id: 'nosql-teorema-cap',
            title: 'Bancos NoSQL (Documento, Chave-Valor, Colunar e Grafo): casos de uso e Teorema CAP / BASE',
          },
        ],
      },
    ],
  },
  {
    id: 'redes-so-cloud',
    title: 'Redes, Sistemas Operacionais e Computação em Nuvem',
    category: 'specific',
    priority: 'P1',
    weeklyShareLabel: 'Bloco de 1h (Enxuto)',
    recurrenceBadge: 'Base Infra · v3',
    infoTitle: 'Estratégia: Redes, SO e Nuvem',
    infoItems: [
      'Ordem recomendada no bloco (1h): Redes (OSI/TCP-IP/CIDR) -> SO (Linux e Windows/AD) -> Computação em Nuvem.',
      'Inclui Windows e Active Directory (GPO, usuários, grupos e suporte técnico) alinhados ao Decreto nº 13.141/2026.',
      'VLAN, Switching, Roteamento, IPv6, Wi-Fi e Shell Script ficaram no pós-edital.',
    ],
    topics: [
      {
        key: 'pcctae-e-redes-protocolos',
        title: 'Redes de Computadores: Modelo OSI, TCP/IP e Protocolos',
        priority: 'P1',
        recurrenceBadge: '35/39 provas · 15/18 E',
        infoTitle: 'Prioridade Muito Alta: Redes e Protocolos',
        infoItems: [
          'Priorize camadas OSI/TCP-IP, portas e protocolos principais e endereçamento IPv4/CIDR básico.',
        ],
        subtopics: [
          {
            id: 'osi-tcpip-protocolos',
            title: 'Modelos OSI e TCP/IP, Portas e Protocolos (HTTP/HTTPS, DNS, DHCP, SSH, SMTP, FTP/SFTP)',
          },
          {
            id: 'ipv4-cidr-basico',
            title: 'IPv4, Máscaras e Sub-redes CIDR (básico)',
          },
        ],
      },
      {
        key: 'pcctae-e-so-linux',
        title: 'Sistemas Operacionais e Ambientes (Linux, Windows e AD)',
        priority: 'P1',
        recurrenceBadge: 'Muito alta · Linux + Windows/AD',
        infoTitle: 'Prioridade Muito Alta: SO, Linux, Windows e AD',
        infoItems: [
          'Além de fundamentos de SO e Linux, a v3 destaca Windows e Active Directory (usuários, grupos, GPO, compartilhamento e suporte técnico).',
        ],
        subtopics: [
          {
            id: 'so-processos-threads-memoria',
            title: 'Processos vs. Threads, Escalonamento de CPU, Deadlock, Memória Virtual e Paginação',
          },
          {
            id: 'linux-administracao-shell',
            title: 'Linux/Unix: Sistema de Arquivos, Permissões (chmod/chown) e Processos',
          },
          {
            id: 'windows-active-directory',
            title: 'Windows / Active Directory: Usuários, Grupos, GPO, compartilhamento de arquivos e suporte técnico ao usuário',
          },
        ],
      },
      {
        key: 'pcctae-e-cloud-virtualizacao',
        title: 'Computação em Nuvem e Virtualização',
        priority: 'P2',
        recurrenceBadge: '25/39 provas · 12/18 E',
        infoTitle: 'Prioridade Alta: Cloud e Virtualização',
        infoItems: [
          'Foco em IaaS, PaaS, SaaS, modelos de implantação, hipervisores Tipo 1 e Tipo 2 vs. containers e escalabilidade elástica.',
        ],
        subtopics: [
          {
            id: 'cloud-modelos-servico',
            title: 'Modelos de Serviço (IaaS, PaaS, SaaS) e Implantação (Pública, Privada, Híbrida, Comunitária)',
          },
          {
            id: 'virtualizacao-hipervisores',
            title: 'Virtualização (Hipervisores Tipo 1 e Tipo 2) vs. Containers e Escalabilidade Elástica',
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
    weeklyShareLabel: 'Bloco de 1h30 (Texto literal da lei)',
    recurrenceBadge: '18/18 Classe E · 100%',
    infoTitle: 'Estratégia: Legislação e Administração Pública',
    infoItems: [
      'Ordem recomendada no bloco (1h30): 8.112/90 -> LGPD e LAI -> 9.784/99 e Dec. 1.171 -> CF/88 -> 11.091/05 (PCCTAE) -> 8.429 e Adm. Pública.',
      'Estude diretamente pelo texto literal da lei, grifando prazos, exceções, proibições e competências, validando com questões.',
    ],
    topics: [
      {
        key: 'pcctae-e-leg-8112',
        title: 'Lei nº 8.112/1990 (Regime Jurídico dos Servidores Públicos Federais)',
        priority: 'P1',
        recurrenceBadge: '36/39 provas · 17/18 E',
        infoTitle: 'Prioridade Muito Alta: Lei nº 8.112/1990',
        infoItems: [
          'Norma nº 1 absoluta de Legislação. Foco em provimento/vacância, estágio probatório, licenças, acumulação, penalidades e PAD.',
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
        key: 'pcctae-e-leg-lgpd-lai',
        title: 'LGPD (Lei nº 13.709/2018) e LAI (Lei nº 12.527/2011)',
        priority: 'P1',
        recurrenceBadge: 'Muito alta · Foco técnico reforçado',
        infoTitle: 'Prioridade Muito Alta: LGPD e LAI',
        infoItems: [
          'Reforçada na v3 com foco técnico em anonimização vs. pseudonimização, RIPD, Encarregado (DPO), Privacy by Design e Poder Público (Arts. 23 a 30).',
        ],
        subtopics: [
          {
            id: 'lgpd-13709',
            title: 'LGPD: Princípios, Dados Sensíveis, Bases Legais, Direitos do Titular, Agentes, Sanções e Poder Público (Arts. 23 a 30)',
          },
          {
            id: 'lgpd-pratica-tecnica',
            title: 'Proteção de Dados na Prática: Anonimização vs. Pseudonimização, RIPD, Encarregado (DPO) e Privacy by Design',
          },
          {
            id: 'lai-12527-7724',
            title: 'LAI: Transparência Ativa/Passiva, Prazos e Classificação de Sigilo',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-9784-etica',
        title: 'Lei nº 9.784/1999 (Processo Administrativo) e Código de Ética',
        priority: 'P1',
        recurrenceBadge: '15/18 E (9.784) · 14/18 E (1.171)',
        infoTitle: 'Prioridade Muito Alta: Processo Adm. e Ética',
        infoItems: [
          'Foco em competência (delegação/avocação), impedimento/suspeição, prazos, recursos e vedações do Decreto nº 1.171/1994.',
        ],
        subtopics: [
          {
            id: 'lei-9784-processo-adm',
            title: 'Lei nº 9.784/1999: Princípios, Competência (Delegação/Avocação), Impedimento/Suspeição, Prazos e Recursos',
          },
          {
            id: 'dec-1171-etica',
            title: 'Decreto nº 1.171/1994 (Código de Ética Profissional do Servidor Público Civil)',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-cf88',
        title: 'Constituição Federal de 1988 (Administração Pública e Direitos)',
        priority: 'P1',
        recurrenceBadge: '34/39 provas · 16/18 E',
        infoTitle: 'Prioridade Muito Alta: CF/88',
        infoItems: [
          'Foco em Administração Pública (Art. 37 a 41) e visão geral de Direitos e Garantias Fundamentais (Art. 5º).',
          'Arts. 205 a 214 e 218 a 219-B foram movidos para o pós-edital.',
        ],
        subtopics: [
          {
            id: 'cf88-art37-41',
            title: 'Da Administração Pública (Art. 37 a 41): Princípios (LIMPE), Cargos, Acumulação e Estabilidade',
          },
          {
            id: 'cf88-direitos-educacao-ct',
            title: 'Direitos e Garantias Fundamentais (Art. 5º, visão geral)',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-pcctae-inclusao',
        title: 'Lei nº 11.091/2005 (PCCTAE: Plano de Carreira)',
        priority: 'P2',
        recurrenceBadge: 'Alta, promovida · v3',
        infoTitle: 'Prioridade Alta: Lei nº 11.091/2005 (PCCTAE)',
        infoItems: [
          'Promovida para o núcleo pré-edital na versão 3 com foco na estrutura de níveis (A a E), ambiente organizacional, atribuições, capacitação, progressão por mérito e incentivo à qualificação.',
        ],
        subtopics: [
          {
            id: 'lei-11091-pcctae',
            title: 'Estrutura do Plano de Carreira: Níveis de Classificação (A a E), Cargos, Ambiente Organizacional e Atribuições',
          },
          {
            id: 'pcctae-desenvolvimento-progressao',
            title: 'Ingresso, Desenvolvimento na Carreira, Capacitação, Progressão por Mérito Profissional e Incentivo à Qualificação',
          },
        ],
      },
      {
        key: 'pcctae-e-leg-improbidade-licitacoes',
        title: 'Improbidade (Lei 8.429/92) e Noções de Adm. Pública',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): Improbidade e Adm. Pública',
        infoItems: [
          'Foco em modalidades dolosas, sujeitos e sanções da Lei nº 8.429/1992 e organização administrativa.',
          'Lei nº 14.133/2021 (Licitações e Contratos) foi movida para o pós-edital.',
        ],
        subtopics: [
          {
            id: 'lei-8429-improbidade',
            title: 'Lei nº 8.429/1992: Modalidades Dolosas, Sujeitos e Sanções (visão geral)',
          },
          {
            id: 'adm-direta-indireta-atos',
            title: 'Organização Administrativa (Direta e Indireta: Autarquias/Fundações), Poderes e Atos Administrativos',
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
    weeklyShareLabel: 'Bloco de 1h (ou 1h30 se necessário)',
    recurrenceBadge: '18/18 Classe E · Enxuta v3',
    infoTitle: 'Estratégia: Engenharia de Software e Arquitetura',
    infoItems: [
      'Ordem recomendada no bloco (1h): Requisitos -> Ágil -> UML -> Processos/RUP -> Testes -> Padrões/Arquitetura -> Git/CI-CD/Docker.',
      'Com os cortes da v3, 1h dá conta; se sentir necessidade de mais fôlego em UML ou Padrões, estenda para 1h30.',
    ],
    topics: [
      {
        key: 'pcctae-e-requisitos',
        title: 'Engenharia de Requisitos',
        priority: 'P1',
        recurrenceBadge: '32/39 provas · 15/18 E',
        infoTitle: 'Prioridade Muito Alta: Requisitos',
        infoItems: [
          'Foco em RF, RNF, Regras de Negócio, rastreabilidade, elicitação básica e especificação (Casos de Uso, Histórias de Usuário e Critérios de Aceite).',
        ],
        subtopics: [
          {
            id: 'classificacao-requisitos',
            title: 'Requisitos Funcionais, Não Funcionais e Regras de Negócio; Rastreabilidade',
          },
          {
            id: 'elicitacao-analise',
            title: 'Técnicas de Elicitação (Entrevistas, Workshops, Prototipação e Brainstorming)',
          },
          {
            id: 'especificacao-rastreabilidade',
            title: 'Especificação: Casos de Uso, Histórias de Usuário e Critérios de Aceite',
          },
        ],
      },
      {
        key: 'pcctae-e-ageis',
        title: 'Metodologias Ágeis (Scrum, Kanban e XP)',
        priority: 'P1',
        recurrenceBadge: '24/39 provas · 15/18 E',
        infoTitle: 'Prioridade Muito Alta: Metodologias Ágeis',
        infoItems: [
          'Domine Manifesto Ágil, Scrum (pilares, papéis, eventos, artefatos), Kanban (WIP, Lead/Cycle Time) e XP.',
        ],
        subtopics: [
          {
            id: 'manifesto-agil',
            title: 'Manifesto Ágil: 4 Valores e 12 Princípios',
          },
          {
            id: 'scrum-completo',
            title: 'Scrum: Pilares Empíricos, Papéis, Eventos e Artefatos',
          },
          {
            id: 'kanban-xp',
            title: 'Kanban (WIP, Lead Time, Cycle Time) e XP (Pair Programming, Refatoração, Entregas Curtas)',
          },
        ],
      },
      {
        key: 'pcctae-e-uml',
        title: 'UML e Modelagem Orientada a Objetos',
        priority: 'P2',
        recurrenceBadge: '24/39 provas · 12/18 E',
        infoTitle: 'Prioridade Alta: UML',
        infoItems: [
          'Diagramas estruturais e comportamentais mais cobrados, com destaque para Classes e Casos de Uso (include/extend).',
        ],
        subtopics: [
          {
            id: 'uml-estruturais',
            title: 'Estruturais: Classes (Multiplicidade, Navegabilidade, Estereótipos), Objetos, Componentes e Implantação',
          },
          {
            id: 'uml-comportamentais',
            title: 'Comportamentais: Casos de Uso (include/extend), Sequência, Atividades e Estados',
          },
        ],
      },
      {
        key: 'pcctae-e-processos-ciclo-vida',
        title: 'Processos de Software e Modelos de Ciclo de Vida',
        priority: 'P1',
        recurrenceBadge: '23/39 provas · 17/18 E',
        infoTitle: 'Prioridade Muito Alta: Processos e RUP',
        infoItems: [
          'Comparação entre Cascata, Incremental, Evolucionário, Prototipação, Espiral de Boehm e RUP (fases e disciplinas).',
        ],
        subtopics: [
          {
            id: 'modelos-tradicionais',
            title: 'Cascata, Incremental, Evolucionário, Prototipação e Modelo Espiral de Boehm',
          },
          {
            id: 'rup-fases-disciplinas',
            title: 'Processo Unificado (RUP): Fases (Concepção, Elaboração, Construção, Transição) e Disciplinas',
          },
        ],
      },
      {
        key: 'pcctae-e-testes-software',
        title: 'Testes de Software, Verificação e Validação',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): Testes de Software',
        infoItems: [
          'BDD e Complexidade Ciclomática foram movidos para o pós-edital na v3.',
        ],
        subtopics: [
          {
            id: 'niveis-tipos-teste',
            title: 'Níveis (Unitário, Integração, Sistema, Aceitação) e Tipos (Regressão, Fumaça, Carga, Estresse)',
          },
          {
            id: 'tecnicas-caixa-branca-preta',
            title: 'Caixa-Branca (cobertura conceitual) e Caixa-Preta (Equivalência e Valor Limite)',
          },
          {
            id: 'tdd-bdd-automacao',
            title: 'Conceitos de TDD, Mocks/Stubs e Automação de Testes',
          },
        ],
      },
      {
        key: 'pcctae-e-padroes-arquitetura',
        title: 'Padrões de Projeto e Arquitetura de Software',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): Padrões e Arquitetura',
        infoItems: [
          'GRASP, Clean Architecture e Event-Driven foram movidos para o pós-edital.',
        ],
        subtopics: [
          {
            id: 'solid-grasp',
            title: 'Princípios SOLID (SRP, OCP, LSP, ISP, DIP)',
          },
          {
            id: 'gof-criacionais-estruturais-comportamentais',
            title: 'Padrões GoF: Criacionais, Estruturais e Comportamentais (visão conceitual e propósito)',
          },
          {
            id: 'arquitetura-mvc-soa-microsservicos',
            title: 'Estilos Arquiteturais: Camadas, MVC, SOA e Microsserviços (conceito)',
          },
        ],
      },
      {
        key: 'pcctae-e-devops-git-containers',
        title: 'Versionamento, CI/CD, DevOps e Containers',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): Git, CI/CD e Docker',
        infoItems: [
          'Git rebase/cherry-pick/GitFlow e Kubernetes foram movidos para o pós-edital.',
        ],
        subtopics: [
          {
            id: 'git-controle-versao',
            title: 'Git (Branching e Merge), conceito de DevOps/CI-CD e Docker (conceito)',
          },
        ],
      },
    ],
  },
  {
    id: 'seguranca-governanca-ti',
    title: 'Segurança da Informação e Governança de TI',
    category: 'specific',
    priority: 'P1',
    weeklyShareLabel: 'Bloco de 1h (Enxuto)',
    recurrenceBadge: 'Decreto 13.141/2026 · v3',
    infoTitle: 'Estratégia: Segurança da Informação e Governança de TI',
    infoItems: [
      'Ordem recomendada no bloco (1h): Autenticação/Acesso e Seg. Redes -> Criptografia/ICP-Brasil -> Governança (ITIL/COBIT/IN 94) -> OWASP/ISO 27000.',
      'ECC, SAML, ISO 27005 e objetivos detalhados do COBIT 2019 ficaram reservados para o pós-edital.',
    ],
    topics: [
      {
        key: 'pcctae-e-seguranca-acesso',
        title: 'Controles de Acesso, Autenticação e Segurança de Redes',
        priority: 'P1',
        recurrenceBadge: '36/39 provas · 17/18 E',
        infoTitle: 'Prioridade Muito Alta: Controles de Acesso',
        infoItems: [
          'Foco em MFA, OAuth 2.0, OpenID Connect, JWT, LDAP/AD, Firewall, WAF, IDS/IPS, VPN, DMZ e backups.',
        ],
        subtopics: [
          {
            id: 'autenticacao-oauth-jwt-ldap',
            title: 'Autenticação e Autorização: MFA, OAuth 2.0, OpenID Connect, JWT e LDAP/Active Directory',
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
        recurrenceBadge: '29/39 provas · 13/18 E',
        infoTitle: 'Prioridade Alta: Criptografia e ICP-Brasil',
        infoItems: [
          'Diferença entre AES, RSA, SHA-256, assinatura digital, certificado X.509, PKI, ICP-Brasil e TLS/HTTPS.',
        ],
        subtopics: [
          {
            id: 'cripto-simetrica-assimetrica-hash',
            title: 'Criptografia Simétrica (AES), Assimétrica (RSA) e Funções Hash (SHA-256)',
          },
          {
            id: 'assinatura-certificado-icp',
            title: 'Assinatura Digital vs. Certificado Digital (X.509), PKI, ICP-Brasil e TLS/HTTPS',
          },
        ],
      },
      {
        key: 'pcctae-e-governanca-itil-cobit',
        title: 'Governança e Gestão de TI (ITIL 4, COBIT 2019 e IN 94/2022)',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): Governança de TI',
        infoItems: [
          'Promovido para o núcleo pré-edital na versão 3 com foco conceitual em ITIL 4, COBIT 2019 (governança vs. gestão) e visão geral da IN SGD/ME nº 94/2022.',
        ],
        subtopics: [
          {
            id: 'itil-v4-servicos',
            title: 'ITIL 4: Cadeia de Valor e Práticas (Incidentes, Problemas, Mudanças, Nível de Serviço e Central de Serviços)',
          },
          {
            id: 'cobit-governanca',
            title: 'COBIT 2019: Governança vs. Gestão (conceito)',
          },
          {
            id: 'contratacoes-ti-in94',
            title: 'IN SGD/ME nº 94/2022: visão geral (ETP, TR, Mapa de Riscos e papéis na contratação)',
          },
        ],
      },
      {
        key: 'pcctae-e-owasp-iso27000',
        title: 'Segurança Web (OWASP Top 10) e Normas ISO/IEC 27000',
        priority: 'P2',
        recurrenceBadge: 'Alta, enxuta · v3',
        infoTitle: 'Prioridade Alta (Enxuta): OWASP e ISO 27000',
        infoItems: [
          'Foco em SQL Injection, XSS, CSRF, Broken Access Control e conceitos de ISO/IEC 27001 e 27002 (ISO 27005 no pós-edital).',
        ],
        subtopics: [
          {
            id: 'owasp-vulnerabilidades-web',
            title: 'OWASP Top 10: SQL Injection, XSS, CSRF, Broken Access Control e Mitigação',
          },
          {
            id: 'iso-27001-27002-27005',
            title: 'ABNT NBR ISO/IEC 27001 e 27002 (conceito e controles)',
          },
        ],
      },
    ],
  },
  {
    id: 'eventuais-governanca-basicas',
    title: 'Disciplinas Eventuais e Pós-Edital (Blindagem: não estudar agora)',
    category: 'basic',
    priority: 'P4',
    weeklyShareLabel: 'Pós-edital',
    recurrenceBadge: 'Blindagem v3',
    infoTitle: 'Blindagem: Conteúdo Reservado para o Pós-Edital',
    infoItems: [
      'Agrupa os 5 grupos reservados para o pós-edital na versão 3: Linguagens e Frameworks, itens específicos movidos na v3, aprofundamentos antigos (v1), temas eventuais de TI e legislação/básicas eventuais.',
      'Não devem consumir tempo fixo no pré-edital enquanto os blocos 1 a 7 não estiverem consolidados.',
    ],
    topics: [
      {
        key: 'pcctae-e-java-spring',
        title: 'Java, Ecossistema JEE e Spring Framework',
        priority: 'P3',
        recurrenceBadge: 'Pós-edital',
        infoTitle: 'Pós-edital: Java / JEE / Spring',
        infoItems: [
          'Reservado para o pós-edital conforme a estratégia enxuta v3.',
        ],
        subtopics: [
          {
            id: 'java-core-colecoes',
            title: 'Java Core, Stream, JPA/Hibernate e Spring Framework',
          },
        ],
      },
      {
        key: 'pcctae-e-js-ts-frontend',
        title: 'JavaScript, TypeScript e Frameworks Front-end',
        priority: 'P3',
        recurrenceBadge: 'Pós-edital',
        infoTitle: 'Pós-edital: JS / TS / Frameworks',
        infoItems: [
          'Reservado para o pós-edital conforme a estratégia enxuta v3.',
        ],
        subtopics: [
          {
            id: 'js-es6-assincrono',
            title: 'JavaScript ES6+, TypeScript, React, Angular, Vue e Node.js',
          },
        ],
      },
      {
        key: 'pcctae-e-php',
        title: 'Desenvolvimento Server-side com PHP',
        priority: 'P3',
        recurrenceBadge: 'Pós-edital',
        infoTitle: 'Pós-edital: PHP',
        infoItems: [
          'Reservado para o pós-edital conforme a estratégia enxuta v3.',
        ],
        subtopics: [
          {
            id: 'php-sintaxe-poo',
            title: 'PHP: POO, superglobais e PDO',
          },
        ],
      },
      {
        key: 'pcctae-e-python',
        title: 'Programação com Python',
        priority: 'P3',
        recurrenceBadge: 'Pós-edital',
        infoTitle: 'Pós-edital: Python',
        infoItems: [
          'Reservado para o pós-edital conforme a estratégia enxuta v3.',
        ],
        subtopics: [
          {
            id: 'python-estruturas-slicing',
            title: 'Python: estruturas de dados, decorators e geradores',
          },
        ],
      },
      {
        key: 'pcctae-e-webservices-apis',
        title: 'Itens Específicos Movidos para o Pós-Edital (v3)',
        priority: 'P4',
        recurrenceBadge: 'Pós-edital v3',
        infoTitle: 'Recortes específicos movidos na v3',
        infoItems: [
          'Aprofundamentos retirados do pré-edital para manter os blocos enxutos de 1h e 1h30.',
        ],
        subtopics: [
          {
            id: 'v3-web-front',
            title: 'CSS3 detalhado (Flexbox, Grid, Media Queries), LocalStorage/SessionStorage, OpenAPI/Swagger e SOAP/WSDL',
          },
          {
            id: 'v3-banco-dados',
            title: 'PostgreSQL específico (JSONB, Array, PL/pgSQL), Triggers, Stored Procedures, Funções de Janela, Planos de Execução, Timestamp e BCNF',
          },
          {
            id: 'v3-infra-eng-seg',
            title: 'VLAN, Switching, Roteamento, IPv6, Wi-Fi e Shell Script; GRASP, Clean Architecture, Event-Driven, Etnografia/JAD, BDD, Complexidade Ciclomática, Git rebase/cherry-pick/GitFlow e Kubernetes; ECC, SAML, ISO 27005 e objetivos detalhados do COBIT 2019',
          },
        ],
      },
      {
        key: 'pcctae-e-sgbds',
        title: 'Aprofundamentos Antigos (v1)',
        priority: 'P4',
        recurrenceBadge: 'Pós-edital v1',
        infoTitle: 'Aprofundamentos antigos reservados ao pós-edital',
        infoItems: [
          'Estudar somente se vier explicitamente no edital publicado.',
        ],
        subtopics: [
          {
            id: 'v1-aprofundamentos',
            title: 'XSD, XSLT, UDDI, WS-Security e WS-BPEL; 4FN e 5FN; rotações AVL e implementações avançadas de grafos/HeapSort; detalhes específicos de Oracle, SQL Server, MySQL (InnoDB/MyISAM), pg_hba.conf e Vacuum',
          },
        ],
      },
      {
        key: 'pcctae-e-compiladores-paradigmas',
        title: 'Temas Eventuais de TI (Compiladores, BPMN/PMBOK, CMS, IA, UX, Qualidade)',
        priority: 'P4',
        recurrenceBadge: 'Pós-edital',
        infoTitle: 'Temas eventuais de TI',
        infoItems: [
          'Agrupamento do pós-edital conforme tabela de blindagem da v3.',
        ],
        subtopics: [
          {
            id: 'eventuais-compiladores-bpmn',
            title: 'Compiladores, Autômatos e Paradigmas; BPMN e PMBOK (EAP, PERT/CPM, Valor Agregado)',
          },
          {
            id: 'eventuais-cms-ia',
            title: 'CMS (WordPress/Drupal/Plone); IA Generativa e LLMs no setor público',
          },
          {
            id: 'eventuais-ux-qualidade',
            title: 'IHC/UX e Acessibilidade Web (WCAG/eMAG); ISO 25010, CMMI, MPS.BR e APF',
          },
        ],
      },
      {
        key: 'pcctae-e-rlm',
        title: 'Legislação e Básicas Eventuais',
        priority: 'P4',
        recurrenceBadge: 'Pós-edital',
        infoTitle: 'Legislação e básicas reservadas ao pós-edital',
        infoItems: [
          'Incluir no plano apenas se exigidas pelo edital oficial da UFF (COSEAC) ou IFRJ.',
        ],
        subtopics: [
          {
            id: 'eventuais-leis',
            title: 'Lei nº 14.133/2021 (Licitações e Contratos); Decreto nº 6.029/2007; Decreto nº 7.724/2012; CF/88 Arts. 205 a 214 e 218 a 219-B',
          },
          {
            id: 'eventuais-basicas-inclusao',
            title: 'RLM; Informática Básica; Língua Inglesa; Acessibilidade/Inclusão (Leis 10.048, 10.098, 10.436, 13.146); Igualdade Racial (Lei 12.288/10); estatuto/regimento local',
          },
        ],
      },
    ],
  },
];
