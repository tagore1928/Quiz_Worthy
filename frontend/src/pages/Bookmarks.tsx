import React from 'react';
import { MAX_BOOKMARKS, useBookmarks } from '../context/BookmarksContext';
import { BookmarksList } from '../components/BookmarksList';

export const Bookmarks: React.FC = () => {
  const { items } = useBookmarks();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.06] pb-5 animate-fade-in">
        <div className="space-y-3">
          <span className="eyebrow">Bookmarks</span>
          <h1 className="text-4xl font-semibold text-white">Questions to revise</h1>
          <p className="text-sm text-slate-400 max-w-lg">
            Save tricky questions from any quiz, daily challenge or interview, then test yourself here before an interview.
            Answers stay hidden until you reveal them.
          </p>
        </div>
        <div className="text-right">
          <span className="font-mono text-2xl text-sky-400">{items.length}</span>
          <span className="font-mono text-sm text-slate-500"> / {MAX_BOOKMARKS} saved</span>
          <div className="meter-track w-40 mt-2 ml-auto">
            <div className="meter-fill" style={{ width: `${(items.length / MAX_BOOKMARKS) * 100}%` }} />
          </div>
        </div>
      </section>

      <BookmarksList />
    </div>
  );
};

export default Bookmarks;
