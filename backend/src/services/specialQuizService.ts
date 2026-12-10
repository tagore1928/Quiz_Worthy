import { OFFLINE_QUESTION_BANK } from '../data/offlineQuestionBank';
import { DEFAULT_TOPICS, TOPIC_SUBTOPICS } from '../data/subtopics';
import { QUESTION_RULES, QuizQuestion, QuizUnavailableError, requestQuestions, shuffle } from './groqQuizService';

const SYSTEM_PROMPT =
  'You are a Senior Computer Science Educator and technical interviewer. Write multiple-choice interview questions. Output STRICT JSON only.';

// Today's date in India Standard Time (UTC+05:30) as YYYY-MM-DD; the app's day boundary.
export const istDateKey = (date: Date = new Date()): string =>
  new Date(date.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

// Stable hash so a given date always maps to the same topic and subtopic, even if
// two people trigger generation at the same moment.
const hash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const pickDailyTopic = (dateKey: string): { topic: string; subtopic: string } => {
  const topic = DEFAULT_TOPICS[hash(`topic:${dateKey}`) % DEFAULT_TOPICS.length];
  const subtopics = TOPIC_SUBTOPICS[topic];
  const subtopic = subtopics[hash(`subtopic:${dateKey}`) % subtopics.length];
  return { topic, subtopic };
};

export interface DailyChallenge {
  dateKey: string;
  topic: string;
  subtopic: string;
  questions: QuizQuestion[];
}

const DAILY_MIX = { Easy: 3, Medium: 4, Hard: 3 };

// Generates today's challenge: 10 questions on one subtopic, mixed difficulty,
// ordered from easiest to hardest. Called only when the first person opens the
// challenge that day, so no tokens are spent on days nobody plays.
export const generateDailyChallenge = async (): Promise<DailyChallenge> => {
  const dateKey = istDateKey();
  const { topic, subtopic } = pickDailyTopic(dateKey);

  const userPrompt = `Write a 10-question daily challenge on the subtopic "${subtopic}" within "${topic}".
Every question must be specifically about ${subtopic}, not ${topic} in general.
Use mixed difficulty: exactly ${DAILY_MIX.Easy} Easy, ${DAILY_MIX.Medium} Medium and ${DAILY_MIX.Hard} Hard questions, ordered from Easy to Hard.
Return ONLY a valid JSON object matching this schema:
{
  "questions": [
    {
      "question": "Question text here",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "difficulty": "Easy",
      "explanation": "Why the correct option is right."
    }
  ]
}

Exactly 10 questions. "difficulty" is one of "Easy", "Medium", "Hard".
${QUESTION_RULES}`;

  // Require every difficulty level to be represented
  const mixed = (qs: QuizQuestion[]) => (['Easy', 'Medium', 'Hard'] as const).every((d) => qs.filter((q) => q.difficulty === d).length >= 2);

  const questions = await requestQuestions(SYSTEM_PROMPT, userPrompt, 10, `daily ${dateKey}`, mixed);
  if (!questions) {
    // Deliberately no offline fallback: the curated bank can't match the subtopic,
    // and a placeholder set would be stored as everyone's challenge for the day.
    throw new QuizUnavailableError("Today's challenge couldn't be generated right now. Please try again in a minute.");
  }

  const order = { Easy: 0, Medium: 1, Hard: 2 };
  const sorted = [...questions].sort((a, b) => order[a.difficulty!] - order[b.difficulty!]);
  return { dateKey, topic, subtopic, questions: sorted.map((q, i) => ({ ...q, id: i + 1, topic })) };
};

export interface InterviewSet {
  source: 'ai' | 'offline';
  topics: string[];
  questions: QuizQuestion[];
}

const INTERVIEW_TOPICS = 5;
const PER_TOPIC = 3;
export const INTERVIEW_QUESTIONS = INTERVIEW_TOPICS * PER_TOPIC; // 15

// Timed interview mode: 15 questions across 5 random topics, mixed difficulty.
export const generateInterviewSet = async (): Promise<InterviewSet> => {
  const topics = shuffle(DEFAULT_TOPICS).slice(0, INTERVIEW_TOPICS);

  const userPrompt = `Write a ${INTERVIEW_QUESTIONS}-question mock technical interview covering these topics: ${topics.map((t) => `"${t}"`).join(', ')}.
Write exactly ${PER_TOPIC} questions per topic, and mix difficulty overall: 5 Easy, 5 Medium and 5 Hard.
Each question's "topic" must be copied exactly from the list above.
Return ONLY a valid JSON object matching this schema:
{
  "questions": [
    {
      "topic": "${topics[0]}",
      "question": "Question text here",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "difficulty": "Medium",
      "explanation": "Why the correct option is right."
    }
  ]
}

Exactly ${INTERVIEW_QUESTIONS} questions. "difficulty" is one of "Easy", "Medium", "Hard".
${QUESTION_RULES}`;

  // Every question must name one of the chosen topics so the report can group them
  const onTopic = (qs: QuizQuestion[]) => qs.every((q) => q.topic && topics.includes(q.topic));

  const questions = await requestQuestions(SYSTEM_PROMPT, userPrompt, INTERVIEW_QUESTIONS, 'interview', onTopic);
  if (questions) {
    return { source: 'ai', topics, questions: shuffle(questions).map((q, i) => ({ ...q, id: i + 1 })) };
  }

  // Offline fallback: 3 curated questions from each chosen topic
  const offline: QuizQuestion[] = topics.flatMap((topic) =>
    shuffle(OFFLINE_QUESTION_BANK[topic] || [])
      .slice(0, PER_TOPIC)
      .map((entry) => ({
        id: 0,
        topic,
        question: entry.q,
        options: shuffle([entry.answer, ...entry.wrong]),
        correctAnswer: entry.answer,
        explanation: entry.why,
      }))
  );
  return { source: 'offline', topics, questions: shuffle(offline).map((q, i) => ({ ...q, id: i + 1 })) };
};
