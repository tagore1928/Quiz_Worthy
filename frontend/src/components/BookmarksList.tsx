import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Eye, EyeOff, Trash2 } from 'lucide-react';
import { MAX_BOOKMARKS, useBookmarks } from '../context/BookmarksContext';
import { Loader } from './Loader';

/**
 * Shared revision list for saved bookmark questions with reveal-answer and remove controls.
 */
export const BookmarksList: React.FC = () => {
  const { items, loading, remove } = useBookmarks();
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);
  const [error, setError] = useState('');

  const toggleReveal = (id: string) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const confirmRemove = async (id: string) => {
    setError('');
    try {
      await remove(id);
    } catch {
      setError("Couldn't remove the bookmark. Try again.");
    } finally {
      setPendingRemove(null);
    }
  };

  if (loading) return <Loader fullScreen={false} label="Loading bookmarks" />;

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-rose-400">{error}</p>}

      {items.length === 0 ? (
        <div className="clean-glass-card p-10 text-center space-y-3">
          <Bookmark className="w-8 h-8 text-slate-600 mx-auto" />
          <h2 className="text-lg font-semibold text-white">Start your revision list</h2>
          <p className="text-sm text-slate-400">
            Tap the bookmark icon on any question to save it here. You can keep up to {MAX_BOOKMARKS}.
          </p>
          <Link to="/" className="clean-button-primary w-auto inline-flex px-5">Find a quiz</Link>
        </div>
      ) : (
        <ol className="space-y-4">
          {items.map((item, i) => {
            const shown = revealed.has(item.id);
            return (
              <li key={item.id} className="clean-glass-card p-5 sm:p-6 space-y-4 animate-fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">{String(i + 1).padStart(2, '0')}</span>
                    <span className="clean-badge bg-white/[0.03] text-slate-300 border-white/10">{item.topic}</span>
                    {item.difficulty && <span className="clean-badge bg-white/[0.03] text-slate-400 border-white/10">{item.difficulty}</span>}
                    <span className="text-[11px] text-slate-500">
                      Saved {new Date(item.savedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  {pendingRemove === item.id ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-400">Remove?</span>
                      <button
                        type="button"
                        onClick={() => confirmRemove(item.id)}
                        className="px-2 py-1 rounded-md text-[11px] font-medium bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingRemove(null)}
                        className="px-2 py-1 rounded-md text-[11px] text-slate-300 border border-white/10 hover:bg-white/5"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingRemove(item.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-md"
                      aria-label="Remove bookmark"
                      title="Remove bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-base text-white leading-relaxed whitespace-pre-line">{item.question}</p>

                <ul className="grid sm:grid-cols-2 gap-2">
                  {item.options.map((opt, oi) => {
                    const correct = shown && opt === item.correctAnswer;
                    return (
                      <li
                        key={opt}
                        className={`p-3 rounded-lg border text-sm flex items-start gap-2.5 ${
                          correct ? 'border-emerald-400 bg-emerald-500/10 text-emerald-200' : 'border-white/[0.08] text-slate-300'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-md border border-white/10 flex items-center justify-center text-xs font-mono text-slate-400 flex-shrink-0">
                          {String.fromCharCode(65 + oi)}
                        </span>
                        {opt}
                      </li>
                    );
                  })}
                </ul>

                {shown && (
                  <p className="text-sm text-slate-300 leading-relaxed border-l-2 border-sky-400 pl-3 animate-fade-in">{item.explanation}</p>
                )}

                <button
                  type="button"
                  onClick={() => toggleReveal(item.id)}
                  className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300"
                >
                  {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {shown ? 'Hide answer' : 'Show answer'}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};

export default BookmarksList;

