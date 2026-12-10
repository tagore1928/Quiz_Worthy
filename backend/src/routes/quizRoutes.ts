import { Router, Request, Response } from 'express';
import { generateQuizQuestions, QuizUnavailableError } from '../services/groqQuizService';
import { generateDailyChallenge, generateInterviewSet } from '../services/specialQuizService';

const router = Router();

const handleQuizGeneration = async (req: Request, res: Response) => {
  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (e) {
        body = {};
      }
    }

    const topic = body?.topic || req.query?.topic as string || 'Operating Systems';
    const rawLevel = body?.level || req.query?.level;
    const parsedLevel = typeof rawLevel === 'string' ? parseInt(rawLevel, 10) : rawLevel;
    const quizLevel = typeof parsedLevel === 'number' && [1, 2, 3].includes(parsedLevel) ? parsedLevel : 2;

    const quizData = await generateQuizQuestions(topic, quizLevel);
    return res.status(200).json(quizData);
  } catch (error: any) {
    if (error instanceof QuizUnavailableError) {
      return res.status(503).json({ error: error.message });
    }
    console.error('Quiz generation error:', error);
    return res.status(500).json({ error: 'Quiz generation failed. Please try again.' });
  }
};

// Daily challenge: generated on demand by the first player of the day; the client
// stores it in Firestore so everyone else that day reuses it.
const handleDailyGeneration = async (_req: Request, res: Response) => {
  try {
    return res.status(200).json(await generateDailyChallenge());
  } catch (error: any) {
    if (error instanceof QuizUnavailableError) {
      return res.status(503).json({ error: error.message });
    }
    console.error('Daily challenge generation error:', error);
    return res.status(500).json({ error: "Couldn't create today's challenge. Please try again." });
  }
};

// Timed interview mode: 15 mixed-topic questions
const handleInterviewGeneration = async (_req: Request, res: Response) => {
  try {
    return res.status(200).json(await generateInterviewSet());
  } catch (error: any) {
    console.error('Interview generation error:', error);
    return res.status(500).json({ error: "Couldn't create the interview questions. Please try again." });
  }
};

router.post('/daily/generate', handleDailyGeneration);
router.post('/interview/generate', handleInterviewGeneration);

// Mount handlers across common path patterns
router.post('/generate', handleQuizGeneration);
router.get('/generate', handleQuizGeneration);
router.post('/quiz/generate', handleQuizGeneration);
router.get('/quiz/generate', handleQuizGeneration);
router.post('/api/quiz/generate', handleQuizGeneration);
router.get('/api/quiz/generate', handleQuizGeneration);
router.post('/', handleQuizGeneration);
router.get('/', handleQuizGeneration);

export default router;
