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

function getQuestionPoints(
  question: ObjectiveQuestion,
  metadata: ExamMetadata
): number {
  const scoring = metadata.scoring;
  if (!scoring) {
    return 0;
  }

  const subject = metadata.subjects.find(
    (s) =>
      s.id === question.subjectId ||
      (s.startQuestion !== undefined &&
        s.endQuestion !== undefined &&
        question.number >= s.startQuestion &&
        question.number <= s.endQuestion) ||
      s.questionNumbers?.includes(question.number)
  );

  if (subject?.pointsPerQuestion !== undefined) {
    return subject.pointsPerQuestion;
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
      maxPoints: 0,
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
      pointsEarned: -scoring.wrongAnswerPenalty,
      maxPoints: questionPoints,
    };
  }

  return {
    status,
    pointsEarned: scoring.blankScore,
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
  let accuracyPercentage: number | null = null;

  if (metadata.scoring && withoutKeyCount < questions.length) {
    score = Number(computedScore.toFixed(2));
    maxScore = Number(
      (metadata.scoring.objectiveMaxScore ?? computedMaxScore).toFixed(2)
    );

    if (maxScore > 0) {
      accuracyPercentage = Number(((score / maxScore) * 100).toFixed(1));
    }
  } else if (evaluatedCount > 0) {
    accuracyPercentage = Number(
      ((correctCount / evaluatedCount) * 100).toFixed(1)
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

    if (!item.metadata.scoring) {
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
