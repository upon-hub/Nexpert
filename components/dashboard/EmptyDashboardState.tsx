import React from 'react';
import {
  GraduationCap,
  Users,
  Compass,
  ClipboardList,
  ArrowRight,
  Sparkles,
  Target,
  BookOpen
} from 'lucide-react';

export type EmptyDashboardView = 'roadmap' | 'term' | 'weekly' | 'system';

interface EmptyDashboardStateProps {
  view: EmptyDashboardView;
  isParent?: boolean;
  onCreateProfile: () => void;
  onTakeAssessment: () => void;
}

const copy: Record<EmptyDashboardStateProps['view'], { title: string; body: string; cta: string; icon: React.ReactNode; bullets: string[] }> = {
  roadmap: {
    title: "Architect a university-bound plan",
    body: "Build a personalised roadmap from today&#39;s grades to tomorrow&#39;s university offer. Start by creating a student profile, then take the RIASEC + Tahatū assessments so we can recommend realistic universities, degrees and majors.",
    cta: "Create a profile to start",
    icon: <GraduationCap className="w-10 h-10 text-indigo-600" />,
    bullets: [
      "Map subjects and credits to your target degree",
      "Compare NZ, Australia and global university options",
      "Track term-by-term progress and readiness"
    ]
  },
  term: {
    title: "Term-by-term execution view",
    body: "The term view shows what to focus on each term: academic priorities, extracurriculars and key dates. You need a profile and a chosen path to see it.",
    cta: "Set up a profile",
    icon: <Target className="w-10 h-10 text-emerald-600" />,
    bullets: [
      "Plan each term around rank-score and entry targets",
      "Link weekly routine to term goals",
      "Get alerts when milestones are at risk"
    ]
  },
  weekly: {
    title: "Weekly routine sync",
    body: "Turn the roadmap into a weekly schedule of study blocks, sport, music and downtime. Add a profile first so we can calibrate the load.",
    cta: "Create profile and build routine",
    icon: <BookOpen className="w-10 h-10 text-amber-600" />,
    bullets: [
      "Balance academic workload with extracurriculars",
      "Reserve deep-focus blocks for hardest subjects",
      "Recover and protect sleep/exercise time"
    ]
  },
  system: {
    title: "University repository",
    body: "Browse degree requirements, subject prerequisites, QS rankings and career outcomes for universities in New Zealand, Australia and beyond.",
    cta: "Explore university data",
    icon: <Compass className="w-10 h-10 text-purple-600" />,
    bullets: [
      "Search degrees by major and region",
      "Compare entry standards side by side",
      "Save favourites to a student profile"
    ]
  }
};

export const EmptyDashboardState: React.FC<EmptyDashboardStateProps> = ({
  view,
  isParent = false,
  onCreateProfile,
  onTakeAssessment
}) => {
  const c = copy[view];
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-10">
        <div className="flex flex-col sm:flex-row items-start gap-5 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0">
            {c.icon}
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-950 leading-tight">
              {c.title}
            </h2>
            <p className="text-slate-500 mt-2 text-base leading-relaxed">
              {c.body}
            </p>
          </div>
        </div>

        <div className="bg-slate-50 rounded-2xl p-5 sm:p-6 mb-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
            What you can do here
          </h3>
          <ul className="space-y-3">
            {c.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-3 text-slate-700">
                <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onCreateProfile}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-indigo-950 text-white rounded-2xl font-semibold hover:bg-indigo-900 transition-all"
          >
            <Users className="w-5 h-5" />
            {isParent ? "Add a student profile" : c.cta}
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onTakeAssessment}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-semibold hover:bg-slate-50 transition-all"
          >
            <ClipboardList className="w-5 h-5" />
            Take RIASEC / Tahatū assessment
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmptyDashboardState;
