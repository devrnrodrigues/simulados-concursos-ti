import type { ExamIndexItem } from '../types/exam';
import type { ExamStudyGuide } from '../types/studyGuide';
import { fetchExamStudyGuide } from './studyGuideService';

export interface LoadedExamStudyGuide {
  exam: ExamIndexItem;
  studyGuide: ExamStudyGuide;
}

export interface TopicOccurrence {
  examId: string;
  examTitle: string;
  notice: string | null;
  roleCode: string | null;
  board: string;
  educationLevel: string | null;
  discipline: string;
  originalTitle: string;
  sourceReference: string;
  subtopics: string[];
}

export interface ConsolidatedStudyTopic {
  key: string;
  title: string;
  category: 'basic' | 'specific';
  occurrences: TopicOccurrence[];
  examIds: string[];
  recurrenceCount: number;
  recurrencePercentage: number;
  searchText: string;
}

const CANONICAL_TOPIC_RULES: Array<{
  key: string;
  title: string;
  category: 'basic' | 'specific';
  patterns: string[];
}> = [
  {
    key: 'lingua-portuguesa',
    title: 'Língua Portuguesa',
    category: 'basic',
    patterns: [
      'lingua portuguesa',
      'variacao linguistica',
      'ortografia',
      'morfologia',
      'sintaxe',
      'estilistica',
      'compreensao e interpretacao',
      'acentuacao',
      'concordancia',
      'regencia',
      'crase',
      'pontuacao',
      'estrutura da frase',
      'linguagem e suas diferentes funcoes',
      'leitura: interpretacao',
      'producao textual',
      'redacao, generos',
    ],
  },
  {
    key: 'ingles',
    title: 'Língua Inglesa',
    category: 'basic',
    patterns: [
      'ingles',
      'lingua inglesa',
      'phrasal verbs',
      'falsos cognatos',
      'verbos modais',
      'tempos verbais',
      'graus comparativo',
      'prefixos e sufixos',
      'classes de palavras',
      'verbos regulares',
    ],
  },
  {
    key: 'administracao-publica-e-legislacao',
    title: 'Administração Pública, Ética e Legislação',
    category: 'basic',
    patterns: [
      'administracao publica',
      'etica e servico publico',
      'etica e direito administrativo',
      'etica no servico publico',
      'normas constitucionais',
      'constituicao',
      '8.112',
      '1.171',
      '8.429',
      '9.784',
      '11.091',
      '9.758',
      '12.527',
      '7.724',
      '13.146',
      '14.540',
      'igualdade racial',
      'manual de redacao',
      'processo administrativo',
      'responsabilidade e regime juridico',
      'legislacao administrativa',
      'legislacao constitucional',
      'diretrizes orcamentarias',
    ],
  },
  {
    key: 'legislacao-ti-e-governanca-digital',
    title: 'Legislação de TI, Licitações e Proteção de Dados',
    category: 'specific',
    patterns: [
      '14.133',
      '13.709',
      'lgpd',
      '14.129',
      'governo digital',
      '12.069',
      '9.756',
      '12.572',
      '12.965',
      'marco civil',
      'in sgd',
      'legislacao e governanca',
      'tecnologia da informacao na administracao publica',
    ],
  },
  {
    key: 'banco-de-dados-e-sql',
    title: 'Banco de Dados, Modelagem e SQL',
    category: 'specific',
    patterns: ['banco de dados', 'bancos de dados', 'sql'],
  },
  {
    key: 'engenharia-de-software-e-requisitos',
    title: 'Engenharia de Software, Requisitos e Testes',
    category: 'specific',
    patterns: [
      'engenharia de software',
      'processo de desenvolvimento de software',
      'analise e projeto de sistemas',
      'qualidade de software',
      'requisitos',
    ],
  },
  {
    key: 'orientacao-a-objetos-e-uml',
    title: 'Orientação a Objetos e UML',
    category: 'specific',
    patterns: ['orientacao a objetos', 'orientacao a objeto', 'uml'],
  },
  {
    key: 'programacao-e-estruturas-de-dados',
    title: 'Programação, Algoritmos e Estruturas de Dados',
    category: 'specific',
    patterns: [
      'programacao',
      'linguagens de programacao',
      'linguagem de programacao',
      'logica de programacao',
      'estruturas de dados',
      'estrutura de dados',
      'algoritmos',
    ],
  },
  {
    key: 'desenvolvimento-web-e-apis',
    title: 'Desenvolvimento Web, Frameworks e APIs',
    category: 'specific',
    patterns: [
      'desenvolvimento web',
      'tecnologias web',
      'front-end',
      'back-end',
      'rest',
      'soap',
    ],
  },
  {
    key: 'arquitetura-de-software',
    title: 'Arquitetura de Software e Interoperabilidade',
    category: 'specific',
    patterns: [
      'arquitetura de software',
      'arquiteturas e tecnologias',
      'interoperabilidade',
    ],
  },
  {
    key: 'devops-virtualizacao-e-nuvem',
    title: 'DevOps, Virtualização e Computação em Nuvem',
    category: 'specific',
    patterns: [
      'devops',
      'virtualizacao',
      'nuvem',
      'docker',
      'conteiner',
      'ci/cd',
    ],
  },
  {
    key: 'redes-de-computadores',
    title: 'Redes de Computadores e Conectividade',
    category: 'specific',
    patterns: [
      'redes de computadores',
      'redes e conectividade',
      'redes e telecomunicacoes',
      'redes, internet',
    ],
  },
  {
    key: 'seguranca-da-informacao',
    title: 'Segurança da Informação',
    category: 'specific',
    patterns: ['seguranca da informacao', 'virus de computadores'],
  },
  {
    key: 'sistemas-operacionais-e-linux',
    title: 'Sistemas Operacionais (Windows e Linux)',
    category: 'specific',
    patterns: [
      'sistemas operacionais',
      'ambientes operacionais',
      'windows 10',
      'linux',
    ],
  },
  {
    key: 'hardware-e-arquitetura-de-computadores',
    title: 'Hardware e Arquitetura de Computadores',
    category: 'specific',
    patterns: [
      'hardware',
      'arquitetura de computadores',
      'sistemas de computacao',
    ],
  },
  {
    key: 'governanca-gestao-e-processos',
    title: 'Governança de TI, Projetos e Processos (ITIL, COBIT, PMBOK, BPM)',
    category: 'specific',
    patterns: [
      'governanca e gestao de ti',
      'gerenciamento de projetos',
      'gestao de projetos',
      'processos de negocio',
      'tecnologia da informacao',
    ],
  },
  {
    key: 'informatica-basica-e-ia',
    title: 'Informática Básica, Navegadores e Inteligência Artificial',
    category: 'basic',
    patterns: [
      'aplicativos de escritorio',
      'softwares utilitarios',
      'inteligencia artificial',
      'navegadores',
      'busca e pesquisa na web',
      'conceitos e fundamentos basicos',
      'fundamentos de software',
      'software',
    ],
  },
];

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function stripLeadingNumbering(value: string): string {
  return value.replace(/^\s*(?:\d+(?:\.\d+)*[.)]?|[a-zA-Z]\))\s+/, '').trim();
}

function normalizeForMatch(value: string): string {
  return stripAccents(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

function inferCategory(discipline: string): 'basic' | 'specific' {
  const normalized = normalizeForMatch(discipline);
  if (
    normalized.includes('especific') ||
    normalized.includes('sistemas') ||
    normalized.includes('tecnologia da informacao')
  ) {
    return 'specific';
  }
  return 'basic';
}

function resolveCanonicalTopic(
  discipline: string,
  itemTitle: string
): { key: string; title: string; category: 'basic' | 'specific' } {
  const cleanedTitle = stripLeadingNumbering(itemTitle);
  const combined = `${normalizeForMatch(discipline)} ${normalizeForMatch(cleanedTitle)}`;

  for (const rule of CANONICAL_TOPIC_RULES) {
    if (rule.patterns.some((pattern) => combined.includes(pattern))) {
      return {
        key: rule.key,
        title: rule.title,
        category: rule.category,
      };
    }
  }

  const fallbackKey = normalizeForMatch(cleanedTitle)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return {
    key: fallbackKey || normalizeForMatch(itemTitle),
    title: cleanedTitle,
    category: inferCategory(discipline),
  };
}

export async function loadAllExamStudyGuides(
  exams: ExamIndexItem[]
): Promise<LoadedExamStudyGuide[]> {
  const results = await Promise.all(
    exams.map(async (exam) => {
      const studyGuide = await fetchExamStudyGuide(exam.path);
      if (!studyGuide) {
        return null;
      }
      return { exam, studyGuide };
    })
  );

  return results.filter(
    (entry): entry is LoadedExamStudyGuide => entry !== null
  );
}

export function extractExamTopicKeys(
  entry: LoadedExamStudyGuide
): Map<string, { title: string; category: 'basic' | 'specific'; occurrences: TopicOccurrence[] }> {
  const topicMap = new Map<
    string,
    {
      title: string;
      category: 'basic' | 'specific';
      occurrences: TopicOccurrence[];
    }
  >();

  for (const section of entry.studyGuide.syllabus) {
    for (const group of section.groups) {
      for (const item of group.items) {
        const canonical = resolveCanonicalTopic(section.discipline, item.title);
        const occurrence: TopicOccurrence = {
          examId: entry.exam.id,
          examTitle: entry.exam.title,
          notice: entry.studyGuide.notice || entry.exam.notice || null,
          roleCode: entry.exam.roleCode ?? entry.studyGuide.roleCode ?? null,
          board: entry.exam.board,
          educationLevel: entry.exam.educationLevel ?? null,
          discipline: section.discipline,
          originalTitle: item.title,
          sourceReference: section.sourceReference,
          subtopics: item.subtopics ?? [],
        };

        const existing = topicMap.get(canonical.key);
        if (existing) {
          existing.occurrences.push(occurrence);
        } else {
          topicMap.set(canonical.key, {
            title: canonical.title,
            category: canonical.category,
            occurrences: [occurrence],
          });
        }
      }
    }
  }

  return topicMap;
}

export function buildConsolidatedTopics(
  entries: LoadedExamStudyGuide[]
): ConsolidatedStudyTopic[] {
  const totalExams = entries.length;
  const consolidatedMap = new Map<string, ConsolidatedStudyTopic>();

  for (const entry of entries) {
    const perExamMap = extractExamTopicKeys(entry);
    for (const [key, data] of perExamMap.entries()) {
      const existing = consolidatedMap.get(key);
      if (existing) {
        existing.occurrences.push(...data.occurrences);
        if (!existing.examIds.includes(entry.exam.id)) {
          existing.examIds.push(entry.exam.id);
        }
      } else {
        consolidatedMap.set(key, {
          key,
          title: data.title,
          category: data.category,
          occurrences: [...data.occurrences],
          examIds: [entry.exam.id],
          recurrenceCount: 1,
          recurrencePercentage: 0,
          searchText: '',
        });
      }
    }
  }

  return Array.from(consolidatedMap.values())
    .map((topic) => {
      const recurrenceCount = topic.examIds.length;
      const recurrencePercentage =
        totalExams > 0 ? Math.round((recurrenceCount / totalExams) * 100) : 0;
      const searchText = normalizeForMatch(
        [
          topic.title,
          ...topic.occurrences.flatMap((occ) => [
            occ.examTitle,
            occ.discipline,
            occ.originalTitle,
            ...occ.subtopics,
          ]),
        ].join(' ')
      );

      return {
        ...topic,
        recurrenceCount,
        recurrencePercentage,
        searchText,
      };
    })
    .sort((a, b) => {
      if (b.recurrenceCount !== a.recurrenceCount) {
        return b.recurrenceCount - a.recurrenceCount;
      }
      if (a.category !== b.category) {
        return a.category === 'specific' ? -1 : 1;
      }
      return a.title.localeCompare(b.title, 'pt-BR');
    });
}

export function normalizeSearchQuery(value: string): string {
  return normalizeForMatch(value);
}
