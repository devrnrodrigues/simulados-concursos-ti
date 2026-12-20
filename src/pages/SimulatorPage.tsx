import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  FileText,
  Filter,
  Loader2,
  PauseCircle,
  Pencil,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { InfoPopoverButton } from '../components/common/InfoPopoverButton';
import { AttemptConfirmationModal } from '../components/simulator/AttemptConfirmationModal';
import { RedoCustomSimulatorModal } from '../components/simulator/RedoCustomSimulatorModal';
import { PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES } from '../data/pcctaeLevelESystemsPlan';
import { usePersistedScroll } from '../hooks/usePersistedScroll';
import {
  clampCounts,
  countQuestionsBySubject,
  countQuestionsByTopic,
  drawRandomQuestionRefs,
  drawRandomQuestionRefsBySubject,
  drawRandomQuestionRefsByTopic,
  filterQuestionBank,
  loadQuestionBankForExams,
  sumCounts,
} from '../services/questionBankService';
import { normalizeSearchQuery } from '../services/studyContentsService';
import {
  readPersistedCustomAttempt,
  useCustomAttemptStore,
} from '../stores/useCustomAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import {
  type ExamEducationLevelFilter,
  type ReviewFilterOption,
  useSimulatorDraftStore,
} from '../stores/useSimulatorDraftStore';
import type {
  BankObjectiveQuestion,
  CustomSimulatorConfig,
  CustomSimulatorFilters,
} from '../types/customSimulator';
import { buildCustomResumeDetails } from '../utils/attemptConfirmation';
import {
  deleteCustomSimulatorPermanently,
  readCompletedCustomResults,
  readCustomSimulators,
  renameCustomSimulator,
  saveCustomSimulator,
} from '../utils/customSimulatorStorage';
import { readCompletedExamResults } from '../utils/examResultsStorage';

interface QuestionAttemptHistory {
  hasAttempted: boolean;
  hasIncorrect: boolean;
}

const EDUCATION_LEVEL_FILTER_OPTIONS: Array<{
  value: ExamEducationLevelFilter;
  label: string;
}> = [
  { value: 'all', label: 'Todos' },
  { value: 'Nível Superior', label: 'Nível Superior' },
  { value: 'Nível Médio', label: 'Nível Médio' },
];

const REVIEW_FILTER_OPTIONS: Array<{
  value: ReviewFilterOption;
  label: string;
}> = [
  { value: 'unanswered', label: 'Não respondidas' },
  { value: 'incorrect', label: 'Erradas' },
  { value: 'correct', label: 'Já acertadas' },
  { value: 'annulled', label: 'Anuladas' },
];

function getQuestionReviewStatus(
  item: BankObjectiveQuestion,
  historyMap: Record<string, QuestionAttemptHistory>
): ReviewFilterOption {
  const key = `${item.examId}::${item.question.id}`;
  const history = historyMap[key];
  if (!history?.hasAttempted) {
    return 'unanswered';
  }
  return history.hasIncorrect ? 'incorrect' : 'correct';
}

function matchesReviewFilter(
  item: BankObjectiveQuestion,
  selectedOptions: ReviewFilterOption[],
  historyMap: Record<string, QuestionAttemptHistory>
): boolean {
  if (selectedOptions.length === 0) {
    return false;
  }
  if (item.question.isAnnulled) {
    return selectedOptions.includes('annulled');
  }
  return selectedOptions.includes(getQuestionReviewStatus(item, historyMap));
}

function buildDefaultSimulatorTitle(
  filters: CustomSimulatorFilters,
  selectedOptions: ReviewFilterOption[],
  questionCount: number,
  existingSimulators: CustomSimulatorConfig[]
): string {
  const parts: string[] = [];
  if (
    selectedOptions.length === 1 &&
    selectedOptions[0] === 'unanswered'
  ) {
    parts.push('Inéditas');
  } else if (
    selectedOptions.length === 1 &&
    selectedOptions[0] === 'incorrect'
  ) {
    parts.push('Revisão (Erradas)');
  } else if (
    selectedOptions.length === 1 &&
    selectedOptions[0] === 'annulled'
  ) {
    parts.push('Anuladas');
  } else if (
    selectedOptions.length === 2 &&
    selectedOptions.includes('unanswered') &&
    selectedOptions.includes('incorrect')
  ) {
    parts.push('Revisão');
  } else {
    parts.push('Simulado');
  }

  if (filters.boards.length > 0 && filters.boards.length <= 2) {
    parts.push(filters.boards.join('/'));
  }
  if (filters.subjects.length === 1) {
    parts.push(filters.subjects[0]);
  }
  if (filters.topics.length === 1) {
    parts.push(TOPIC_TITLE_BY_KEY.get(filters.topics[0]) ?? filters.topics[0]);
  }
  parts.push(`${questionCount}q`);

  const baseTitle = parts.join(' · ');
  const existingTitles = new Set(
    existingSimulators.map((item) => item.title.trim().toLowerCase())
  );
  if (!existingTitles.has(baseTitle.toLowerCase())) {
    return baseTitle;
  }

  let suffix = 2;
  while (existingTitles.has(`${baseTitle} #${suffix}`.toLowerCase())) {
    suffix += 1;
  }
  return `${baseTitle} #${suffix}`;
}

const TOPIC_TITLE_BY_KEY = new Map<string, string>(
  PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.flatMap((discipline) =>
    discipline.topics.map((topic) => [topic.key, topic.title])
  )
);

function toggleSelection(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

const DEFAULT_SUBJECT_QUESTION_COUNT = 5;

function formatRemainingMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

function distributeQuestionsEqually(
  total: number,
  subjects: string[],
  availableBySubject: Record<string, number>
): Record<string, number> {
  const result: Record<string, number> = Object.fromEntries(
    subjects.map((subject) => [subject, 0])
  );

  if (subjects.length === 0 || total <= 0) {
    return result;
  }

  let remaining = total;
  let hasCapacity = true;

  while (remaining > 0 && hasCapacity) {
    hasCapacity = false;
    for (const subject of subjects) {
      if (remaining <= 0) {
        break;
      }
      const cap = availableBySubject[subject] ?? 0;
      if (result[subject] < cap) {
        result[subject] += 1;
        remaining -= 1;
        hasCapacity = true;
      }
    }
  }

  return result;
}

interface CountDistributionItem {
  key: string;
  label: string;
  available: number;
  value: number;
}

interface CountDistributionPanelProps {
  title: string;
  idPrefix: string;
  items: CountDistributionItem[];
  onChangeCount: (key: string, nextValue: number) => void;
}

function CountDistributionPanel({
  title,
  idPrefix,
  items,
  onChangeCount,
}: CountDistributionPanelProps) {
  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-medium text-slate-800">{title}</p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const inputId = `${idPrefix}-${item.key}`;
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2"
            >
              <label htmlFor={inputId} className="min-w-0">
                <span className="block truncate text-sm text-slate-800">
                  {item.label}
                </span>
                <span className="text-xs text-slate-500">
                  {item.available}{' '}
                  {item.available === 1 ? 'disponível' : 'disponíveis'}
                </span>
              </label>
              <input
                id={inputId}
                type="number"
                min={0}
                max={item.available}
                value={item.value}
                disabled={item.available === 0}
                onChange={(event) =>
                  onChangeCount(
                    item.key,
                    Math.min(
                      item.available,
                      Math.max(0, Math.floor(Number(event.target.value) || 0))
                    )
                  )
                }
                className="w-20 shrink-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none disabled:bg-slate-100"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SimulatorPage() {
  const navigate = useNavigate();
  const {
    exams,
    hasLoaded: hasLoadedCatalog,
    isLoading: isLoadingCatalog,
    error: catalogError,
    loadExamCatalog,
  } = useExamCatalogStore();

  const defaultQuestionCount = useSettingsStore(
    (state) => state.defaultQuestionCount
  );
  const defaultDurationMinutes = useSettingsStore(
    (state) => state.defaultDurationMinutes
  );

  const [questionPool, setQuestionPool] = useState<BankObjectiveQuestion[]>([]);
  const [isLoadingBank, setIsLoadingBank] = useState(false);
  const [hasLoadedBank, setHasLoadedBank] = useState(false);
  const {
    selectedExamIds: persistedSelectedExamIds,
    educationLevel,
    filters,
    reviewFilter,
    title,
    requestedCount: persistedRequestedCount,
    subjectCounts,
    topicCounts,
    durationInput: persistedDurationInput,
    setSelectedExamIds: setPersistedSelectedExamIds,
    setEducationLevel,
    setFilters,
    setReviewFilter,
    setTitle,
    setRequestedCount,
    setSubjectCounts,
    setTopicCounts,
    setDurationInput,
  } = useSimulatorDraftStore();

  const selectedExamIds = persistedSelectedExamIds ?? [];
  const setSelectedExamIds = (
    updater: string[] | ((prev: string[]) => string[])
  ) => {
    setPersistedSelectedExamIds((prev) =>
      typeof updater === 'function' ? updater(prev ?? []) : updater
    );
  };
  const requestedCount = persistedRequestedCount ?? defaultQuestionCount;
  const durationInput =
    persistedDurationInput ??
    (defaultDurationMinutes !== null ? String(defaultDurationMinutes) : '');

  usePersistedScroll(!isLoadingCatalog && !isLoadingBank && questionPool.length > 0);
  const [isInsufficientModalOpen, setIsInsufficientModalOpen] = useState(false);
  const [examSearchQuery, setExamSearchQuery] = useState('');
  const [topicSearchQuery, setTopicSearchQuery] = useState('');
  const [savedSimulators, setSavedSimulators] = useState<CustomSimulatorConfig[]>(
    () => readCustomSimulators()
  );
  const [simulatorToDelete, setSimulatorToDelete] =
    useState<CustomSimulatorConfig | null>(null);
  const [editingSimulatorId, setEditingSimulatorId] = useState<string | null>(
    null
  );
  const [editingTitle, setEditingTitle] = useState('');
  const [simulatorToRedo, setSimulatorToRedo] =
    useState<CustomSimulatorConfig | null>(null);
  const [pendingSimulatorConfirmation, setPendingSimulatorConfirmation] =
    useState<{
      config: CustomSimulatorConfig;
      mode: 'start' | 'resume';
    } | null>(null);
  const completedCustomResults = readCompletedCustomResults();

  const { clearAttemptIfMatches } = useCustomAttemptStore();

  useEffect(() => {
    void loadExamCatalog();
  }, [loadExamCatalog]);

  useEffect(() => {
    if (exams.length === 0) {
      return;
    }

    let isCancelled = false;

    const loadBank = async () => {
      setIsLoadingBank(true);
      const pool = await loadQuestionBankForExams(exams);
      if (!isCancelled) {
        setQuestionPool(pool);
        setPersistedSelectedExamIds((prev) => {
          if (prev === null) {
            return exams.map((exam) => exam.id);
          }
          const validIds = new Set(exams.map((exam) => exam.id));
          return prev.filter((id) => validIds.has(id));
        });
        setIsLoadingBank(false);
        setHasLoadedBank(true);
      }
    };

    void loadBank();

    return () => {
      isCancelled = true;
    };
  }, [exams]);

  const questionHistoryMap = useMemo(() => {
    const correctOptionByKey: Record<string, string | null> = {};
    for (const item of questionPool) {
      correctOptionByKey[`${item.examId}::${item.question.id}`] =
        item.question.correctOption;
    }

    const history: Record<string, QuestionAttemptHistory> = {};
    const recordAnswer = (key: string, selectedOption: string) => {
      if (!history[key]) {
        history[key] = { hasAttempted: false, hasIncorrect: false };
      }
      history[key].hasAttempted = true;
      const correctOption = correctOptionByKey[key];
      if (correctOption && selectedOption !== correctOption) {
        history[key].hasIncorrect = true;
      }
    };

    for (const examResult of readCompletedExamResults()) {
      for (const [questionId, selectedOption] of Object.entries(
        examResult.objectiveAnswers
      )) {
        recordAnswer(`${examResult.examId}::${questionId}`, selectedOption);
      }
    }

    for (const customResult of completedCustomResults) {
      for (const [questionKey, selectedOption] of Object.entries(
        customResult.objectiveAnswers
      )) {
        recordAnswer(questionKey, selectedOption);
      }
    }

    return history;
  }, [questionPool, completedCustomResults]);

  const includeAnnulled = reviewFilter.includes('annulled');

  const examFilteredCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const exam of exams) {
      counts[exam.id] = filterQuestionBank(questionPool, [exam.id], {
        ...filters,
        includeAnnulled,
      }).filter((item) =>
        matchesReviewFilter(item, reviewFilter, questionHistoryMap)
      ).length;
    }
    return counts;
  }, [
    exams,
    questionPool,
    filters,
    includeAnnulled,
    reviewFilter,
    questionHistoryMap,
  ]);

  const matchingExams = useMemo(() => {
    return exams.filter((exam) => {
      if (filters.boards.length > 0 && !filters.boards.includes(exam.board)) {
        return false;
      }
      if (
        educationLevel !== 'all' &&
        exam.educationLevel !== educationLevel
      ) {
        return false;
      }
      return true;
    });
  }, [exams, filters.boards, educationLevel]);

  const normalizedExamSearch = normalizeSearchQuery(examSearchQuery);

  const visibleExams = useMemo(() => {
    if (!normalizedExamSearch) {
      return matchingExams;
    }
    return matchingExams.filter((exam) =>
      normalizeSearchQuery(
        [exam.title, exam.board, exam.institution, exam.role].join(' ')
      ).includes(normalizedExamSearch)
    );
  }, [matchingExams, normalizedExamSearch]);

  const visibleExamIdSet = useMemo(
    () => new Set(visibleExams.map((exam) => exam.id)),
    [visibleExams]
  );

  const matchingExamIdSet = useMemo(
    () => new Set(matchingExams.map((exam) => exam.id)),
    [matchingExams]
  );

  const effectiveSelectedExamIds = useMemo(
    () => selectedExamIds.filter((id) => matchingExamIdSet.has(id)),
    [selectedExamIds, matchingExamIdSet]
  );

  const basePoolForSelectedExams = useMemo(() => {
    if (effectiveSelectedExamIds.length === 0) {
      return [];
    }
    return questionPool.filter(
      (item) =>
        (includeAnnulled || !item.question.isAnnulled) &&
        effectiveSelectedExamIds.includes(item.examId) &&
        (filters.boards.length === 0 || filters.boards.includes(item.board))
    );
  }, [
    questionPool,
    effectiveSelectedExamIds,
    filters.boards,
    includeAnnulled,
  ]);

  const availableBoards = useMemo(() => {
    if (selectedExamIds.length === 0) {
      return [];
    }
    return Array.from(
      new Set(
        questionPool
          .filter(
            (item) =>
              (includeAnnulled || !item.question.isAnnulled) &&
              selectedExamIds.includes(item.examId)
          )
          .map((item) => item.board)
          .filter(Boolean)
      )
    ).sort();
  }, [questionPool, selectedExamIds, includeAnnulled]);

  const availableSubjects = useMemo(
    () =>
      Array.from(
        new Set(
          basePoolForSelectedExams
            .map((item) => item.question.subjectName)
            .filter((val): val is string => Boolean(val))
        )
      ),
    [basePoolForSelectedExams]
  );

  const availableTopics = useMemo(
    () =>
      Array.from(
        new Set(
          basePoolForSelectedExams.flatMap((item) =>
            item.topicKeys && item.topicKeys.length > 0
              ? item.topicKeys
              : item.question.topic
                ? [item.question.topic]
                : []
          )
        )
      ).sort(),
    [basePoolForSelectedExams]
  );

  const topicCountsByKey = useMemo(() => {
    if (effectiveSelectedExamIds.length === 0) {
      return {};
    }
    const poolWithoutTopicFilter = filterQuestionBank(
      questionPool,
      effectiveSelectedExamIds,
      {
        ...filters,
        topics: [],
        includeAnnulled,
      }
    ).filter((item) =>
      matchesReviewFilter(item, reviewFilter, questionHistoryMap)
    );
    return countQuestionsByTopic(poolWithoutTopicFilter);
  }, [
    questionPool,
    effectiveSelectedExamIds,
    filters,
    includeAnnulled,
    reviewFilter,
    questionHistoryMap,
  ]);

  const normalizedTopicSearch = normalizeSearchQuery(topicSearchQuery);

  const groupedSelectableTopics = useMemo(() => {
    return PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.map((discipline) => {
      const topics = discipline.topics
        .filter((topic) => (topicCountsByKey[topic.key] ?? 0) > 0)
        .filter((topic) => {
          if (!normalizedTopicSearch) {
            return true;
          }
          return (
            normalizeSearchQuery(topic.title).includes(normalizedTopicSearch) ||
            normalizeSearchQuery(discipline.title).includes(
              normalizedTopicSearch
            )
          );
        });
      return {
        ...discipline,
        topics,
      };
    }).filter((discipline) => discipline.topics.length > 0);
  }, [topicCountsByKey, normalizedTopicSearch]);

  const availableSubtopics = useMemo(
    () =>
      Array.from(
        new Set(
          basePoolForSelectedExams
            .map((item) => item.question.subtopic)
            .filter((val): val is string => Boolean(val))
        )
      ).sort(),
    [basePoolForSelectedExams]
  );

  const availableDifficulties = useMemo(
    () =>
      Array.from(
        new Set(
          basePoolForSelectedExams
            .map((item) => item.question.difficulty)
            .filter((val): val is string => Boolean(val))
        )
      ).sort(),
    [basePoolForSelectedExams]
  );

  useEffect(() => {
    if (questionPool.length === 0) {
      return;
    }

    setFilters((prev) => {
      const nextBoards = prev.boards.filter((board) =>
        availableBoards.includes(board)
      );
      const nextSubjects = prev.subjects.filter((subject) =>
        availableSubjects.includes(subject)
      );
      const nextTopics = prev.topics.filter((topic) =>
        availableTopics.includes(topic)
      );
      const nextSubtopics = prev.subtopics.filter((subtopic) =>
        availableSubtopics.includes(subtopic)
      );
      const nextDifficulties = prev.difficulties.filter((difficulty) =>
        availableDifficulties.includes(difficulty)
      );

      if (
        nextBoards.length === prev.boards.length &&
        nextSubjects.length === prev.subjects.length &&
        nextTopics.length === prev.topics.length &&
        nextSubtopics.length === prev.subtopics.length &&
        nextDifficulties.length === prev.difficulties.length
      ) {
        return prev;
      }

      return {
        boards: nextBoards,
        subjects: nextSubjects,
        topics: nextTopics,
        subtopics: nextSubtopics,
        difficulties: nextDifficulties,
      };
    });
  }, [
    questionPool.length,
    availableBoards,
    availableSubjects,
    availableTopics,
    availableSubtopics,
    availableDifficulties,
  ]);

  const filteredPool = useMemo(() => {
    if (effectiveSelectedExamIds.length === 0) {
      return [];
    }
    return filterQuestionBank(questionPool, effectiveSelectedExamIds, {
      ...filters,
      includeAnnulled,
    }).filter((item) =>
      matchesReviewFilter(item, reviewFilter, questionHistoryMap)
    );
  }, [
    questionPool,
    effectiveSelectedExamIds,
    filters,
    includeAnnulled,
    reviewFilter,
    questionHistoryMap,
  ]);

  const availableCount = filteredPool.length;
  const availableBySubject = useMemo(
    () => countQuestionsBySubject(filteredPool),
    [filteredPool]
  );
  const availableByTopic = useMemo(
    () => countQuestionsByTopic(filteredPool),
    [filteredPool]
  );
  const isTopicCountMode = filters.topics.length > 0;
  const isSubjectCountMode = filters.subjects.length > 0 && !isTopicCountMode;
  const effectiveSubjectCounts = useMemo(
    () =>
      clampCounts(
        Object.fromEntries(
          filters.subjects.map((subject) => [
            subject,
            Math.max(0, subjectCounts[subject] ?? DEFAULT_SUBJECT_QUESTION_COUNT),
          ])
        ),
        availableBySubject
      ),
    [filters.subjects, subjectCounts, availableBySubject]
  );
  const effectiveTopicCounts = useMemo(
    () =>
      clampCounts(
        Object.fromEntries(
          filters.topics.map((topicKey) => [
            topicKey,
            Math.max(0, topicCounts[topicKey] ?? DEFAULT_SUBJECT_QUESTION_COUNT),
          ])
        ),
        availableByTopic
      ),
    [filters.topics, topicCounts, availableByTopic]
  );
  const subjectTotalCount = sumCounts(effectiveSubjectCounts);
  const topicTotalCount = sumCounts(effectiveTopicCounts);
  const totalRequestedCount = isTopicCountMode
    ? topicTotalCount
    : isSubjectCountMode
      ? subjectTotalCount
      : requestedCount;
  const parsedDuration =
    durationInput.trim() === '' ? null : Number(durationInput);
  const validDuration =
    parsedDuration !== null && Number.isFinite(parsedDuration) && parsedDuration > 0
      ? Math.floor(parsedDuration)
      : null;

  const startCustomSimulator = (finalCount: number) => {
    const refs = isTopicCountMode
      ? drawRandomQuestionRefsByTopic(filteredPool, effectiveTopicCounts)
      : isSubjectCountMode
        ? drawRandomQuestionRefsBySubject(filteredPool, effectiveSubjectCounts)
        : drawRandomQuestionRefs(filteredPool, finalCount);
    const id = `custom-${Date.now()}`;
    const trimmedTitle = title.trim();

    const finalRequestedCount = isTopicCountMode
      ? topicTotalCount
      : isSubjectCountMode
        ? subjectTotalCount
        : finalCount;
    const resolvedTitle =
      trimmedTitle ||
      buildDefaultSimulatorTitle(
        filters,
        reviewFilter,
        refs.length || finalRequestedCount,
        savedSimulators
      );

    const config: CustomSimulatorConfig = {
      id,
      title: resolvedTitle,
      createdAt: Date.now(),
      sourceExamIds: effectiveSelectedExamIds,
      filters: {
        ...filters,
        includeAnnulled,
      },
      requestedCount: finalRequestedCount,
      subjectCounts: isSubjectCountMode ? effectiveSubjectCounts : undefined,
      topicCounts: isTopicCountMode ? effectiveTopicCounts : undefined,
      durationMinutes: validDuration,
      questionRefs: refs,
    };

    saveCustomSimulator(config);
    setSavedSimulators(readCustomSimulators());
    setIsInsufficientModalOpen(false);
    setPendingSimulatorConfirmation({ config, mode: 'start' });
  };

  const handleConfirmDelete = () => {
    if (!simulatorToDelete) {
      return;
    }

    deleteCustomSimulatorPermanently(simulatorToDelete.id);
    clearAttemptIfMatches(simulatorToDelete.id);
    setSavedSimulators(readCustomSimulators());
    setSimulatorToDelete(null);
  };

  const handleStartRename = (sim: CustomSimulatorConfig) => {
    setEditingSimulatorId(sim.id);
    setEditingTitle(sim.title);
  };

  const handleCancelRename = () => {
    setEditingSimulatorId(null);
    setEditingTitle('');
  };

  const handleConfirmRename = (customId: string) => {
    const trimmedTitle = editingTitle.trim();
    if (!trimmedTitle) {
      return;
    }
    renameCustomSimulator(customId, trimmedTitle);
    setSavedSimulators(readCustomSimulators());
    handleCancelRename();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (availableCount === 0 || totalRequestedCount < 1) {
      return;
    }

    if (isTopicCountMode) {
      startCustomSimulator(topicTotalCount);
      return;
    }

    if (isSubjectCountMode) {
      startCustomSimulator(subjectTotalCount);
      return;
    }

    if (requestedCount > availableCount) {
      setIsInsufficientModalOpen(true);
      return;
    }

    startCustomSimulator(requestedCount);
  };

  if (
    !hasLoadedCatalog ||
    isLoadingCatalog ||
    isLoadingBank ||
    (exams.length > 0 && !hasLoadedBank)
  ) {
    return (
      <section
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs"
        aria-live="polite"
      >
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Carregando banco de questões
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Reunindo as questões das provas cadastradas...
        </p>
      </section>
    );
  }

  if (catalogError) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6" role="alert">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <h2 className="text-sm font-semibold text-rose-900">
              Erro ao carregar as provas cadastradas
            </h2>
            <p className="mt-1 text-sm text-rose-700">{catalogError}</p>
          </div>
        </div>
      </section>
    );
  }

  if (exams.length === 0 || questionPool.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <ClipboardCheck className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Nenhuma questão disponível no banco
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Cadastre provas com questões objetivas para montar simulados personalizados.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Filter className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Criar Simulado Personalizado
              </h2>
              <p className="text-xs text-slate-500">
                Sorteio aleatório sem repetição a partir do banco oficial de provas
              </p>
            </div>
          </div>

          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              availableCount > 0
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {availableCount}{' '}
            {availableCount === 1
              ? 'questão disponível'
              : 'questões disponíveis'}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-medium text-slate-800">
              Provas de origem
            </label>
            <div className="flex gap-3 text-xs font-medium">
              <button
                type="button"
                onClick={() =>
                  setSelectedExamIds((prev) =>
                    Array.from(
                      new Set([...prev, ...visibleExams.map((e) => e.id)])
                    )
                  )
                }
                className="text-indigo-600 hover:text-indigo-700"
              >
                Selecionar todas
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedExamIds((prev) =>
                    prev.filter((id) => !visibleExamIdSet.has(id))
                  )
                }
                className="text-slate-500 hover:text-slate-700"
              >
                Limpar
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={examSearchQuery}
                onChange={(event) => setExamSearchQuery(event.target.value)}
                placeholder="Buscar"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/60 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-1 focus:ring-indigo-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {EDUCATION_LEVEL_FILTER_OPTIONS.map((option) => {
                const active = educationLevel === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setEducationLevel(option.value)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleExams.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
              Nenhuma prova corresponde aos filtros selecionados.
            </p>
          ) : (
            <div className="max-h-[33rem] overflow-y-auto pr-1">
              <div className="grid auto-rows-fr grid-cols-1 gap-2 sm:grid-cols-2">
                {visibleExams.map((exam) => {
                  const isChecked = effectiveSelectedExamIds.includes(exam.id);
                  const examAvailableCount = examFilteredCounts[exam.id] ?? 0;
                  const examYear = exam.noticeYear ?? exam.examYear;
                  return (
                    <label
                      key={exam.id}
                      className={`flex h-full cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${
                        isChecked
                          ? 'border-indigo-300 bg-indigo-50/50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setSelectedExamIds((prev) =>
                            toggleSelection(prev, exam.id)
                          )
                        }
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">
                          {exam.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {[
                            exam.board,
                            examYear ? String(examYear) : null,
                            `${examAvailableCount} ${
                              examAvailableCount === 1
                                ? 'questão disponível'
                                : 'questões disponíveis'
                            }`,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {availableBoards.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Bancas (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableBoards.map((board) => {
                const active = filters.boards.includes(board);
                return (
                  <button
                    key={board}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        boards: toggleSelection(prev.boards, board),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {board}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {availableSubjects.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Disciplinas (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableSubjects.map((subject) => {
                const active = filters.subjects.includes(subject);
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        subjects: toggleSelection(prev.subjects, subject),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {subject}
                  </button>
                );
              })}
            </div>

            {isSubjectCountMode && (
              <CountDistributionPanel
                title="Quantidade por disciplina"
                idPrefix="subject-count"
                items={filters.subjects.map((subject) => ({
                  key: subject,
                  label: subject,
                  available: availableBySubject[subject] ?? 0,
                  value: effectiveSubjectCounts[subject] ?? 0,
                }))}
                onChangeCount={(subject, nextValue) =>
                  setSubjectCounts((prev) => ({
                    ...prev,
                    [subject]: nextValue,
                  }))
                }
              />
            )}
          </div>
        )}

        {availableTopics.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-800">
                Tópicos do Pré-Edital (opcional)
              </p>
              {filters.topics.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      topics: [],
                    }))
                  }
                  className="text-xs font-medium text-slate-500 transition-colors hover:text-slate-800"
                >
                  Limpar ({filters.topics.length})
                </button>
              )}
            </div>

            <details className="group rounded-xl border border-slate-200 bg-white shadow-2xs">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 group-open:rounded-b-none group-open:bg-slate-50/70">
                <span className="truncate">
                  {filters.topics.length === 0
                    ? 'Selecionar tópicos específicos'
                    : `${filters.topics.length} ${
                        filters.topics.length === 1
                          ? 'tópico selecionado'
                          : 'tópicos selecionados'
                      }`}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>

              <div className="space-y-3 border-t border-slate-100 p-3.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={topicSearchQuery}
                    onChange={(event) => setTopicSearchQuery(event.target.value)}
                    placeholder="Filtrar tópico..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/60 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>

                <div className="max-h-60 space-y-3.5 overflow-y-auto pr-1">
                  {groupedSelectableTopics.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-500">
                      Nenhum tópico encontrado para os filtros atuais.
                    </p>
                  ) : (
                    groupedSelectableTopics.map((discipline) => (
                      <div key={discipline.id} className="space-y-1.5">
                        <p className="sticky top-0 bg-white/95 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 backdrop-blur-xs">
                          {discipline.title}
                        </p>
                        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                          {discipline.topics.map((topic) => {
                            const active = filters.topics.includes(topic.key);
                            const count = topicCountsByKey[topic.key] ?? 0;
                            return (
                              <label
                                key={topic.key}
                                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                                  active
                                    ? 'border-indigo-200 bg-indigo-50/80 font-medium text-indigo-800'
                                    : 'border-slate-100 bg-white text-slate-700 hover:border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={active}
                                    onChange={() =>
                                      setFilters((prev) => ({
                                        ...prev,
                                        topics: toggleSelection(
                                          prev.topics,
                                          topic.key
                                        ),
                                      }))
                                    }
                                    className="h-3.5 w-3.5 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                                  />
                                  <span className="truncate">{topic.title}</span>
                                </span>
                                <span
                                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                                    active
                                      ? 'bg-indigo-100 text-indigo-700'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {count}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </details>

            {filters.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {filters.topics.map((topicKey) => (
                  <button
                    key={topicKey}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        topics: prev.topics.filter((item) => item !== topicKey),
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                  >
                    <span>{TOPIC_TITLE_BY_KEY.get(topicKey) ?? topicKey}</span>
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}

            {isTopicCountMode && (
              <CountDistributionPanel
                title="Quantidade por tópico"
                idPrefix="topic-count"
                items={filters.topics.map((topicKey) => ({
                  key: topicKey,
                  label: TOPIC_TITLE_BY_KEY.get(topicKey) ?? topicKey,
                  available: availableByTopic[topicKey] ?? 0,
                  value: effectiveTopicCounts[topicKey] ?? 0,
                }))}
                onChangeCount={(topicKey, nextValue) =>
                  setTopicCounts((prev) => ({
                    ...prev,
                    [topicKey]: nextValue,
                  }))
                }
              />
            )}
          </div>
        )}

        {availableSubtopics.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Subassuntos (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableSubtopics.map((subtopic) => {
                const active = filters.subtopics.includes(subtopic);
                return (
                  <button
                    key={subtopic}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        subtopics: toggleSelection(prev.subtopics, subtopic),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {subtopic}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {availableDifficulties.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Dificuldade (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableDifficulties.map((difficulty) => {
                const active = filters.difficulties.includes(difficulty);
                return (
                  <button
                    key={difficulty}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        difficulties: toggleSelection(
                          prev.difficulties,
                          difficulty
                        ),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {difficulty}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-medium text-slate-800">
              Incluir questões
            </p>
            <InfoPopoverButton
              title="Como funciona"
              items={[
                'Marque exatamente quais grupos de questões deseja incluir no sorteio com base no seu histórico.',
                'Por padrão, questões já acertadas e anuladas ficam de fora para priorizar inéditas e erradas.',
              ]}
              ariaLabel="Explicação sobre quais questões incluir"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {REVIEW_FILTER_OPTIONS.map((option) => {
              const active = reviewFilter.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setReviewFilter((prev) =>
                      prev.includes(option.value)
                        ? prev.filter((item) => item !== option.value)
                        : [...prev, option.value]
                    )
                  }
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="custom-title"
              className="block text-sm font-medium text-slate-800"
            >
              Nome do simulado
            </label>
            <input
              id="custom-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Automático se vazio"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="custom-count"
              className="block text-sm font-medium text-slate-800"
            >
              Quantidade de questões
            </label>
            <input
              id="custom-count"
              type="number"
              min={1}
              value={
                isTopicCountMode
                  ? topicTotalCount
                  : isSubjectCountMode
                    ? subjectTotalCount
                    : requestedCount
              }
              onChange={(event) => {
                const nextTotal = Math.max(
                  1,
                  Math.floor(Number(event.target.value) || 1)
                );
                setRequestedCount(nextTotal);
                if (isTopicCountMode) {
                  setTopicCounts(
                    distributeQuestionsEqually(
                      nextTotal,
                      filters.topics,
                      availableByTopic
                    )
                  );
                } else if (isSubjectCountMode) {
                  setSubjectCounts(
                    distributeQuestionsEqually(
                      nextTotal,
                      filters.subjects,
                      availableBySubject
                    )
                  );
                }
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="custom-duration"
              className="block text-sm font-medium text-slate-800"
            >
              Duração em minutos (opcional)
            </label>
            <input
              id="custom-duration"
              type="number"
              min={1}
              value={durationInput}
              onChange={(event) => setDurationInput(event.target.value)}
              placeholder="Sem limite"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        {availableCount === 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Nenhuma questão disponível para os filtros selecionados. Ajuste as provas ou os filtros acima.
          </div>
        )}

        {!isSubjectCountMode &&
          !isTopicCountMode &&
          availableCount > 0 &&
          requestedCount > availableCount && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Você solicitou {requestedCount} questões, mas apenas {availableCount}{' '}
            estão disponíveis com os filtros selecionados.
          </div>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={availableCount === 0 || totalRequestedCount < 1}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Shuffle className="h-4 w-4" />
            Gerar e iniciar simulado
          </button>
        </div>
      </form>

      {savedSimulators.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Simulados Personalizados Salvos ({savedSimulators.length})
          </h3>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {savedSimulators.map((sim) => {
              const attempt = readPersistedCustomAttempt(sim.id);
              const simCompletedResults = completedCustomResults.filter(
                (r) => r.customId === sim.id
              );
              const latestCompleted = simCompletedResults[0];
              const answeredCount = attempt
                ? Object.keys(attempt.objectiveAnswers).length
                : 0;

              const status = !attempt
                ? 'not_started'
                : attempt.isCompleted || attempt.status === 'completed'
                  ? 'completed'
                  : attempt.status === 'paused'
                    ? 'paused'
                    : 'in_progress';

              const actionLabel =
                status === 'completed'
                  ? 'Consultar'
                  : status === 'paused'
                    ? 'Retomar'
                    : status === 'in_progress'
                      ? 'Continuar'
                      : 'Iniciar';

              return (
                <article
                  key={sim.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      {editingSimulatorId === sim.id ? (
                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(event) =>
                              setEditingTitle(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault();
                                handleConfirmRename(sim.id);
                              } else if (event.key === 'Escape') {
                                handleCancelRename();
                              }
                            }}
                            autoFocus
                            aria-label="Novo nome do simulado"
                            className="min-w-0 flex-1 rounded-lg border border-indigo-300 px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleConfirmRename(sim.id)}
                            disabled={!editingTitle.trim()}
                            aria-label="Salvar nome do simulado"
                            className="rounded-lg bg-indigo-600 p-1.5 text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelRename}
                            aria-label="Cancelar edição do nome"
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-50"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex min-w-0 items-center gap-1.5">
                          <h4 className="truncate font-semibold text-slate-900">
                            {sim.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => handleStartRename(sim)}
                            aria-label={`Renomear ${sim.title}`}
                            title="Renomear simulado"
                            className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                      {status === 'completed' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Concluído
                        </span>
                      )}
                      {status === 'paused' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          <PauseCircle className="h-3.5 w-3.5" />
                          Interrompido
                        </span>
                      )}
                      {status === 'in_progress' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                          Em andamento
                        </span>
                      )}
                      {status === 'not_started' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          Não iniciado
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(sim.createdAt).toLocaleString('pt-BR')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        {answeredCount}/{sim.questionRefs.length}
                      </span>
                      {status === 'completed' &&
                        latestCompleted?.accuracyPercentage !== null &&
                        latestCompleted?.accuracyPercentage !== undefined && (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {latestCompleted.accuracyPercentage}%
                          </span>
                        )}
                      {status === 'paused' &&
                      attempt?.remainingMs !== null &&
                      attempt?.remainingMs !== undefined ? (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                          <Clock className="h-3.5 w-3.5" />
                          Restante: {formatRemainingMs(attempt.remainingMs)}
                        </span>
                      ) : (
                        sim.durationMinutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {sim.durationMinutes} min
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setSimulatorToDelete(sim)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:text-rose-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Excluir
                    </button>

                    {status === 'completed' && (
                      <>
                        <Link
                          to={
                            latestCompleted
                              ? `/resultado/personalizado/${sim.id}?attemptId=${latestCompleted.attemptId}`
                              : `/resultado/personalizado/${sim.id}`
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Ver resultado
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setSimulatorToRedo(sim)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Refazer simulado
                        </button>
                      </>
                    )}

                    {status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() =>
                          setPendingSimulatorConfirmation({
                            config: sim,
                            mode:
                              status === 'not_started' ? 'start' : 'resume',
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {actionLabel}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {simulatorToRedo && (
        <RedoCustomSimulatorModal
          config={simulatorToRedo}
          onClose={() => setSimulatorToRedo(null)}
        />
      )}

      <AttemptConfirmationModal
        isOpen={pendingSimulatorConfirmation !== null}
        mode={pendingSimulatorConfirmation?.mode ?? 'start'}
        examTitle={pendingSimulatorConfirmation?.config.title ?? ''}
        startDetails={
          pendingSimulatorConfirmation
            ? {
                objectiveCount:
                  pendingSimulatorConfirmation.config.questionRefs.length,
                discursiveCount: 0,
                durationMinutes:
                  pendingSimulatorConfirmation.config.durationMinutes,
              }
            : undefined
        }
        resumeDetails={(() => {
          if (
            !pendingSimulatorConfirmation ||
            pendingSimulatorConfirmation.mode !== 'resume'
          ) {
            return undefined;
          }
          const persisted = readPersistedCustomAttempt(
            pendingSimulatorConfirmation.config.id,
          );
          if (!persisted) {
            return undefined;
          }
          return buildCustomResumeDetails(
            persisted,
            pendingSimulatorConfirmation.config.questionRefs.length,
          );
        })()}
        onCancel={() => setPendingSimulatorConfirmation(null)}
        onConfirm={() => {
          if (!pendingSimulatorConfirmation) {
            return;
          }
          const targetId = pendingSimulatorConfirmation.config.id;
          setPendingSimulatorConfirmation(null);
          navigate(`/simulado/personalizado/${targetId}`);
        }}
      />

      {simulatorToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-custom-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-delete-custom-title"
              className="text-lg font-semibold text-slate-900"
            >
              Excluir simulado personalizado?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Esta ação é definitiva. A configuração de{' '}
              <span className="font-semibold text-slate-900">
                {simulatorToDelete.title}
              </span>
              , suas questões sorteadas e todo o progresso salvo serão removidos permanentemente. As questões originais do banco de provas não serão afetadas.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSimulatorToDelete(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Excluir permanentemente
              </button>
            </div>
          </div>
        </div>
      )}

      {isInsufficientModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="insufficient-questions-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="insufficient-questions-title"
              className="text-lg font-semibold text-slate-900"
            >
              Quantidade insuficiente de questões
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Você solicitou {requestedCount} questões, mas apenas{' '}
              <span className="font-semibold text-slate-900">
                {availableCount}
              </span>{' '}
              estão disponíveis para os filtros selecionados. Deseja iniciar o simulado mesmo assim com {availableCount}{' '}
              {availableCount === 1 ? 'questão' : 'questões'}?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsInsufficientModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Ajustar filtros
              </button>
              <button
                type="button"
                onClick={() => startCustomSimulator(availableCount)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Iniciar com {availableCount} questões
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
