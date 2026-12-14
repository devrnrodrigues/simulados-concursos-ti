import { RotateCcw } from 'lucide-react';
import type { ObjectiveQuestion, OptionKey } from '../../types/exam';
import {
  CodeBlockView,
  QuestionTableView,
  RichStatement,
  SafeQuestionImage,
} from './RichContent';

interface ObjectiveQuestionViewProps {
  question: ObjectiveQuestion;
  selectedOption?: OptionKey;
  isDisabled?: boolean;
  onSelectOption: (option: OptionKey) => void;
  onClearOption: () => void;
  isLarge?: boolean;
}

export function ObjectiveQuestionView({
  question,
  selectedOption,
  isDisabled = false,
  onSelectOption,
  onClearOption,
  isLarge = false,
}: ObjectiveQuestionViewProps) {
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

      <div className="space-y-3" role="radiogroup" aria-label={`Alternativas da questão ${question.number}`}>
        {question.options.map((option) => {
          const isSelected = selectedOption === option.letter;

          return (
            <button
              key={option.letter}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isDisabled}
              onClick={() => onSelectOption(option.letter)}
              className={`flex w-full items-start gap-3 rounded-xl border text-left ${isLarge ? 'p-4 sm:p-5' : 'p-4'} transition-all ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              } ${isDisabled ? 'cursor-not-allowed opacity-75 hover:bg-white' : ''}`}
            >
              <span
                className={`mt-0.5 flex shrink-0 items-center justify-center rounded-lg font-semibold transition-colors ${
                  isLarge ? 'h-8 w-8 text-sm' : 'h-7 w-7 text-xs'
                } ${
                  isSelected
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-300 bg-slate-50 text-slate-700'
                }`}
              >
                {option.letter}
              </span>

              <div
                className={`min-w-0 flex-1 space-y-2 text-slate-800 ${
                  isLarge ? 'text-base leading-relaxed sm:text-lg' : 'text-sm sm:text-base'
                }`}
              >
                {(option.text || option.image) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {option.text && (
                      <span className="whitespace-pre-line">{option.text}</span>
                    )}
                    {option.image && (
                      <SafeQuestionImage
                        image={option.image}
                        inline={option.image.placement !== 'block'}
                      />
                    )}
                  </div>
                )}

                {option.table && <QuestionTableView table={option.table} />}
                {option.codeBlock && <CodeBlockView block={option.codeBlock} />}
              </div>
            </button>
          );
        })}
      </div>

      {selectedOption && !isDisabled && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClearOption}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar resposta
          </button>
        </div>
      )}
    </div>
  );
}
