import { PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES } from '../data/pcctaeLevelESystemsPlan';
import {
  normalizeSearchQuery,
  type LoadedExamStudyGuide,
} from './studyContentsService';

export const POST_EDITAL_DISCIPLINE_ID = 'eventuais-governanca-basicas';

export interface TopicMatchInfo {
  topicKey: string;
  topicTitle: string;
  disciplineId: string;
  disciplineTitle: string;
  isPostEdital: boolean;
}

export interface MatchedExamItem {
  id: string;
  discipline: string;
  parentTitle: string;
  itemTitle: string;
  matches: TopicMatchInfo[];
  isPostEditalOnly: boolean;
}

export interface UncoveredExamItem {
  id: string;
  discipline: string;
  parentTitle: string;
  itemTitle: string;
}

export interface UnmatchedPlanTopic {
  topicKey: string;
  topicTitle: string;
  disciplineId: string;
  disciplineTitle: string;
  isPostEdital: boolean;
}

export interface ExamCompatibilityResult {
  examId: string;
  examTitle: string;
  compatibilityPercentage: number;
  totalExamItems: number;
  coveredItemsCount: number;
  coveredByCoreCount: number;
  coveredByPostEditalCount: number;
  potentialPostEditalCount: number;
  uncoveredItemsCount: number;
  unmatchedPlanTopicsCount: number;
  covered: MatchedExamItem[];
  uncovered: UncoveredExamItem[];
  unmatchedPlanTopics: UnmatchedPlanTopic[];
}

const PCCTAE_TOPIC_PATTERNS: Record<string, string[]> = {
  'pcctae-e-poo': [
    'orientacao a objetos',
    'orientada a objetos',
    'orientado a objetos',
    'poo',
    'polimorfismo',
    'encapsulamento',
    'heranca',
    'abstracao',
    'classe abstrata',
    'classes abstratas',
    'sobrecarga',
    'sobrescrita',
  ],
  'pcctae-e-estruturas-dados': [
    'estrutura de dados',
    'estruturas de dados',
    'algoritmo',
    'algoritmos',
    'complexidade',
    'big-o',
    'arvore binaria',
    'arvores binarias',
    'arvores',
    'pilha',
    'pilhas',
    'fila',
    'filas',
    'grafo',
    'grafos',
    'tabela hash',
    'hashing',
    'ordenacao',
    'recursividade',
    'listas lineares',
    'lista linear',
    'vetores e matrizes',
  ],
  'pcctae-e-html-css': [
    'html',
    'html5',
    'xhtml',
    'css',
    'css3',
    'dom',
    'flexbox',
    'responsivo',
    'web responsivo',
  ],
  'pcctae-e-webservices-apis': [
    'web service',
    'web services',
    'webservice',
    'api',
    'apis',
    'rest',
    'restful',
    'soap',
    'wsdl',
    'json',
    'xml',
    'xsd',
    'xslt',
    'openapi',
    'swagger',
  ],
  'pcctae-e-compiladores-paradigmas': [
    'compilador',
    'compiladores',
    'compilacao',
    'automato',
    'automatos',
    'paradigma',
    'paradigmas',
    'analise lexica',
    'analise sintatica',
    'linguagem formal',
    'linguagens formais',
    'linkedicao',
    'interpretador',
    'interpretadores',
  ],
  'pcctae-e-processos-ciclo-vida': [
    'processo de software',
    'processos de software',
    'ciclo de vida',
    'rup',
    'processo unificado',
    'espiral',
    'cascata',
    'prototipacao',
    'modelos de processo',
    'modelo de processo',
    'metodologias de desenvolvimento',
  ],
  'pcctae-e-requisitos': [
    'requisito',
    'requisitos',
    'elicitacao',
    'caso de uso',
    'casos de uso',
    'historia de usuario',
    'historias de usuario',
    'user stories',
    'rastreabilidade',
    'regras de negocio',
  ],
  'pcctae-e-ageis': [
    'agil',
    'ageis',
    'scrum',
    'kanban',
    'extreme programming',
    'xp',
    'manifesto agil',
    'product backlog',
  ],
  'pcctae-e-padroes-arquitetura': [
    'padroes de projeto',
    'padrao de projeto',
    'padroes de projetos',
    'design pattern',
    'gof',
    'solid',
    'grasp',
    'arquitetura de software',
    'projeto de arquitetura',
    'arquitetura cliente-servidor',
    'arquitetura cliente/servidor',
    'arquitetura de sistemas distribuidos',
    'arquitetura web',
    'multicamadas',
    'mvc',
    'soa',
    'arquitetura orientada a servico',
    'microsservico',
    'microsservicos',
    'microservico',
    'clean architecture',
    'interoperabilidade',
  ],
  'pcctae-e-testes-software': [
    'teste de software',
    'testes de software',
    'teste de programas',
    'testes de programas',
    'verificacao e validacao',
    'caixa-branca',
    'caixa-preta',
    'tdd',
    'bdd',
    'atdd',
    'teste unitario',
    'testes unitarios',
    'regressao',
    'automacao de testes',
    'testar sistema',
  ],
  'pcctae-e-uml': [
    'uml',
    'diagrama de classes',
    'diagrama de sequencia',
    'diagrama de atividades',
    'diagrama de estados',
    'modelagem orientada a objetos',
    'modelagem de software',
  ],
  'pcctae-e-gerencia-projetos': [
    'pmbok',
    'gerencia de projetos',
    'gerenciamento de projetos',
    'gestao de projetos',
    'eap',
    'wbs',
    'pert',
    'cpm',
    'valor agregado',
    'prince 2',
  ],
  'pcctae-e-devops-git-containers': [
    'git',
    'controle de versao',
    'versionamento',
    'devops',
    'ci/cd',
    'integracao continua',
    'entrega continua',
    'docker',
    'kubernetes',
    'container',
    'containers',
    'conteiner',
    'conteineres',
  ],
  'pcctae-e-sql': [
    'sql',
    'ddl',
    'dml',
    'dql',
    'dcl',
    'dtl',
    'join',
    'stored procedure',
    'trigger',
    'triggers',
    'cursor',
    'cursores',
  ],
  'pcctae-e-modelagem-er': [
    'modelagem de dados',
    'modelagem conceitual',
    'modelagem logica',
    'modelagem relacional',
    'entidade-relacionamento',
    'entidade relacionamento',
    'modelo relacional',
    'modelo de dados relacional',
    'banco de dados relacional',
    'bancos de dados relacionais',
    'projeto conceitual',
    'projeto logico e fisico',
    'mer',
    'der',
    'chave primaria',
    'chave estrangeira',
    'integridade referencial',
    'sgbdr',
    'algebra relacional',
    'abordagem de bancos de dados',
    'administrador de banco de dados',
    'dba',
    'arquitetura ansi',
  ],
  'pcctae-e-sgbds': [
    'postgresql',
    'postgres',
    'mysql',
    'mariadb',
    'oracle',
    'sql server',
    'sgbd',
    'sgbds',
    'pl/pgsql',
    'db2',
  ],
  'pcctae-e-acid-transacoes': [
    'acid',
    'transacao',
    'transacoes',
    'concorrencia',
    'isolamento',
    'deadlock',
    'mvcc',
    'arvore b',
    'indice',
    'indices',
  ],
  'pcctae-e-normalizacao': [
    'normalizacao',
    'forma normal',
    'formas normais',
    'bcnf',
    '1fn',
    '2fn',
    '3fn',
    'dependencia funcional',
    'dependencias funcionais',
  ],
  'pcctae-e-seguranca-acesso': [
    'controle de acesso',
    'controles de acesso',
    'autenticacao',
    'autorizacao',
    'oauth',
    'openid',
    'jwt',
    'saml',
    'ldap',
    'active directory',
    'firewall',
    'firewalls',
    'waf',
    'ids',
    'ips',
    'vpn',
    'vpns',
    'dmz',
    'backup',
    'mfa',
    'sso',
    'seguranca da informacao',
    'seguranca de informacao',
    'seguranca de redes',
    'perimetro de seguranca',
    'politicas de seguranca',
  ],
  'pcctae-e-criptografia-pki': [
    'criptografia',
    'assinatura digital',
    'assinatura eletronica',
    'certificado digital',
    'certificados digitais',
    'certificacao digital',
    'icp-brasil',
    'pki',
    'aes',
    'rsa',
    'sha-256',
    'tls',
    'https',
    'hash',
  ],
  'pcctae-e-redes-protocolos': [
    'redes de computadores',
    'modelo osi',
    'tcp/ip',
    'ipv4',
    'ipv6',
    'cidr',
    'sub-rede',
    'subredes',
    'dns',
    'dhcp',
    'smtp',
    'ssh',
    'ftp',
    'sftp',
    'vlan',
    'vlans',
    'switching',
    'roteamento',
    'wi-fi',
    'http',
    'redes sem fio',
    'cabeamento estruturado',
    'ethernet',
    'snmp',
    'ospf',
    'bgp',
    'voip',
    'camada osi',
    'udp',
    'switches',
    'roteadores',
    'wlan',
    'redes locais',
    'trafego de rede',
  ],
  'pcctae-e-so-linux': [
    'sistema operacional',
    'sistemas operacionais',
    'linux',
    'unix',
    'shell script',
    'bash',
    'chmod',
    'chown',
    'escalonamento',
    'memoria virtual',
    'paginacao',
    'processos e threads',
    'gerencia de processador',
    'gerencia de memoria',
    'sistemas de arquivos',
    'windows server',
    'windows 10',
    'windows 11',
    'ambientes linux',
    'powershell',
  ],
  'pcctae-e-cloud-virtualizacao': [
    'nuvem',
    'cloud',
    'iaas',
    'paas',
    'saas',
    'faas',
    'serverless',
    'virtualizacao',
    'hipervisor',
    'vmware',
    'cluster',
    'grid',
  ],
  'pcctae-e-owasp-iso27000': [
    'owasp',
    'sql injection',
    'xss',
    'csrf',
    '27001',
    '27002',
    '27005',
    'vulnerabilidade',
    'vulnerabilidades',
    'malware',
    'malwares',
    'ataques',
    'sast',
    'dast',
    'pentest',
    'programacao segura',
  ],
  'pcctae-e-pt-interpretacao-coesao': [
    'lingua portuguesa',
    'interpretacao',
    'compreensao',
    'tipologia textual',
    'genero textual',
    'generos textuais',
    'coesao',
    'coerencia',
    'reescrita',
    'leitura',
    'intertextualidade',
    'variacao linguistica',
    'variacoes linguisticas',
    'texto e discurso',
    'referenciacao',
  ],
  'pcctae-e-pt-morfossintaxe': [
    'morfologia',
    'sintaxe',
    'morfossintaxe',
    'concordancia',
    'regencia',
    'colocacao pronominal',
    'colocacao',
    'conjuncao',
    'conjuncoes',
    'conectores',
    'pronome',
    'pronomes',
    'verbo',
    'verbos',
    'classes de palavras',
    'vozes verbais',
    'flexao nominal',
    'formacao de palavras',
    'preposicoes',
  ],
  'pcctae-e-pt-pontuacao-crase-ortografia': [
    'pontuacao',
    'crase',
    'ortografia',
    'acentuacao',
    'semantica',
    'virgula',
    'denotacao',
    'conotacao',
    'figuras de linguagem',
    'significacao das palavras',
    'lexico',
    'estilistica',
  ],
  'pcctae-e-leg-8112': [
    '8.112',
    '8112',
    'regime juridico',
    'servidor publico',
    'servidores publicos',
    'pad',
    'estagio probatorio',
    'provimento',
    'direitos e vantagens',
    'regime disciplinar',
    'seguridade social',
    'tempo de servico',
    'direito de peticao',
    'reintegracao',
    'reconducao',
    'aproveitamento',
    'ferias',
    'vencimento',
    'remuneracao',
    'acumulacao de cargos',
    'licencas',
    'afastamentos',
  ],
  'pcctae-e-leg-cf88': [
    'constituicao',
    'cf/88',
    'art. 37',
    'art. 5',
    'art. 1',
    'limpe',
    'direitos e garantias',
    'ciencia, tecnologia',
  ],
  'pcctae-e-leg-9784-etica': [
    '9.784',
    '9784',
    'processo administrativo',
    '1.171',
    '1171',
    '8.027',
    '8027',
    'codigo de etica',
    'etica no servico',
    'etica e moral',
    'etica na administracao',
    '6.029',
    '6029',
  ],
  'pcctae-e-leg-lgpd-lai': [
    'lgpd',
    '13.709',
    '13709',
    'protecao de dados',
    'lai',
    '12.527',
    '12527',
    'acesso a informacao',
    '7.724',
    '7724',
  ],
  'pcctae-e-leg-improbidade-licitacoes': [
    '8.429',
    '8429',
    'improbidade',
    '14.133',
    '14133',
    'licitac',
    'compras publicas',
    'atos administrativos',
    'organizacao administrativa',
    'poderes administrativos',
    'administracao direta',
    'administracao indireta',
  ],
  'pcctae-e-leg-pcctae-inclusao': [
    '11.091',
    '11091',
    'pcctae',
    '10.048',
    '10.098',
    '10.436',
    '13.146',
    'pessoa com deficiencia',
    'igualdade racial',
    '12.288',
  ],
  'pcctae-e-java-spring': [
    'java',
    'java ee',
    'j2ee',
    'jee',
    'jakarta',
    'spring',
    'hibernate',
    'jpa',
    'jdbc',
    'servlet',
    'jsp',
    'jsf',
    'jndi',
    'maven',
  ],
  'pcctae-e-js-ts-frontend': [
    'javascript',
    'typescript',
    'ecmascript',
    'es6',
    'angular',
    'angularjs',
    'react',
    'vue',
    'node.js',
    'nodejs',
    'jquery',
    'ajax',
  ],
  'pcctae-e-php': ['php', 'laravel', 'pdo'],
  'pcctae-e-python': ['python', 'django', 'flask'],
  'pcctae-e-cms-portais': ['wordpress', 'drupal', 'plone', 'cms', 'joomla'],
  'pcctae-e-bi-dw-nosql': [
    'data warehouse',
    'data mart',
    'data mining',
    'olap',
    'etl',
    'business intelligence',
    'self bi',
    'modelagem multidimensional',
    'bancos de dados multidimensionais',
    'nosql',
    'mongodb',
    'redis',
    'big data',
    'teorema cap',
    'esquema estrela',
  ],
  'pcctae-e-governanca-dados': [
    'governanca de dados',
    'dmbok',
    'dama',
    'data steward',
    'data owner',
    'data custodian',
    'qualidade de dados',
    'catalogo de dados',
    'metadados',
  ],
  'pcctae-e-governanca-itil-cobit': [
    'itil',
    'cobit',
    'governanca de ti',
    'governanca de tic',
    'in 94',
    'in 04',
    'in 01',
    'in sgd',
    '94/2022',
    'gestao de servicos de ti',
    'gerenciamento de incidentes',
    'contratacao de solucoes de ti',
    'contratacao de solucoes de tecnologia',
    'val it',
    'sisp',
    'iso/iec 20000',
    'iso 20000',
  ],
  'pcctae-e-ia-generativa': [
    'ia generativa',
    'inteligencia artificial',
    'llm',
  ],
  'pcctae-e-usabilidade-acessibilidade': [
    'usabilidade',
    'ihc',
    'interacao homem-maquina',
    'ux',
    'nielsen',
    'wcag',
    'emag',
    'w3c',
    'wai-aria',
    'acessibilidade digital',
    'acessibilidade web',
    'acessibilidade na internet',
    'interface com o usuario',
    'interface de interacao',
  ],
  'pcctae-e-qualidade-metricas': [
    'iso 25010',
    'iso/iec 25010',
    'iso/iec 25000',
    '25010',
    '9126',
    'cmmi',
    'mps.br',
    'mpsbr',
    'pontos de funcao',
    'ifpug',
    'apf',
    'qualidade de software',
    'metricas de software',
    'garantia da qualidade',
  ],
  'pcctae-e-rlm': [
    'raciocinio logico',
    'logica proposicional',
    'tabela-verdade',
    'tabelas-verdade',
    'equivalencia logica',
    'matematica',
    'probabilidade',
    'analise combinatoria',
    'porcentagem',
    'porcentagens',
    'regra de tres',
    'conjuntos',
    'juros simples',
    'juros compostos',
    'razao',
    'proporcao',
    'equacoes de 1',
    'diagramas logicos',
    'combinacao simples',
    'principio fundamental da contagem',
    'logica argumentativa',
    'raciocinio sequencial',
    'logica de predicados',
  ],
  'pcctae-e-informatica-ingles': [
    'ingles',
    'lingua inglesa',
    'falsos cognatos',
    'phrasal verbs',
    'libreoffice',
    'ms word',
    'ms excel',
    'microsoft word',
    'microsoft excel',
    'microsoft office',
    'powerpoint',
    'power point',
    'writer',
    'calc',
    'correio eletronico',
    'navegador',
    'informatica basica',
    'aplicativos de escritorio',
  ],
};

function matchesAnyPattern(text: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    const normalizedPattern = normalizeSearchQuery(pattern);
    if (normalizedPattern.length <= 4 && !normalizedPattern.includes('.')) {
      const escaped = normalizedPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`);
      return regex.test(text);
    }
    return text.includes(normalizedPattern);
  });
}

const INDEXED_PCCTAE_TOPICS = PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.flatMap(
  (discipline) =>
    discipline.topics.map((topic) => ({
      topicKey: topic.key,
      topicTitle: topic.title,
      disciplineId: discipline.id,
      disciplineTitle: discipline.title,
      isPostEdital: discipline.id === POST_EDITAL_DISCIPLINE_ID,
      patterns: PCCTAE_TOPIC_PATTERNS[topic.key] ?? [],
    }))
);

function isBasicDiscipline(disciplineName: string): boolean {
  const normalized = normalizeSearchQuery(disciplineName);
  return (
    normalized.includes('lingua portuguesa') ||
    normalized.includes('portugues') ||
    normalized.includes('ingles') ||
    normalized.includes('raciocinio logico') ||
    normalized.includes('matematica') ||
    normalized.includes('legislacao') ||
    normalized.includes('administracao publica') ||
    normalized.includes('conhecimentos gerais') ||
    normalized.includes('direitos e deveres') ||
    normalized.includes('8.112') ||
    normalized.includes('informatica')
  );
}

function normalizeSlashSpacing(text: string): string {
  return text.replace(/\s*\/\s*/g, '/');
}

export function compareExamWithPcctae(
  entry: LoadedExamStudyGuide,
  includePostEdital: boolean
): ExamCompatibilityResult {
  const covered: MatchedExamItem[] = [];
  const uncovered: UncoveredExamItem[] = [];
  const matchedTopicKeys = new Set<string>();
  let coveredByCoreCount = 0;
  let coveredByPostEditalCount = 0;
  let potentialPostEditalCount = 0;

  for (const section of entry.studyGuide.syllabus) {
    const useParentContext = isBasicDiscipline(section.discipline);

    for (const group of section.groups) {
      for (const item of group.items) {
        const units =
          item.subtopics && item.subtopics.length > 0
            ? item.subtopics.map((subtopic, index) => ({
                id: `${section.id}-${group.id}-${item.id}-sub-${index}`,
                parentTitle: item.title,
                text: subtopic,
              }))
            : [
                {
                  id: `${section.id}-${group.id}-${item.id}`,
                  parentTitle: section.discipline,
                  text: item.title,
                },
              ];

        for (const unit of units) {
          const primaryText = normalizeSlashSpacing(
            normalizeSearchQuery(unit.text)
          );
          const searchableText = useParentContext
            ? normalizeSlashSpacing(
                normalizeSearchQuery(
                  `${section.discipline} ${item.title} ${unit.text}`
                )
              )
            : primaryText;

          const allMatches: TopicMatchInfo[] = [];
          for (const candidate of INDEXED_PCCTAE_TOPICS) {
            if (
              candidate.patterns.length > 0 &&
              matchesAnyPattern(searchableText, candidate.patterns)
            ) {
              allMatches.push({
                topicKey: candidate.topicKey,
                topicTitle: candidate.topicTitle,
                disciplineId: candidate.disciplineId,
                disciplineTitle: candidate.disciplineTitle,
                isPostEdital: candidate.isPostEdital,
              });
            }
          }

          const coreMatches = allMatches.filter((match) => !match.isPostEdital);
          const postEditalMatches = allMatches.filter(
            (match) => match.isPostEdital
          );
          const activeMatches = includePostEdital ? allMatches : coreMatches;

          if (coreMatches.length === 0 && postEditalMatches.length > 0) {
            potentialPostEditalCount += 1;
          }

          if (activeMatches.length > 0) {
            for (const match of activeMatches) {
              matchedTopicKeys.add(match.topicKey);
            }
            const isPostEditalOnly = coreMatches.length === 0;
            if (isPostEditalOnly) {
              coveredByPostEditalCount += 1;
            } else {
              coveredByCoreCount += 1;
            }

            covered.push({
              id: unit.id,
              discipline: section.discipline,
              parentTitle: unit.parentTitle,
              itemTitle: unit.text,
              matches: activeMatches,
              isPostEditalOnly,
            });
          } else {
            uncovered.push({
              id: unit.id,
              discipline: section.discipline,
              parentTitle: unit.parentTitle,
              itemTitle: unit.text,
            });
          }
        }
      }
    }
  }

  const totalExamItems = covered.length + uncovered.length;
  const coveredItemsCount = covered.length;
  const compatibilityPercentage =
    totalExamItems > 0
      ? Math.round((coveredItemsCount / totalExamItems) * 100)
      : 0;

  const unmatchedPlanTopics: UnmatchedPlanTopic[] = INDEXED_PCCTAE_TOPICS.filter(
    (candidate) =>
      (includePostEdital || !candidate.isPostEdital) &&
      !matchedTopicKeys.has(candidate.topicKey)
  ).map((candidate) => ({
    topicKey: candidate.topicKey,
    topicTitle: candidate.topicTitle,
    disciplineId: candidate.disciplineId,
    disciplineTitle: candidate.disciplineTitle,
    isPostEdital: candidate.isPostEdital,
  }));

  return {
    examId: entry.exam.id,
    examTitle: entry.exam.title,
    compatibilityPercentage,
    totalExamItems,
    coveredItemsCount,
    coveredByCoreCount,
    coveredByPostEditalCount,
    potentialPostEditalCount,
    uncoveredItemsCount: uncovered.length,
    unmatchedPlanTopicsCount: unmatchedPlanTopics.length,
    covered,
    uncovered,
    unmatchedPlanTopics,
  };
}
