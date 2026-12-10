import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, EyeOff, Layers, Timer } from 'lucide-react';

export const INTERVIEW_TIME_LIMIT_SEC = 15 * 60;

export const Interview: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 space-y-10">
    <section className="grid lg:grid-cols-[1.3fr_1fr] gap-8 items-start animate-fade-in">
      <div className="space-y-5">
        <span className="eyebrow">Timed interview mode</span>
        <h1 className="text-4xl sm:text-5xl font-semibold leading-[1.02] text-white">
          <span className="text-slate-500">A mock interview,</span>
          <br />
          against the clock.
        </h1>
        <p className="text-[15px] text-slate-400 leading-relaxed max-w-lg">
          15 questions across 5 random topics, from easy to hard, in 15 minutes. Like a real interview, you won't see
          answers until the end. Then you get a report showing your weak areas and what to practise next.
        </p>
        <Link to="/interview/play" className="clean-button-primary w-auto inline-flex px-6">
          <span>Start interview</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="auth-glass-card p-6">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">How it works</span>
        <ul className="mt-4 space-y-4">
          {[
            { icon: Layers, title: '15 questions, 5 topics', text: '3 questions from each of 5 randomly chosen topics, with mixed difficulty.' },
            { icon: Timer, title: '15-minute timer', text: 'About a minute per question. When time runs out, your answers are submitted.' },
            { icon: EyeOff, title: 'No answers until the end', text: 'Pick an answer or skip, and move on. You can bookmark questions as you go.' },
            { icon: BarChart3, title: 'Weak-area report', text: 'Accuracy by topic and difficulty, plus a full review with explanations.' },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <span className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-sky-400 flex-shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <span>
                <span className="block text-sm text-white">{title}</span>
                <span className="block text-xs text-slate-400 leading-relaxed">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </div>
);

export default Interview;
