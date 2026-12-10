export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  // Present on daily challenge and interview questions
  difficulty?: Difficulty;
  topic?: string;
}

export interface QuizResponse {
  topic: string;
  level: number;
  source?: 'ai' | 'offline';
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id?: string;
  topic: string;
  score: number;
  percentage: number;
  previousLevel: number;
  newLevel: number;
  timestamp: string;
}
