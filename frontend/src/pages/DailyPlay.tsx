import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { ArrowRight, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cssColor } from '../context/ThemeContext';
import { completeAttempt, DailyChallenge, ensureChallenge, loadMyResult, loadResults, startAttempt, todayKey } from '../utils/daily';
import { recordQuizResult } from '../utils/progress';
import { QuizRunner, formatDuration } from '../components/QuizRunner';
import { ShareResult } from '../components/ShareResult';
import { Loader } from '../components/Loader';

type Phase = 'loading' | 'error' | 'playing' | 'saving' | 'done';

export const DailyPlay: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, refreshUserProfile } = useAuth();
  const [phase, setPhase] = useState<Phase>('loading');
  const [error, setError] = useState('');
  const [challenge, setChallenge] = useState<DailyChallenge | null>(null);
  const [result, setResult] = useState<{ correct: number; timeMs: number; rank: number } | null>(null);
  const started = useRef(false);

  const begin = async () => {
    if (!userProfile?.uid) return;
    setPhase('loading');
    setError('');
    try {
      // One attempt per day: anyone who already started goes back to the overview
      if (await loadMyResult(todayKey(), userProfile.uid)) {
        navigate('/daily', { replace: true });
        return;
      }
      const c = await ensureChallenge(userProfile.uid);
      await startAttempt(c.dateKey, { uid: userProfile.uid, name: userProfile.name, collegeName: userProfile.collegeName });
      setChallenge(c);
      setPhase('playing');
    } catch (err: any) {
      console.error('Daily challenge start failed:', err);
      setError(err?.message || "Couldn't start today's challenge. Please try again.");
      setPhase('error');
    }
  };

  useEffect(() => {
    // Guard against React StrictMode running the effect twice in development
    if (started.current || !userProfile?.uid) return;
    started.current = true;
    begin();
  }, [userProfile?.uid]);

  const finish = async (answers: (string | null)[], elapsedMs: number) => {
    if (!challenge || !userProfile?.uid) return;
    setPhase('saving');
    const correct = challenge.questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    try {
      await completeAttempt(challenge.dateKey, userProfile.uid, correct, elapsedMs);
      await recordQuizResult(
        userProfile.uid,
        {
          topic: `Daily: ${challenge.topic} · ${challenge.subtopic}`,
          score: correct * 10,
          percentage: correct * 10,
          previousLevel: 0,
          newLevel: 0,
        },
        { updateLevel: false }
      );
      await refreshUserProfile();
      const board = await loadResults(challenge.dateKey);
      setResult({ correct, timeMs: elapsedMs, rank: board.findIndex((r) => r.uid === userProfile.uid) + 1 });
      setPhase('done');
      if (correct === 10) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors: [cssColor('--c-sky-400'), cssColor('--c-white'), cssColor('--c-amber-400')] });
      }
    } catch (err) {
      console.error('Saving daily result failed:', err);
      setError("Your answers were checked, but the result couldn't be saved. Check your connection.");
      setResult({ correct, timeMs: elapsedMs, rank: 0 });
      setPhase('done');
    }
  };

  if (phase === 'loading') return <Loader fullScreen={false} label="Preparing today's challenge" />;
  if (phase === 'saving') return <Loader fullScreen={false} label="Saving your result" />;

  if (phase === 'error') {
    return (
      <div className="max-w-md mx-auto my-20 p-8 auth-glass-card text-center space-y-4">
        <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
        <h2 className="text-lg font-semibold text-white">Daily challenge unavailable</h2>
        <p className="text-sm text-slate-300">{error}</p>
        <div className="flex gap-2">
          <Link to="/daily" className="flex-1 clean-button-secondary">Back</Link>
          <button type="button" onClick={begin} className="flex-1 clean-button-primary">
            <RotateCcw className="w-4 h-4" /> Try again
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'playing' && challenge) {
    return (
      <QuizRunner
        questions={challenge.questions}
        modeLabel="Daily challenge"
        subtitle={`${challenge.topic} · ${challenge.subtopic}`}
        instantFeedback
        fallbackTopic={challenge.topic}
        exitWarning="Leaving now uses up today's only attempt, and it won't appear on the leaderboard."
        onFinish={finish}
        onExit={() => navigate('/daily')}
      />
    );
  }

  if (phase === 'done' && result && challenge) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 space-y-6 animate-fade-in">
        <div className="auth-glass-card p-8 text-center space-y-5">
          <div className="inline-flex p-3 rounded-lg border border-sky-400/30 text-sky-400">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold text-white">Daily challenge complete</h1>
            <p className="text-xs text-slate-400">{challenge.topic} · {challenge.subtopic}</p>
          </div>
          <dl className="grid grid-cols-3 gap-3">
            <div className="clean-glass-card p-4">
              <dt className="text-xs text-slate-500">Score</dt>
              <dd className="font-mono text-2xl text-sky-400">{result.correct}/10</dd>
            </div>
            <div className="clean-glass-card p-4">
              <dt className="text-xs text-slate-500">Time</dt>
              <dd className="font-mono text-2xl text-white">{formatDuration(result.timeMs)}</dd>
            </div>
            <div className="clean-glass-card p-4">
              <dt className="text-xs text-slate-500">Rank today</dt>
              <dd className="font-mono text-2xl text-white">{result.rank ? `#${result.rank}` : '—'}</dd>
            </div>
          </dl>
          <p className="text-xs text-slate-400">+{result.correct * 10} XP · today counts toward your streak</p>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <div className="flex gap-2">
            <Link to="/daily" className="flex-1 clean-button-secondary">See leaderboard</Link>
            <Link to="/" className="flex-1 clean-button-primary">
              <span>Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="clean-glass-card p-6">
          <ShareResult
            data={{
              mode: 'Daily challenge',
              subtitle: `${challenge.topic} · ${challenge.subtopic}`,
              score: `${result.correct}/10`,
              detail: `${result.rank ? `Rank #${result.rank} today · ` : ''}${formatDuration(result.timeMs)}`,
              name: userProfile?.name || '',
            }}
            message={`I scored ${result.correct}/10 in today's Quiz Worthy daily challenge on ${challenge.subtopic} (${challenge.topic}). Can you beat it?`}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default DailyPlay;
