import type { DiscursiveQuestion } from '../../types/exam';
import { RichStatement } from './RichContent';

interface DiscursiveQuestionViewProps {
  question: DiscursiveQuestion;
  answerText: string;
  isDisabled?: boolean;
  onChangeAnswer: (text: string) => void;
  isLarge?: boolean;
}

export function DiscursiveQuestionView({
  question,
  answerText,
  isDisabled = false,
  onChangeAnswer,
  isLarge = false,
}: DiscursiveQuestionViewProps) {
  const lineCount =
    answerText.trim().length === 0 ? 0 : answerText.split(/\r?\n/).length;
  const charCount = answerText.length;

  return (
    <div className="space-y-6">
      <RichStatement
        statement={question.statement}
        images={question.images}
        tables={question.tables}
        codeBlock={question.codeBlock}
        codeBlocks={question.codeBlocks}
        isLarge={isLarge}
      />

      {question.items && question.items.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          {question.items.map((item) => (
            <div
              key={item.letter}
              className={`flex gap-2.5 text-slate-800 ${isLarge ? 'text-base' : 'text-sm'}`}
            >
              <span className="font-semibold text-indigo-700">
                {item.letter})
              </span>
              <span>{item.prompt}</span>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`discursive-${question.id}`}
            className="text-sm font-medium text-slate-800"
          >
            Sua resposta
          </label>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            {question.minLines !== undefined && question.maxLines !== undefined && (
              <span>
                Referência: {question.minLines} a {question.maxLines} linhas
              </span>
            )}
            {question.maxCharacters !== undefined && (
              <span>Máx.: {question.maxCharacters} caracteres</span>
            )}
            {question.maxWords !== undefined && (
              <span>Máx.: {question.maxWords} palavras</span>
            )}
          </div>
        </div>

        <textarea
          id={`discursive-${question.id}`}
          rows={10}
          value={answerText}
          disabled={isDisabled}
          onChange={(event) => onChangeAnswer(event.target.value)}
          placeholder="Digite aqui a sua resposta discursiva..."
          className={`w-full rounded-xl border border-slate-300 bg-white p-4 leading-relaxed ${isLarge ? 'text-base' : 'text-sm'} text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-600`}
        />

        <div className="flex justify-end gap-4 text-xs text-slate-500">
          <span>
            {lineCount} {lineCount === 1 ? 'linha' : 'linhas'}
          </span>
          <span>
            {charCount} {charCount === 1 ? 'caractere' : 'caracteres'}
          </span>
        </div>
      </div>
    </div>
  );
}
