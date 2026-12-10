import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Clock, Flame, Medal, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DailyChallenge as Challenge, DailyResult, loadChallenge, loadMyResult, loadResults, todayKey } from '../utils/daily';
import { formatDuration } from '../components/QuizRunner';
import { ShareResult } from '../components/ShareResult';
import { Loader } from '../components/Loader';

export const DailyChallenge: React.FC = () => {
  const { userProfile } = useAuth();
  const dateKey = todayKey();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [mine, setMine] = useState<DailyResult | null>(null);
  const [results, setResults] = useState<DailyResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userProfile?.uid) return;
    (async () => {
      try {
        const [c, m, r] = await Promise.all([
          loadChallenge(dateKey),
          loadMyResult(dateKey, userProfile.uid),
          loadResults(dateKey),
        ]);
        setChallenge(c);
        setMine(m);
        setResults(r);
      } catch (err) {
        console.error('Error loading daily challenge:', err);
        setError("Couldn't load today's challenge. Refresh to try again.");
      } finally {
        setLoading(false);
      }
    })();
  }, [userProfile?.uid, dateKey]);

  if (loading) return <Loader fullScreen={false} label="Loading today's challenge" />;

  const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
  const myRank = mine?.status === 'completed' ? results.findIndex((r) => r.uid === userProfile?.uid) + 1 : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 space-y-10">
      <section className="grid lg:grid-cols-[1.3fr_1fr] gap-8 items-start animate-fade-in">
        <div className="space-y-5">
          <span className="eyebrow">Daily challenge · {dateLabel}</span>
          <h1 className="text-4xl sm:text-5xl font-semibold leading-[1.02] text-white">
            {challenge ? (
              <>
                <span className="text-slate-500">{challenge.topic}:</span>
                <br />
                {challenge.subtopic}
              </>
            ) : (
              <>
                <span className="text-slate-500">Today's topic is</span>
                <br />a surprise.
              </>
            )}
          </h1>
          <p className="text-[15px] text-slate-400 leading-relaxed max-w-lg">
            Everyone gets the same 10 questions today on one focused subtopic, from easy to hard. You get one attempt,
            and the fastest perfect scores top today's leaderboard.
            {!challenge && " The topic is picked when the first person starts, so you could be first."}
          </p>
          <ul className="flex flex-wrap gap-2 text-xs">
            <li className="stat-chip"><CalendarCheck className="w-3.5 h-3.5 text-sky-400" /> 10 questions</li>
            <li className="stat-chip">3 Easy · 4 Medium · 3 Hard</li>
            <li className="stat-chip"><Flame className="w-3.5 h-3.5 text-amber-400" /> Counts toward your streak</li>
          </ul>
          {error && <p className="text-sm text-rose-400">{error}</p>}
        </div>

        {/* Your status */}
        <div className="auth-glass-card p-6 space-y-5">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">Your attempt</span>
          {!mine && (
            <>
              <p className="text-sm text-slate-300">You haven't played today's challenge yet. You have one attempt, so start when you're ready.</p>
              <Link to="/daily/play" className="clean-button-primary">
                <span>Start today's challenge</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
          {mine?.status === 'started' && (
            <p className="text-sm text-slate-300">
              You started today's challenge but didn't finish it. Each person gets one attempt per day, so come back
              tomorrow for a new one.
            </p>
          )}
          {mine?.status === 'completed' && (
            <dl className="grid grid-cols-3 gap-3">
              <div>
                <dt className="text-xs text-slate-500">Score</dt>
                <dd className="font-mono text-2xl text-sky-400">{mine.score}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Time</dt>
                <dd className="font-mono text-2xl text-white">{formatDuration(mine.timeMs ?? 0)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Rank</dt>
                <dd className="font-mono text-2xl text-white">#{myRank}</dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      {mine?.status === 'completed' && challenge && (
        <section className="clean-glass-card p-6 max-w-xl">
          <ShareResult
            data={{
              mode: 'Daily challenge',
              subtitle: `${challenge.topic} · ${challenge.subtopic}`,
              score: `${mine.correct}/10`,
              detail: `Rank #${myRank} today · ${formatDuration(mine.timeMs ?? 0)}`,
              name: userProfile?.name || '',
            }}
            message={`I scored ${mine.correct}/10 in today's Quiz Worthy daily challenge on ${challenge.subtopic} (${challenge.topic}). Can you beat it?`}
          />
        </section>
      )}

      {/* Today's leaderboard */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-white/[0.06] pb-3">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> Today's leaderboard
          </h2>
          <span className="font-mono text-xs text-slate-500">{results.length} finished</span>
        </div>
        {results.length === 0 ? (
          <p className="text-sm text-slate-500 py-6">No one has finished today's challenge yet. Be the first on the board.</p>
        ) : (
          <div className="clean-glass-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Institution</th>
                  <th className="py-3 px-4 text-right">Score</th>
                  <th className="py-3 px-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {results.slice(0, 50).map((r, i) => {
                  const me = r.uid === userProfile?.uid;
                  return (
                    <tr key={r.uid} className={me ? 'bg-sky-500/[0.06]' : ''}>
                      <td className="py-3 px-4 font-mono text-slate-300">
                        {i < 3 && <Medal className={`w-4 h-4 inline mr-1 ${i === 0 ? 'text-amber-400' : 'text-slate-400'}`} />}#{i + 1}
                      </td>
                      <td className="py-3 px-4 text-white">
                        {r.name}
                        {me && <span className="ml-2 clean-badge bg-sky-500/10 text-sky-300 border-sky-400/30">You</span>}
                      </td>
                      <td className="py-3 px-4 text-slate-400 hidden sm:table-cell truncate max-w-[220px]">{r.collegeName}</td>
                      <td className="py-3 px-4 text-right font-mono text-sky-400">{r.correct}/10</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-300">
                        <Clock className="w-3 h-3 inline mr-1 text-slate-500" />
                        {formatDuration(r.timeMs ?? 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default DailyChallenge;
