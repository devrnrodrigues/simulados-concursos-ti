import { Eye, EyeOff } from 'lucide-react';

interface ResultAnswerToggleButtonProps {
  showCorrectAnswers: boolean;
  onToggle: () => void;
}

export function ResultAnswerToggleButton({
  showCorrectAnswers,
  onToggle,
}: ResultAnswerToggleButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={showCorrectAnswers}
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
        showCorrectAnswers
          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      {showCorrectAnswers ? (
        <>
          <EyeOff className="h-3.5 w-3.5" />
          Ocultar alternativas certas
        </>
      ) : (
        <>
          <Eye className="h-3.5 w-3.5" />
          Ver alternativas certas
        </>
      )}
    </button>
  );
}
