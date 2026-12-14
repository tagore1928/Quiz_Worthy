import React from 'react';
import { BrainCircuit, Code, Cpu, Award } from 'lucide-react';

const PRACTICE_MODES = [
  {
    mode: 'Topic Quiz',
    questions: '10 MCQs',
    cadence: 'Untimed, on-demand',
    scope: '1 chosen topic',
    difficulty: 'Adaptive (Level 1–3)',
  },
  {
    mode: 'Daily Challenge',
    questions: '10 MCQs',
    cadence: '1 shared set/day (IST)',
    scope: '1 rotating subtopic',
    difficulty: '3 Easy, 4 Medium, 3 Hard',
  },
  {
    mode: 'Timed Interview',
    questions: '15 MCQs',
    cadence: '15-minute timer',
    scope: '5 random topics (3 each)',
    difficulty: '5 Easy, 5 Medium, 5 Hard',
  },
];

const FAQS = [
  {
    q: 'What is Quiz Worthy and who should use it?',
    a: 'Quiz Worthy is a web-based technical interview practice platform for computer science students, university learners, and software engineering candidates. It delivers 10-question multiple-choice quizzes across 10 core subjects—including DSA, Operating Systems, DBMS, and Python—combining AI question generation with instant explanations, timed mock interviews, and mastery tracking.',
  },
  {
    q: 'How does adaptive difficulty work on Quiz Worthy?',
    a: 'Quiz Worthy tracks your mastery level from Level 1 (Beginner) to Level 3 (Advanced) for each topic. After finishing a 10-question quiz, scoring 0–40% sets your next level to 1, scoring 41–70% sets level 2, and scoring 71–100% advances you to level 3 automatically.',
  },
  {
    q: 'What happens if AI quiz generation is temporarily unavailable?',
    a: 'Quiz Worthy routes standard topic quizzes through an AI pipeline that falls back across two Groq models before using a built-in bank of 100 curated offline questions (10 per built-in topic). When served from the backup bank, the quiz displays an Offline set badge so practice continues uninterrupted.',
  },
  {
    q: 'How do Daily Challenges and Timed Mock Interviews differ from regular quizzes?',
    a: 'Standard topic quizzes generate 10 questions on one subject at your current adaptive level. Daily Challenges create a shared 10-question subtopic quiz each day in IST with 3 Easy, 4 Medium, and 3 Hard questions, while Timed Interviews test 15 mixed questions across 5 topics in 15 minutes.',
  },
  {
    q: 'Can I save tricky questions and track my study consistency?',
    a: 'Yes. You can bookmark up to 10 questions during quizzes, Daily Challenges, or Timed Interviews and revise them later with hidden answers in your Profile or Bookmarks page. Quiz Worthy also tracks XP, daily task checklists, Silver and Gold badges, institution leaderboards, and a 365-day activity heatmap.',
  },
];

export const AboutUs: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <section className="clean-glass-card p-8 space-y-4 text-center">
        <div className="inline-flex p-2.5 rounded-lg border border-white/10 text-sky-400 mb-1">
          <BrainCircuit className="w-7 h-7" />
        </div>
        <h1 className="text-4xl font-semibold text-white">
          Technical Interview Practice &amp; CS Quizzes on Quiz Worthy
        </h1>
        <p className="text-slate-300 max-w-2xl mx-auto text-xs sm:text-sm leading-relaxed">
          Quiz Worthy, based in Hyderabad, India, is an interactive technical interview practice and computer science assessment platform for CS students and software engineering candidates. It generates adaptive 10-question quizzes across 10 core subjects—including DSA, Operating Systems, DBMS, Computer Networks, Python, Java, C++, Frontend, Backend, and Machine Learning—with instant explanations, daily challenges, and 15-minute mock interviews.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="clean-glass-card p-6 space-y-2.5">
          <div className="p-2 w-fit rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <Cpu className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-white">How Does Adaptive Difficulty Work?</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Topic levels adjust automatically between Level 1 (0–40%), Level 2 (41–70%), and Level 3 (71–100%) based on your latest quiz score.
          </p>
        </div>

        <div className="clean-glass-card p-6 space-y-2.5">
          <div className="p-2 w-fit rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <Code className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-white">What Topics &amp; Fallbacks Are Included?</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Practice 10 built-in computer science topics backed by Groq AI generation and 100 curated offline questions (10 per topic) for uninterrupted study.
          </p>
        </div>

        <div className="clean-glass-card p-6 space-y-2.5">
          <div className="p-2 w-fit rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Award className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-white">How Are Progress &amp; Rankings Tracked?</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Earn XP, bookmark up to 10 revision questions, collect Silver and Gold badges (50 active days), and view global or institution leaderboards.
          </p>
        </div>
      </section>

      <section className="clean-glass-card p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-semibold text-white">
          Which Practice Mode Should You Choose?
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px] uppercase">
                <th className="py-2.5 pr-4">Mode</th>
                <th className="py-2.5 pr-4">Questions</th>
                <th className="py-2.5 pr-4">Time / Cadence</th>
                <th className="py-2.5 pr-4">Topic Scope</th>
                <th className="py-2.5">Difficulty Mix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-slate-300">
              {PRACTICE_MODES.map((row) => (
                <tr key={row.mode}>
                  <td className="py-3 pr-4 font-medium text-white">{row.mode}</td>
                  <td className="py-3 pr-4">{row.questions}</td>
                  <td className="py-3 pr-4">{row.cadence}</td>
                  <td className="py-3 pr-4">{row.scope}</td>
                  <td className="py-3">{row.difficulty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="clean-glass-card p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-semibold text-white">
          Frequently Asked Questions About Quiz Worthy
        </h2>
        <div className="space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="border-t border-white/[0.06] pt-4 first:border-t-0 first:pt-0 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">{item.q}</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
