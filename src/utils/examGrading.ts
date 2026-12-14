import type { BankObjectiveQuestion } from '../types/customSimulator';
import type {
  ExamMetadata,
  ObjectiveQuestion,
  OptionKey,
} from '../types/exam';

export type QuestionCorrectionStatus =
  | 'correct'
  | 'incorrect'
  | 'blank'
  | 'annulled'
  | 'no_answer_key';

export interface SingleQuestionGrade {
  status: QuestionCorrectionStatus;
  pointsEarned: number | null;
  maxPoints: number | null;
}

export interface GradedObjectiveQuestion {
  question: ObjectiveQuestion;
  selectedOption: OptionKey | null;
  status: QuestionCorrectionStatus;
  pointsEarned: number | null;
  maxPoints: number | null;
}

export interface GradedCustomQuestion extends GradedObjectiveQuestion {
  index: number;
  item: BankObjectiveQuestion;
}

export interface ExamGradingSummary {
  totalObjective: number;
  correctCount: number;
  incorrectCount: number;
  blankCount: number;
  annulledCount: number;
  withoutKeyCount: number;
  evaluatedCount: number;
  accuracyPercentage: number | null;
  score: number | null;
  maxScore: number | null;
  questions: GradedObjectiveQuestion[];
}

export interface CustomExamGradingSummary {
  total: number;
  correctCount: number;
  incorrectCount: number;
  blankCount: number;
  annulledCount: number;
  withoutKeyCount: number;
  evaluatedCount: number;
  accuracyPercentage: number | null;
  score: number | null;
  maxScore: number | null;
  items: GradedCustomQuestion[];
}

function findSubjectForQuestion(
  question: ObjectiveQuestion,
  metadata: ExamMetadata
) {
  return metadata.subjects.find(
    (s) =>
      s.id === question.subjectId ||
      (s.startQuestion !== undefined &&
        s.endQuestion !== undefined &&
        question.number >= s.startQuestion &&
        question.number <= s.endQuestion) ||
      s.questionNumbers?.includes(question.number)
  );
}

function getQuestionPoints(
  question: ObjectiveQuestion,
  metadata: ExamMetadata
): number | null {
  const scoring = metadata.scoring;
  if (!scoring) {
    return null;
  }

  const subject = findSubjectForQuestion(question, metadata);

  if (subject?.pointsPerQuestion !== undefined) {
    return subject.pointsPerQuestion;
  }

  if (scoring.correctAnswerScore === undefined) {
    return null;
  }

  const weight = subject?.weight ?? 1;
  return scoring.correctAnswerScore * weight;
}

export function gradeSingleObjectiveQuestion(
  question: ObjectiveQuestion,
  selectedOption: OptionKey | null,
  metadata: ExamMetadata
): SingleQuestionGrade {
  let status: QuestionCorrectionStatus;

  if (question.isAnnulled) {
    status = 'annulled';
  } else if (
    metadata.answerKeyStatus === 'unavailable' ||
    !question.correctOption
  ) {
    status = 'no_answer_key';
  } else if (!selectedOption) {
    status = 'blank';
  } else if (selectedOption === question.correctOption) {
    status = 'correct';
  } else {
    status = 'incorrect';
  }

  const scoring = metadata.scoring;
  if (!scoring) {
    return {
      status,
      pointsEarned: null,
      maxPoints: null,
    };
  }

  const questionPoints = getQuestionPoints(question, metadata);
  if (questionPoints === null) {
    return {
      status,
      pointsEarned: null,
      maxPoints: null,
    };
  }

  if (status === 'annulled') {
    if (scoring.annulledPolicy === 'award_all') {
      return {
        status,
        pointsEarned: questionPoints,
        maxPoints: questionPoints,
      };
    }

    return {
      status,
      pointsEarned: 0,
      maxPoints: questionPoints,
    };
  }

  if (status === 'no_answer_key') {
    return {
      status,
      pointsEarned: null,
      maxPoints: null,
    };
  }

  if (status === 'correct') {
    return {
      status,
      pointsEarned: questionPoints,
      maxPoints: questionPoints,
    };
  }

  if (status === 'incorrect') {
    return {
      status,
      pointsEarned: -(scoring.wrongAnswerPenalty ?? 0),
      maxPoints: questionPoints,
    };
  }

  return {
    status,
    pointsEarned: scoring.blankScore ?? 0,
    maxPoints: questionPoints,
  };
}

export function gradeObjectiveExam(
  questions: ObjectiveQuestion[],
  answers: Record<string, OptionKey>,
  metadata: ExamMetadata
): ExamGradingSummary {
  let correctCount = 0;
  let incorrectCount = 0;
  let blankCount = 0;
  let annulledCount = 0;
  let withoutKeyCount = 0;

  let computedScore = 0;
  let computedMaxScore = 0;

  const gradedQuestions: GradedObjectiveQuestion[] = questions.map(
    (question) => {
      const selectedOption = answers[question.id] ?? null;
      const result = gradeSingleObjectiveQuestion(
        question,
        selectedOption,
        metadata
      );

      if (result.status === 'correct') {
        correctCount += 1;
      } else if (result.status === 'incorrect') {
        incorrectCount += 1;
      } else if (result.status === 'blank') {
        blankCount += 1;
      } else if (result.status === 'annulled') {
        annulledCount += 1;
      } else {
        withoutKeyCount += 1;
      }

      if (result.pointsEarned !== null && result.maxPoints !== null) {
        computedScore += result.pointsEarned;
        computedMaxScore += result.maxPoints;
      }

      return {
        question,
        selectedOption,
        status: result.status,
        pointsEarned: result.pointsEarned,
        maxPoints: result.maxPoints,
      };
    }
  );

  const evaluatedCount = correctCount + incorrectCount + blankCount;

  let score: number | null = null;
  let maxScore: number | null = null;
  const accuracyPercentage: number | null =
    evaluatedCount > 0
      ? Number(((correctCount / evaluatedCount) * 100).toFixed(1))
      : null;

  if (
    metadata.scoring &&
    metadata.scoring.correctAnswerScore !== undefined &&
    withoutKeyCount < questions.length
  ) {
    score = Number(computedScore.toFixed(2));
    maxScore = Number(
      (metadata.scoring.objectiveMaxScore ?? computedMaxScore).toFixed(2)
    );
  }

  return {
    totalObjective: questions.length,
    correctCount,
    incorrectCount,
    blankCount,
    annulledCount,
    withoutKeyCount,
    evaluatedCount,
    accuracyPercentage,
    score,
    maxScore,
    questions: gradedQuestions,
  };
}

export function gradeCustomObjectiveQuestions(
  items: BankObjectiveQuestion[],
  answers: Record<string, OptionKey>
): CustomExamGradingSummary {
  let correctCount = 0;
  let incorrectCount = 0;
  let blankCount = 0;
  let annulledCount = 0;
  let withoutKeyCount = 0;

  let allHaveScoring = items.length > 0;
  let computedScore = 0;
  let computedMaxScore = 0;

  const gradedItems: GradedCustomQuestion[] = items.map((item, index) => {
    const key = `${item.examId}::${item.question.id}`;
    const selectedOption = answers[key] ?? null;
    const result = gradeSingleObjectiveQuestion(
      item.question,
      selectedOption,
      item.metadata
    );

    if (result.status === 'correct') {
      correctCount += 1;
    } else if (result.status === 'incorrect') {
      incorrectCount += 1;
    } else if (result.status === 'blank') {
      blankCount += 1;
    } else if (result.status === 'annulled') {
      annulledCount += 1;
    } else {
      withoutKeyCount += 1;
    }

    if (
      !item.metadata.scoring ||
      item.metadata.scoring.correctAnswerScore === undefined
    ) {
      allHaveScoring = false;
    } else if (result.pointsEarned !== null && result.maxPoints !== null) {
      computedScore += result.pointsEarned;
      computedMaxScore += result.maxPoints;
    }

    return {
      index,
      item,
      question: item.question,
      selectedOption,
      status: result.status,
      pointsEarned: result.pointsEarned,
      maxPoints: result.maxPoints,
    };
  });

  const evaluatedCount = correctCount + incorrectCount + blankCount;

  let score: number | null = null;
  let maxScore: number | null = null;
  let accuracyPercentage: number | null = null;

  if (allHaveScoring && withoutKeyCount < items.length) {
    score = Number(computedScore.toFixed(2));
    maxScore = Number(computedMaxScore.toFixed(2));
    if (maxScore > 0) {
      accuracyPercentage = Number(((score / maxScore) * 100).toFixed(1));
    }
  } else if (evaluatedCount > 0) {
    accuracyPercentage = Number(
      ((correctCount / evaluatedCount) * 100).toFixed(1)
    );
  }

  return {
    total: items.length,
    correctCount,
    incorrectCount,
    blankCount,
    annulledCount,
    withoutKeyCount,
    evaluatedCount,
    accuracyPercentage,
    score,
    maxScore,
    items: gradedItems,
  };
}

export interface NoticeSubjectEvaluation {
  id: string;
  name: string;
  questionCount: number;
  correctCount: number;
  incorrectCount: number;
  blankCount: number;
  annulledCount: number;
  evaluatedCount: number;
  score: number | null;
  maxScore: number | null;
  minimumScore?: number;
  minimumPercentage?: number;
  mustNotZero?: boolean;
  passed: boolean | null;
  failureReason: string | null;
}

export interface NoticeEvaluationResult {
  isScoringComplete: boolean;
  objectiveScore: number | null;
  objectiveMaxScore: number | null;
  passingScore?: number;
  passingPercentage?: number;
  status: 'passed' | 'eliminated' | 'incomplete_rules';
  eliminationReasons: string[];
  subjectResults: NoticeSubjectEvaluation[];
  realPerformanceWithoutAnnulled: {
    correctCount: number;
    evaluatedCount: number;
    accuracyPercentage: number | null;
  };
  hasDiscursive: boolean;
  annulledCount: number;
}

export function evaluateExamByNoticeRules(
  questions: ObjectiveQuestion[],
  answers: Record<string, OptionKey>,
  metadata: ExamMetadata
): NoticeEvaluationResult {
  const scoring = metadata.scoring;
  const hasCompleteScoring = Boolean(
    scoring && scoring.correctAnswerScore !== undefined
  );

  let totalCorrectNonAnnulled = 0;
  let totalEvaluatedNonAnnulled = 0;
  let totalAnnulled = 0;
  let totalScore = 0;
  let totalMaxScore = 0;
  let withoutKeyCount = 0;

  const subjectMap = new Map<
    string,
    {
      correctCount: number;
      incorrectCount: number;
      blankCount: number;
      annulledCount: number;
      evaluatedCount: number;
      score: number;
      maxScore: number;
      hasScore: boolean;
    }
  >();

  for (const subject of metadata.subjects) {
    subjectMap.set(subject.id, {
      correctCount: 0,
      incorrectCount: 0,
      blankCount: 0,
      annulledCount: 0,
      evaluatedCount: 0,
      score: 0,
      maxScore: 0,
      hasScore: hasCompleteScoring,
    });
  }

  for (const question of questions) {
    const selectedOption = answers[question.id] ?? null;
    const result = gradeSingleObjectiveQuestion(
      question,
      selectedOption,
      metadata
    );
    const subject = findSubjectForQuestion(question, metadata);
    const bucket = subject ? subjectMap.get(subject.id) : undefined;

    if (result.status === 'correct') {
      totalCorrectNonAnnulled += 1;
      totalEvaluatedNonAnnulled += 1;
      if (bucket) {
        bucket.correctCount += 1;
        bucket.evaluatedCount += 1;
      }
    } else if (result.status === 'incorrect') {
      totalEvaluatedNonAnnulled += 1;
      if (bucket) {
        bucket.incorrectCount += 1;
        bucket.evaluatedCount += 1;
      }
    } else if (result.status === 'blank') {
      totalEvaluatedNonAnnulled += 1;
      if (bucket) {
        bucket.blankCount += 1;
        bucket.evaluatedCount += 1;
      }
    } else if (result.status === 'annulled') {
      totalAnnulled += 1;
      if (bucket) {
        bucket.annulledCount += 1;
      }
    } else {
      withoutKeyCount += 1;
    }

    if (result.pointsEarned !== null && result.maxPoints !== null) {
      totalScore += result.pointsEarned;
      totalMaxScore += result.maxPoints;
      if (bucket) {
        bucket.score += result.pointsEarned;
        bucket.maxScore += result.maxPoints;
      }
    } else if (bucket) {
      bucket.hasScore = false;
    }
  }

  const eliminationReasons: string[] = [];
  const isScoringComplete =
    hasCompleteScoring && withoutKeyCount < questions.length;

  const subjectResults: NoticeSubjectEvaluation[] = metadata.subjects.map(
    (subject) => {
      const bucket = subjectMap.get(subject.id)!;
      const score =
        isScoringComplete && bucket.hasScore
          ? Number(bucket.score.toFixed(2))
          : null;
      const maxScore =
        isScoringComplete && bucket.hasScore
          ? Number(bucket.maxScore.toFixed(2))
          : null;

      let passed: boolean | null = null;
      let failureReason: string | null = null;

      if (score !== null) {
        passed = true;

        if (subject.mustNotZero && score <= 0) {
          passed = false;
          failureReason = `Nota zero em ${subject.name} (não pode zerar).`;
        } else if (
          subject.minimumScore !== undefined &&
          score < subject.minimumScore
        ) {
          passed = false;
          failureReason = `Pontuação em ${subject.name} (${score} pts) inferior ao mínimo exigido (${subject.minimumScore} pts).`;
        } else if (
          subject.minimumPercentage !== undefined &&
          maxScore !== null &&
          maxScore > 0 &&
          (score / maxScore) * 100 < subject.minimumPercentage
        ) {
          passed = false;
          failureReason = `Pontuação em ${subject.name} abaixo de ${subject.minimumPercentage}%.`;
        }

        if (!passed && failureReason) {
          eliminationReasons.push(failureReason);
        }
      }

      return {
        id: subject.id,
        name: subject.name,
        questionCount: subject.questionCount,
        correctCount: bucket.correctCount,
        incorrectCount: bucket.incorrectCount,
        blankCount: bucket.blankCount,
        annulledCount: bucket.annulledCount,
        evaluatedCount: bucket.evaluatedCount,
        score,
        maxScore,
        minimumScore: subject.minimumScore,
        minimumPercentage: subject.minimumPercentage,
        mustNotZero: subject.mustNotZero,
        passed,
        failureReason,
      };
    }
  );

  const objectiveScore = isScoringComplete
    ? Number(totalScore.toFixed(2))
    : null;
  const objectiveMaxScore = isScoringComplete
    ? Number((scoring?.objectiveMaxScore ?? totalMaxScore).toFixed(2))
    : null;

  if (
    objectiveScore !== null &&
    scoring?.passingScore !== undefined &&
    objectiveScore < scoring.passingScore
  ) {
    eliminationReasons.push(
      `Pontuação total objetiva (${objectiveScore} pts) inferior ao mínimo exigido (${scoring.passingScore} pts).`
    );
  } else if (
    objectiveScore !== null &&
    objectiveMaxScore !== null &&
    objectiveMaxScore > 0 &&
    scoring?.passingPercentage !== undefined &&
    (objectiveScore / objectiveMaxScore) * 100 < scoring.passingPercentage
  ) {
    eliminationReasons.push(
      `Pontuação total objetiva abaixo de ${scoring.passingPercentage}% (${scoring.passingPercentage}% de ${objectiveMaxScore} pts).`
    );
  }

  let status: NoticeEvaluationResult['status'] = 'incomplete_rules';
  if (isScoringComplete) {
    status = eliminationReasons.length > 0 ? 'eliminated' : 'passed';
  }

  const realAccuracy =
    totalEvaluatedNonAnnulled > 0
      ? Number(
          ((totalCorrectNonAnnulled / totalEvaluatedNonAnnulled) * 100).toFixed(
            1
          )
        )
      : null;

  return {
    isScoringComplete,
    objectiveScore,
    objectiveMaxScore,
    passingScore: scoring?.passingScore,
    passingPercentage: scoring?.passingPercentage,
    status,
    eliminationReasons,
    subjectResults,
    realPerformanceWithoutAnnulled: {
      correctCount: totalCorrectNonAnnulled,
      evaluatedCount: totalEvaluatedNonAnnulled,
      accuracyPercentage: realAccuracy,
    },
    hasDiscursive: metadata.discursiveCount > 0,
    annulledCount: totalAnnulled,
  };
}
