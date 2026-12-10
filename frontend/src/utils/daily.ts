import { collection, doc, getDoc, getDocs, runTransaction, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { QuizQuestion } from '../types/quiz';
import { getISTDateKey } from './dateUtils';

export interface DailyChallenge {
  dateKey: string;
  topic: string;
  subtopic: string;
  questions: QuizQuestion[];
}

export interface DailyResult {
  uid: string;
  name: string;
  collegeName: string;
  status: 'started' | 'completed';
  score?: number;
  correct?: number;
  timeMs?: number;
  startedAt: string;
  completedAt?: string;
}

const apiBase = () => import.meta.env.VITE_API_BASE_URL || '';
const challengeRef = (dateKey: string) => doc(db, 'daily_challenges', dateKey);
const resultRef = (dateKey: string, uid: string) => doc(db, 'daily_challenges', dateKey, 'results', uid);

export const todayKey = () => getISTDateKey();

export const loadChallenge = async (dateKey: string): Promise<DailyChallenge | null> => {
  const snap = await getDoc(challengeRef(dateKey));
  return snap.exists() ? (snap.data() as DailyChallenge) : null;
};

// Returns today's challenge, generating it only if nobody has played yet today.
// If two people start at the same moment, the transaction keeps the first one.
export const ensureChallenge = async (uid: string): Promise<DailyChallenge> => {
  const existing = await loadChallenge(todayKey());
  if (existing) return existing;

  const res = await fetch(`${apiBase()}/api/daily/generate`, { method: 'POST' });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.questions) {
    throw new Error(data?.error || `Today's challenge couldn't be created (error ${res.status}). Please try again.`);
  }

  // The server decides the date (IST) so a client with a wrong clock can't create other days
  const generated = data as DailyChallenge;
  return runTransaction(db, async (tx) => {
    const ref = challengeRef(generated.dateKey);
    const snap = await tx.get(ref);
    if (snap.exists()) return snap.data() as DailyChallenge;
    tx.set(ref, { ...generated, createdAt: new Date().toISOString(), createdBy: uid });
    return generated;
  });
};

export const loadMyResult = async (dateKey: string, uid: string): Promise<DailyResult | null> => {
  const snap = await getDoc(resultRef(dateKey, uid));
  return snap.exists() ? (snap.data() as DailyResult) : null;
};

// Marks today's single attempt as started. Fails if the user already started.
export const startAttempt = (dateKey: string, profile: { uid: string; name: string; collegeName: string }) =>
  setDoc(resultRef(dateKey, profile.uid), {
    uid: profile.uid,
    name: profile.name,
    collegeName: profile.collegeName,
    status: 'started',
    startedAt: new Date().toISOString(),
  });

export const completeAttempt = (dateKey: string, uid: string, correct: number, timeMs: number) =>
  updateDoc(resultRef(dateKey, uid), {
    status: 'completed',
    correct,
    score: correct * 10,
    timeMs: Math.round(timeMs),
    completedAt: new Date().toISOString(),
  });

// Today's leaderboard: finished attempts by score, then by fastest time.
export const loadResults = async (dateKey: string): Promise<DailyResult[]> => {
  const snap = await getDocs(collection(db, 'daily_challenges', dateKey, 'results'));
  const list: DailyResult[] = [];
  snap.forEach((d) => list.push(d.data() as DailyResult));
  return list
    .filter((r) => r.status === 'completed')
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || (a.timeMs ?? 0) - (b.timeMs ?? 0));
};
