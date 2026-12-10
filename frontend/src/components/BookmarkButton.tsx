import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { MAX_BOOKMARKS, useBookmarks } from '../context/BookmarksContext';
import { QuizQuestion } from '../types/quiz';

// Save / unsave a question for later revision. Shows why when the list is full.
export const BookmarkButton: React.FC<{ question: QuizQuestion; topic: string; compact?: boolean }> = ({
  question,
  topic,
  compact = false,
}) => {
  const { isBookmarked, toggle, items } = useBookmarks();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>('');
  const saved = isBookmarked(question.question);

  const onClick = async () => {
    setBusy(true);
    setMessage('');
    const result = await toggle(question, topic);
    setBusy(false);
    if (result === 'full') setMessage(`You can save up to ${MAX_BOOKMARKS} questions.`);
    if (result === 'error') setMessage("Couldn't update bookmarks. Try again.");
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        aria-pressed={saved}
        title={saved ? 'Remove bookmark' : `Bookmark (${items.length}/${MAX_BOOKMARKS} used)`}
        className={`inline-flex items-center gap-1.5 rounded-md border text-xs transition-colors disabled:opacity-50 ${
          compact ? 'p-1.5' : 'px-2.5 py-1.5'
        } ${
          saved
            ? 'border-sky-400/40 bg-sky-500/10 text-sky-300'
            : 'border-white/10 text-slate-400 hover:text-white hover:border-white/25'
        }`}
      >
        {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
        {!compact && <span>{saved ? 'Saved' : 'Bookmark'}</span>}
      </button>
      {message && (
        <span role="status" className="text-[11px] text-amber-400">
          {message}{' '}
          <Link to="/bookmarks" className="underline underline-offset-2 hover:text-amber-300">
            Manage bookmarks
          </Link>
        </span>
      )}
    </div>
  );
};

export default BookmarkButton;
