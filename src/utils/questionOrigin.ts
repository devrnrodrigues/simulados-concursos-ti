import type { BankObjectiveQuestion } from '../types/customSimulator';

function formatNoticeLabel(item: BankObjectiveQuestion): string | null {
  if (item.metadata.notice) {
    return `Edital ${item.metadata.notice}`;
  }

  if (
    item.metadata.noticeYear !== null &&
    item.metadata.noticeYear !== undefined
  ) {
    return `Edital ${item.metadata.noticeYear}`;
  }

  return null;
}

export function formatQuestionOriginLabel(item: BankObjectiveQuestion): string {
  const board = item.metadata.boardAcronym ?? item.board;
  const notice = formatNoticeLabel(item);
  const parts = [board, item.examTitle, notice].filter(Boolean);
  const questionCode = `(Q${item.question.number})`;

  return parts.length > 0
    ? `Origem: ${parts.join(' · ')} ${questionCode}`
    : `Origem: ${questionCode}`;
}
