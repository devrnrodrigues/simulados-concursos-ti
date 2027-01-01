import type {
  CustomExerciseDifficulty,
  CustomExerciseOption,
  CustomExerciseQuestion,
  CustomExerciseSet,
} from '../types/customExercise';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function createUniqueId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeDifficulty(value: unknown): CustomExerciseDifficulty | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const normalized = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (normalized === 'facil' || normalized === 'easy') {
    return 'facil';
  }
  if (normalized === 'media' || normalized === 'medio' || normalized === 'medium') {
    return 'media';
  }
  if (normalized === 'dificil' || normalized === 'hard') {
    return 'dificil';
  }
  if (
    normalized === 'muito dificil' ||
    normalized === 'muito_dificil' ||
    normalized === 'muito-dificil' ||
    normalized === 'very hard' ||
    normalized === 'very_hard' ||
    normalized === 'very-hard' ||
    normalized === 'extremo' ||
    normalized === 'extreme' ||
    normalized === 'super dificil' ||
    normalized === 'expert'
  ) {
    return 'muito_dificil';
  }
  return undefined;
}

function normalizeOptions(rawOptions: unknown): CustomExerciseOption[] | null {
  if (Array.isArray(rawOptions)) {
    const parsed: CustomExerciseOption[] = [];
    for (let index = 0; index < rawOptions.length; index += 1) {
      const entry = rawOptions[index];
      const fallbackKey = OPTION_LETTERS[index] ?? String(index + 1);
      if (typeof entry === 'string') {
        const text = entry.trim();
        if (!text) {
          return null;
        }
        parsed.push({ key: fallbackKey, text });
      } else if (entry && typeof entry === 'object') {
        const record = entry as Record<string, unknown>;
        const rawKey =
          typeof record.key === 'string'
            ? record.key
            : typeof record.letter === 'string'
              ? record.letter
              : typeof record.id === 'string'
                ? record.id
                : fallbackKey;
        const rawText =
          typeof record.text === 'string'
            ? record.text
            : typeof record.label === 'string'
              ? record.label
              : '';
        const text = rawText.trim();
        const key = rawKey.trim().toUpperCase();
        if (!key || !text) {
          return null;
        }
        parsed.push({ key, text });
      } else {
        return null;
      }
    }
    return parsed.length >= 2 ? parsed : null;
  }

  if (rawOptions && typeof rawOptions === 'object') {
    const entries = Object.entries(rawOptions as Record<string, unknown>);
    const parsed: CustomExerciseOption[] = [];
    for (const [rawKey, rawValue] of entries) {
      if (typeof rawValue !== 'string') {
        return null;
      }
      const key = rawKey.trim().toUpperCase();
      const text = rawValue.trim();
      if (!key || !text) {
        return null;
      }
      parsed.push({ key, text });
    }
    return parsed.length >= 2 ? parsed : null;
  }

  return null;
}

function parseQuestion(
  rawQuestion: unknown,
  index: number
): { ok: true; value: CustomExerciseQuestion } | { ok: false; error: string } {
  if (!rawQuestion || typeof rawQuestion !== 'object') {
    return { ok: false, error: `A questão ${index + 1} não é um objeto válido.` };
  }

  const record = rawQuestion as Record<string, unknown>;
  const rawStatement =
    typeof record.statement === 'string'
      ? record.statement
      : typeof record.question === 'string'
        ? record.question
        : typeof record.enunciado === 'string'
          ? record.enunciado
          : '';
  const statement = rawStatement.trim();

  if (!statement) {
    return {
      ok: false,
      error: `A questão ${index + 1} não possui enunciado (campo "statement").`,
    };
  }

  const rawOptions = record.options ?? record.alternatives ?? record.alternativas;
  const options = normalizeOptions(rawOptions);
  if (!options) {
    return {
      ok: false,
      error: `A questão ${index + 1} precisa ter ao menos 2 alternativas válidas (campo "options").`,
    };
  }

  const rawAnswer =
    record.correctAnswer ?? record.answer ?? record.gabarito ?? record.correta;
  if (typeof rawAnswer !== 'string' || !rawAnswer.trim()) {
    return {
      ok: false,
      error: `A questão ${index + 1} não possui gabarito válido (campo "correctAnswer").`,
    };
  }

  const correctAnswer = rawAnswer.trim().toUpperCase();
  const hasMatchingOption = options.some((option) => option.key === correctAnswer);
  if (!hasMatchingOption) {
    return {
      ok: false,
      error: `O gabarito "${correctAnswer}" da questão ${index + 1} não corresponde a nenhuma alternativa.`,
    };
  }

  const id =
    typeof record.id === 'string' && record.id.trim()
      ? record.id.trim()
      : `q-${index + 1}-${createUniqueId('item')}`;

  const code =
    typeof record.code === 'string' && record.code.trim()
      ? record.code
      : undefined;
  const codeLanguage =
    typeof record.codeLanguage === 'string' && record.codeLanguage.trim()
      ? record.codeLanguage.trim()
      : undefined;
  const topic =
    typeof record.topic === 'string' && record.topic.trim()
      ? record.topic.trim()
      : undefined;
  const difficulty = normalizeDifficulty(record.difficulty);
  const rawExplanation =
    typeof record.explanation === 'string'
      ? record.explanation
      : typeof record.explicacao === 'string'
        ? record.explicacao
        : '';
  const explanation = rawExplanation.trim() ? rawExplanation.trim() : undefined;

  return {
    ok: true,
    value: {
      id,
      statement,
      code,
      codeLanguage,
      topic,
      difficulty,
      options,
      correctAnswer,
      explanation,
    },
  };
}

export function parseCustomExerciseJson(
  rawText: string,
  fallbackTitle?: string
):
  | { ok: true; data: CustomExerciseSet }
  | { ok: false; error: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Cole o conteúdo JSON ou selecione um arquivo .json.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'JSON inválido. Verifique vírgulas, aspas e chaves antes de importar.',
    };
  }

  let title = fallbackTitle?.trim() || 'Exercícios Personalizados';
  let description: string | undefined;
  let rawQuestions: unknown;

  if (Array.isArray(parsed)) {
    rawQuestions = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>;
    if (typeof record.title === 'string' && record.title.trim()) {
      title = record.title.trim();
    } else if (typeof record.titulo === 'string' && record.titulo.trim()) {
      title = record.titulo.trim();
    }

    if (typeof record.description === 'string' && record.description.trim()) {
      description = record.description.trim();
    } else if (typeof record.descricao === 'string' && record.descricao.trim()) {
      description = record.descricao.trim();
    }

    rawQuestions = record.questions ?? record.questoes;
  } else {
    return {
      ok: false,
      error: 'Formato não reconhecido. Envie um objeto JSON com "questions" ou uma lista de questões.',
    };
  }

  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    return {
      ok: false,
      error: 'O arquivo JSON não contém nenhuma questão no campo "questions".',
    };
  }

  const questions: CustomExerciseQuestion[] = [];
  for (let index = 0; index < rawQuestions.length; index += 1) {
    const result = parseQuestion(rawQuestions[index], index);
    if (!result.ok) {
      return result;
    }
    questions.push(result.value);
  }

  return {
    ok: true,
    data: {
      id: createUniqueId('custom-set'),
      title,
      description,
      createdAt: new Date().toISOString(),
      questions,
    },
  };
}

export const CUSTOM_EXERCISE_JSON_EXAMPLE = JSON.stringify(
  {
    title: 'Exemplo — Estrutura de Dados',
    description: 'Caderno modelo para importação na aba Personalizar exercícios.',
    questions: [
      {
        id: 'ex-1',
        topic: 'Pilhas e Filas',
        difficulty: 'facil',
        statement:
          'Qual política de acesso caracteriza, respectivamente, uma pilha (stack) e uma fila (queue)?',
        options: [
          { key: 'A', text: 'FIFO e LIFO.' },
          { key: 'B', text: 'LIFO e FIFO.' },
          { key: 'C', text: 'LIFO e LIFO.' },
          { key: 'D', text: 'FIFO e FIFO.' },
          { key: 'E', text: 'Acesso aleatório e LIFO.' },
        ],
        correctAnswer: 'B',
        explanation:
          'Pilhas seguem LIFO (Last In, First Out) e filas seguem FIFO (First In, First Out).',
      },
      {
        id: 'ex-2',
        topic: 'Ponteiros em C',
        difficulty: 'media',
        statement: 'Considere o trecho em linguagem C abaixo. Qual será o valor impresso?',
        codeLanguage: 'c',
        code: 'int x = 10;\nint *p = &x;\n*p = 25;\nprintf("%d", x);',
        options: [
          { key: 'A', text: '10' },
          { key: 'B', text: '25' },
          { key: 'C', text: 'O endereço de memória de x.' },
          { key: 'D', text: 'Erro de compilação.' },
          { key: 'E', text: '0' },
        ],
        correctAnswer: 'B',
        explanation:
          'Como p aponta para o endereço de x, a atribuição *p = 25 altera diretamente o valor armazenado em x.',
      },
    ],
  },
  null,
  2
);

export function remapShuffledOptions(
  question: CustomExerciseQuestion
): CustomExerciseQuestion {
  const options = [...question.options];
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  let newCorrectAnswer = question.correctAnswer;
  const remapped = options.map((option, index) => {
    const newKey = OPTION_LETTERS[index] ?? String(index + 1);
    if (option.key === question.correctAnswer) {
      newCorrectAnswer = newKey;
    }
    return {
      key: newKey,
      text: option.text,
    };
  });

  return {
    ...question,
    options: remapped,
    correctAnswer: newCorrectAnswer,
  };
}
