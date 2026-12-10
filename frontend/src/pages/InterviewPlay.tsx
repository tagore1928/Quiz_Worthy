import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, RotateCcw, Target, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { QuizQuestion } from '../types/quiz';
import { recordQuizResult } from '../utils/progress';
import { QuizRunner, formatDuration } from '../components/QuizRunner';
import { ShareResult } from '../components/ShareResult';
import { BookmarkButton } from '../components/BookmarkButton';
import { Loader } from '../components/Loader';
import { INTERVIEW_TIME_LIMIT_SEC } from './Interview';

type Phase = 'loading' | 'error' | 'playing' | 'report';

interface Breakdown {
  label: string;
  correct: number;
  total: number;
}

const groupBy = (questions: QuizQuestion[], answers: (string | null)[], key: (q: QuizQuestion) => string | undefined): Breakdown[] => {
  const map = new Map<string, Breakdown>();
  questions.forEach((q, i) => {
    const label = key(q);
    if (!label) return;
    const row = map.get(label) || { label, correct: 0, total: 0 };
    row.total += 1;
    if (answers[i] === q.correctAnswer) row.correct += 1;
    map.set(label, row);
  });
  return [...map.values()];
};

const pct = (b: Breakdown) => Math.round((b.correct / b.total) * 100);

const AccuracyRow: React.FC<{ row: Breakdown; weak?: boolean }> = ({ row, weak }) => (
  <li className="space-y-1.5">
    <div className="flex items-center justify-between text-sm">
      <span className={weak ? 'text-rose-300' : 'text-slate-200'}>{row.label}</span>
      <span className="font-mono text-xs text-slate-400">
        {row.correct}/{row.total} · {pct(row)}%
      </span>
    </div>
    <div className="meter-track">
      <div
        className={weak ? 'h-full rounded-[2px] bg-rose-400' : 'meter-fill'}
        style={{ width: `${Math.max(pct(row), 3)}%` }}
      />
    </div>
  </li>
);

export const InterviewPlay: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, refreshUserProfile } = useAuth();
  const [phase, setPhase] = useState<Phase>('loading');
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [offline, setOffline] = useState(false);
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [saveError, setSaveError] = useState('');
  const started = useRef(false);

  const load = async () => {
    setPhase('loading');
    setError('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/interview/generate`, { method: 'POST' });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.questions?.length) {
        throw new Error(data?.error || `The interview couldn't be created (error ${res.status}). Please try again.`);
      }
      setQuestions(data.questions);
      setOffline(data.source === 'offline');
      setPhase('playing');
    } catch (err: any) {
      setError(err?.message || "Couldn't reach the quiz server. Check your connection and try again.");
      setPhase('error');
    }
  };

  useEffect(() => {
    // Guard against React StrictMode running the effect twice in development
    if (started.current) return;
    started.current = true;
    load();
  }, []);

  const finish = async (finalAnswers: (string | null)[], ms: number) => {
    setAnswers(finalAnswers);
    setElapsedMs(ms);
    setPhase('report');
    window.scrollTo(0, 0);
    if (!userProfile?.uid) return;
    const correct = questions.filter((q, i) => finalAnswers[i] === q.correctAnswer).length;
    const percentage = Math.round((correct / questions.length) * 100);
    try {
      await recordQuizResult(
        userProfile.uid,
        { topic: 'Interview mode', score: percentage, percentage, previousLevel: 0, newLevel: 0 },
        { updateLevel: false }
      );
      await refreshUserProfile();
    } catch (err) {
      console.error('Saving interview result failed:', err);
      setSaveError("Your report is below, but the result couldn't be saved. Check your connection.");
    }
  };

  if (phase === 'loading') return <Loader fullScreen={false} label="Preparing your interview" />;

  if (phase === 'error') {
    return (
      <div className="max-w-md mx-auto my-20 p-8 auth-glass-card text-center space-y-4">
        <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
        <h2 className="text-lg font-semibold text-white">Interview unavailable</h2>
        <p className="text-sm text-slate-300">{error}</p>
        <div className="flex gap-2">
          <Link to="/interview" className="flex-1 clean-button-secondary">Back</Link>
          <button type="button" onClick={load} className="flex-1 clean-button-primary">
            <RotateCcw className="w-4 h-4" /> Try again
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'playing') {
    return (
      <QuizRunner
        questions={questions}
        modeLabel="Mock interview"
        subtitle={offline ? 'Mixed topics · offline set' : 'Mixed topics'}
        instantFeedback={false}
        timeLimitSec={INTERVIEW_TIME_LIMIT_SEC}
        fallbackTopic="Interview mode"
        onFinish={finish}
        onExit={() => navigate('/interview')}
      />
    );
  }

  // Report
  const correct = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
  const skipped = answers.filter((a) => a === null).length;
  const accuracy = Math.round((correct / questions.length) * 100);
  const byTopic = groupBy(questions, answers, (q) => q.topic).sort((a, b) => pct(a) - pct(b));
  const byDifficulty = groupBy(questions, answers, (q) => q.difficulty).sort(
    (a, b) => ['Easy', 'Medium', 'Hard'].indexOf(a.label) - ['Easy', 'Medium', 'Hard'].indexOf(b.label)
  );
  const weak = byTopic.filter((t) => pct(t) < 67);
  const timedOut = elapsedMs >= INTERVIEW_TIME_LIMIT_SEC * 1000;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-8 animate-fade-in">
      <section className="grid lg:grid-cols-[1.3fr_1fr] gap-6 items-start">
        <div className="space-y-4">
          <span className="eyebrow">Interview report</span>
          <h1 className="text-4xl font-semibold text-white">
            {correct}/{questions.length} <span className="text-slate-500">correct</span>
          </h1>
          <ul className="flex flex-wrap gap-2 text-xs">
            <li className="stat-chip">Accuracy {accuracy}%</li>
            <li className="stat-chip">Time {formatDuration(elapsedMs)}{timedOut ? ' (time ran out)' : ''}</li>
            <li className="stat-chip">{skipped} skipped</li>
            <li className="stat-chip text-sky-400">+{accuracy} XP</li>
          </ul>
          {saveError && <p className="text-xs text-rose-400">{saveError}</p>}
          {weak.length > 0 ? (
            <div className="p-4 rounded-lg border border-rose-500/30 bg-rose-500/[0.06] space-y-2">
              <p className="flex items-center gap-2 text-sm font-medium text-rose-300">
                <AlertTriangle className="w-4 h-4" /> Weak areas
              </p>
              <p className="text-sm text-slate-300">
                You got under two-thirds right in {weak.map((w) => w.label).join(', ')}. Practise{' '}
                {weak.length > 1 ? 'these topics' : 'this topic'} next.
              </p>
              <Link to={`/quiz/${encodeURIComponent(weak[0].label)}`} className="inline-flex items-center gap-1.5 text-sm text-sky-400 hover:text-sky-300">
                <Target className="w-4 h-4" /> Practise {weak[0].label}
              </Link>
            </div>
          ) : (
            <div className="p-4 rounded-lg border border-emerald-500/30 bg-emerald-500/[0.06] text-sm text-emerald-300">
              No weak areas this time: you got at least two-thirds right in every topic.
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={load} className="clean-button-primary w-auto px-5">
              <RotateCcw className="w-4 h-4" /> New interview
            </button>
            <Link to="/" className="clean-button-secondary w-auto px-5">
              Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="auth-glass-card p-6 space-y-6">
          <div className="space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">By topic</p>
            <ul className="space-y-3">
              {byTopic.map((row) => (
                <AccuracyRow key={row.label} row={row} weak={pct(row) < 67} />
              ))}
            </ul>
          </div>
          {byDifficulty.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-white/[0.06]">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400 pt-2">By difficulty</p>
              <ul className="space-y-3">
                {byDifficulty.map((row) => (
                  <AccuracyRow key={row.label} row={row} />
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="clean-glass-card p-6 max-w-xl">
        <ShareResult
          data={{
            mode: 'Mock interview',
            subtitle: `${byTopic.length} topics · ${questions.length} questions`,
            score: `${correct}/${questions.length}`,
            detail: `Accuracy ${accuracy}% · ${formatDuration(elapsedMs)}`,
            name: userProfile?.name || '',
          }}
          message={`I scored ${correct}/${questions.length} in a timed mock technical interview on Quiz Worthy. Try one yourself:`}
        />
      </section>

      {/* Answer review */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white border-b border-white/[0.06] pb-3">Review your answers</h2>
        <ol className="space-y-3">
          {questions.map((q, i) => {
            const given = answers[i];
            const right = given === q.correctAnswer;
            return (
              <li key={q.id} className="clean-glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">Q{String(i + 1).padStart(2, '0')}</span>
                    {q.topic && <span className="clean-badge bg-white/[0.03] text-slate-300 border-white/10">{q.topic}</span>}
                    {q.difficulty && <span className="clean-badge bg-white/[0.03] text-slate-400 border-white/10">{q.difficulty}</span>}
                    {right ? (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-300"><CheckCircle2 className="w-3.5 h-3.5" /> Correct</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-rose-300">
                        <XCircle className="w-3.5 h-3.5" /> {given === null ? 'Skipped' : 'Incorrect'}
                      </span>
                    )}
                  </div>
                  <BookmarkButton question={q} topic={q.topic || 'Interview mode'} />
                </div>
                <p className="text-sm text-white whitespace-pre-line leading-relaxed">{q.question}</p>
                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  {!right && given !== null && (
                    <p className="p-2.5 rounded-md border border-rose-500/30 bg-rose-500/[0.06] text-rose-200">
                      <span className="block text-[10.5px] uppercase tracking-wider text-rose-400/80 font-mono">Your answer</span>
                      {given}
                    </p>
                  )}
                  <p className="p-2.5 rounded-md border border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-200">
                    <span className="block text-[10.5px] uppercase tracking-wider text-emerald-400/80 font-mono">Correct answer</span>
                    {q.correctAnswer}
                  </p>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed border-l-2 border-sky-400 pl-3">{q.explanation}</p>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
};

export default InterviewPlay;
