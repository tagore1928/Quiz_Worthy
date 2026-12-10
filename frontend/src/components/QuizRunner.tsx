import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';
import { QuizQuestion } from '../types/quiz';
import { BookmarkButton } from './BookmarkButton';

export const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const DIFFICULTY_STYLE: Record<string, string> = {
  Easy: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  Hard: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
};

interface QuizRunnerProps {
  questions: QuizQuestion[];
  modeLabel: string; // e.g. "Daily challenge"
  subtitle: string; // e.g. "Java · Exceptions"
  // true: show right/wrong after each answer. false: interview style, reveal at the end.
  instantFeedback: boolean;
  timeLimitSec?: number; // countdown; the session ends automatically at zero
  fallbackTopic: string; // topic stored with bookmarks when a question has none
  exitWarning?: string; // shown in the exit dialog; defaults to "nothing is saved"
  onFinish: (answers: (string | null)[], elapsedMs: number) => void;
  onExit: () => void;
}

// Runs a list of questions with optional countdown, used by the daily challenge
// and timed interview mode.
export const QuizRunner: React.FC<QuizRunnerProps> = ({
  questions,
  modeLabel,
  subtitle,
  instantFeedback,
  timeLimitSec,
  fallbackTopic,
  exitWarning,
  onFinish,
  onExit,
}) => {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>(() => questions.map(() => null));
  const [revealed, setRevealed] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const startRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const [now, setNow] = useState(Date.now());

  const q = questions[index];
  const selected = answers[index];
  const isLast = index === questions.length - 1;
  const elapsed = now - startRef.current;
  const remainingMs = timeLimitSec ? timeLimitSec * 1000 - elapsed : null;
  const answeredCount = answers.filter((a) => a !== null).length;

  const finish = useCallback(
    (finalAnswers: (string | null)[]) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(finalAnswers, Math.min(Date.now() - startRef.current, timeLimitSec ? timeLimitSec * 1000 : Infinity));
    },
    [onFinish, timeLimitSec]
  );

  // Clock tick
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Time's up: submit whatever has been answered
  useEffect(() => {
    if (remainingMs !== null && remainingMs <= 0) finish(answers);
  }, [remainingMs, answers, finish]);

  // Warn before a reload or tab close throws away the session
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  const choose = (option: string) => {
    if (instantFeedback && revealed) return;
    const next = [...answers];
    next[index] = option;
    setAnswers(next);
    if (instantFeedback) setRevealed(true);
  };

  const goNext = () => {
    if (isLast) {
      finish(answers);
      return;
    }
    setIndex(index + 1);
    setRevealed(false);
  };

  const timerLow = remainingMs !== null && remainingMs < 60_000;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowExitConfirm(true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="clean-badge whitespace-nowrap bg-sky-500/10 text-sky-300 border-sky-400/30">{modeLabel}</span>
          <span
            className={`stat-chip whitespace-nowrap ${timerLow ? 'text-rose-300 border-rose-500/40' : 'text-slate-200'}`}
            aria-live={timerLow ? 'polite' : 'off'}
            title={remainingMs !== null ? 'Time remaining' : 'Time elapsed'}
          >
            <Clock className="w-3.5 h-3.5" />
            {remainingMs !== null ? formatDuration(remainingMs) : formatDuration(elapsed)}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-xs text-white">
            Q{String(index + 1).padStart(2, '0')} <span className="text-slate-500">/ {String(questions.length).padStart(2, '0')}</span>
          </span>
          <span className="font-mono uppercase tracking-wider text-[11px] truncate ml-3">{subtitle}</span>
        </div>
        <div className="meter-track">
          <div className="meter-fill" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      {/* Question */}
      <div key={index} className="clean-glass-card p-6 sm:p-8 space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {q.difficulty && <span className={`clean-badge ${DIFFICULTY_STYLE[q.difficulty]}`}>{q.difficulty}</span>}
            {q.topic && q.topic !== subtitle && (
              <span className="clean-badge bg-white/[0.03] text-slate-300 border-white/10">{q.topic}</span>
            )}
          </div>
          <BookmarkButton question={q} topic={fallbackTopic} compact />
        </div>

        <h2 className="text-lg sm:text-xl font-medium text-white leading-relaxed whitespace-pre-line">{q.question}</h2>

        <div className="space-y-2.5">
          {q.options.map((option, i) => {
            const isSelected = selected === option;
            const isCorrect = option === q.correctAnswer;
            let style = 'border-slate-800 bg-slate-950/40 hover:bg-white/[0.03] hover:border-white/20 text-slate-200';
            if (instantFeedback && revealed) {
              if (isSelected && isCorrect) style = 'border-emerald-400 bg-emerald-500/10 text-emerald-200';
              else if (isSelected) style = 'border-rose-500 bg-rose-500/10 text-rose-200';
              else if (isCorrect) style = 'border-dashed border-emerald-400/70 bg-emerald-500/5 text-emerald-200';
              else style = 'border-slate-900 bg-slate-950/20 opacity-40 text-slate-400';
            } else if (isSelected) {
              style = 'border-sky-400 bg-sky-500/10 text-white';
            }
            return (
              <button
                key={option}
                type="button"
                onClick={() => choose(option)}
                disabled={instantFeedback && revealed}
                aria-pressed={isSelected}
                className={`w-full text-left p-3.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-md border border-white/10 bg-white/[0.03] flex items-center justify-center text-xs font-mono text-slate-300 flex-shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{option}</span>
                </span>
                {instantFeedback && revealed && isSelected && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                {instantFeedback && revealed && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {instantFeedback && revealed && (
          <div className="p-4 bg-white/[0.02] border-l-2 border-sky-400 rounded-r-lg space-y-1 animate-fade-in">
            <div className="flex items-center gap-1.5 text-sky-300 text-xs font-semibold">
              <Info className="w-3.5 h-3.5" /> Explanation
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{q.explanation}</p>
          </div>
        )}

        <div className="pt-2 flex items-center justify-between gap-3">
          {!instantFeedback ? (
            <span className="text-[11px] text-slate-500">
              {answeredCount}/{questions.length} answered
            </span>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            {!instantFeedback && !selected && (
              <button
                type="button"
                onClick={goNext}
                className="px-4 py-2.5 rounded-lg border border-white/10 text-sm text-slate-300 hover:text-white hover:bg-white/[0.04] transition"
              >
                {isLast ? 'Skip and finish' : 'Skip'}
              </button>
            )}
            {(instantFeedback ? revealed : !!selected) && (
              <button type="button" onClick={goNext} className="clean-button-primary w-auto px-5">
                <span>{isLast ? 'Finish' : 'Next question'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Exit confirmation (in-page; browser confirm dialogs can be blocked) */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm auth-glass-card p-6 space-y-4" role="dialog" aria-modal="true" aria-labelledby="exit-runner-title">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-400">Session in progress</p>
            <h3 id="exit-runner-title" className="text-lg font-semibold text-white">
              Leave {modeLabel.toLowerCase()}?
            </h3>
            <p className="text-sm text-slate-400">
              You've answered {answeredCount} of {questions.length} questions.{' '}
              {exitWarning || 'Leaving now discards this attempt and nothing is saved.'}
            </p>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShowExitConfirm(false)} className="flex-1 clean-button-primary">
                Keep going
              </button>
              <button
                type="button"
                onClick={onExit}
                className="flex-1 py-2 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.04] text-sm transition"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizRunner;
