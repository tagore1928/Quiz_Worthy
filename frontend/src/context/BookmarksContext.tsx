import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';
import { QuizQuestion } from '../types/quiz';

export const MAX_BOOKMARKS = 10;

export interface BookmarkItem {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  topic: string;
  difficulty?: string;
  savedAt: string;
}

// Stable id from the question text, so the same question can't be saved twice.
const bookmarkId = (question: string): string => {
  let h = 2166136261;
  for (let i = 0; i < question.length; i++) {
    h ^= question.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
};

export type ToggleResult = 'added' | 'removed' | 'full' | 'error';

interface BookmarksContextValue {
  items: BookmarkItem[];
  loading: boolean;
  isBookmarked: (question: string) => boolean;
  toggle: (question: QuizQuestion, topic: string) => Promise<ToggleResult>;
  remove: (id: string) => Promise<void>;
}

const BookmarksContext = createContext<BookmarksContextValue | undefined>(undefined);

// Bookmarks live in users/{uid}/private/bookmarks as one list (Firestore rules cap it at 10).
export const BookmarksProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userProfile } = useAuth();
  const uid = userProfile?.uid;
  const [items, setItems] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!uid) {
      setItems([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getDoc(doc(db, 'users', uid, 'private', 'bookmarks'))
      .then((snap) => {
        if (!cancelled) setItems(snap.exists() ? (snap.data().items as BookmarkItem[]) || [] : []);
      })
      .catch((err) => console.error('Error loading bookmarks:', err))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [uid]);

  const save = useCallback(
    async (next: BookmarkItem[]) => {
      if (!uid) return;
      await setDoc(doc(db, 'users', uid, 'private', 'bookmarks'), { items: next, updatedAt: new Date().toISOString() });
      setItems(next);
    },
    [uid]
  );

  const isBookmarked = useCallback((question: string) => items.some((b) => b.id === bookmarkId(question)), [items]);

  const toggle = useCallback(
    async (q: QuizQuestion, topic: string): Promise<ToggleResult> => {
      const id = bookmarkId(q.question);
      try {
        if (items.some((b) => b.id === id)) {
          await save(items.filter((b) => b.id !== id));
          return 'removed';
        }
        if (items.length >= MAX_BOOKMARKS) return 'full';
        const item: BookmarkItem = {
          id,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          topic: q.topic || topic,
          ...(q.difficulty ? { difficulty: q.difficulty } : {}),
          savedAt: new Date().toISOString(),
        };
        await save([item, ...items]);
        return 'added';
      } catch (err) {
        console.error('Error saving bookmark:', err);
        return 'error';
      }
    },
    [items, save]
  );

  const remove = useCallback(async (id: string) => save(items.filter((b) => b.id !== id)), [items, save]);

  return (
    <BookmarksContext.Provider value={{ items, loading, isBookmarked, toggle, remove }}>{children}</BookmarksContext.Provider>
  );
};

export const useBookmarks = (): BookmarksContextValue => {
  const ctx = useContext(BookmarksContext);
  if (!ctx) throw new Error('useBookmarks must be used within a BookmarksProvider');
  return ctx;
};
