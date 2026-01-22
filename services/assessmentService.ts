import { RIASECResults, TahatuResults } from '../types';

// RIASEC Questions based on Holland Code theory
export const RIASEC_QUESTIONS = [
  { id: 1, text: "I enjoy working with tools and machinery", category: 'R' },
  { id: 2, text: "I like to investigate and research topics", category: 'I' },
  { id: 3, text: "I enjoy creative and artistic activities", category: 'A' },
  { id: 4, text: "I like helping and teaching others", category: 'S' },
  { id: 5, text: "I enjoy leading and managing projects", category: 'E' },
  { id: 6, text: "I prefer organized and structured work", category: 'C' },
  { id: 7, text: "I like building and fixing things", category: 'R' },
  { id: 8, text: "I enjoy solving complex problems", category: 'I' },
  { id: 9, text: "I like expressing myself through art", category: 'A' },
  { id: 10, text: "I enjoy working with people", category: 'S' },
  { id: 11, text: "I like selling and persuading", category: 'E' },
  { id: 12, text: "I prefer following clear procedures", category: 'C' },
  { id: 13, text: "I enjoy outdoor and physical work", category: 'R' },
  { id: 14, text: "I like analyzing data and information", category: 'I' },
  { id: 15, text: "I enjoy music, writing, or design", category: 'A' },
  { id: 16, text: "I like counseling and supporting others", category: 'S' },
  { id: 17, text: "I enjoy business and entrepreneurship", category: 'E' },
  { id: 18, text: "I prefer working with numbers and records", category: 'C' },
];

// Tahatu-style Interest Categories
export const TAHATU_CATEGORIES = [
  'Technology & Computing',
  'Health & Medicine',
  'Business & Commerce',
  'Arts & Design',
  'Education & Teaching',
  'Engineering & Construction',
  'Science & Research',
  'Social Services',
  'Law & Justice',
  'Media & Communications'
];

export const TAHATU_QUESTIONS = [
  { id: 1, text: "I'm interested in programming and software development", category: 'Technology & Computing' },
  { id: 2, text: "I want to help people with their health", category: 'Health & Medicine' },
  { id: 3, text: "I'm interested in starting my own business", category: 'Business & Commerce' },
  { id: 4, text: "I enjoy creating visual designs", category: 'Arts & Design' },
  { id: 5, text: "I want to teach and inspire others", category: 'Education & Teaching' },
  { id: 6, text: "I'm interested in building structures", category: 'Engineering & Construction' },
  { id: 7, text: "I enjoy scientific experiments", category: 'Science & Research' },
  { id: 8, text: "I want to help people in need", category: 'Social Services' },
  { id: 9, text: "I'm interested in law and justice", category: 'Law & Justice' },
  { id: 10, text: "I enjoy writing and communication", category: 'Media & Communications' },
];

export const assessmentService = {
  // Process RIASEC assessment results
  processRIASEC: (answers: Record<number, number>): RIASECResults => {
    const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

    RIASEC_QUESTIONS.forEach(q => {
      const answer = answers[q.id] || 0;
      scores[q.category as keyof typeof scores] += answer;
    });

    // Get top three codes
    const sorted = Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .map(([code]) => code);

    const topThree = sorted.slice(0, 3).join('');
    const code = sorted.join('');

    return {
      scores,
      topThree,
      code,
      completedAt: new Date().toISOString()
    };
  },

  // Process Tahatu assessment results
  processTahatu: (answers: Record<number, number>): TahatuResults => {
    const categoryScores: Record<string, number> = {};

    TAHATU_QUESTIONS.forEach(q => {
      const answer = answers[q.id] || 0;
      categoryScores[q.category] = (categoryScores[q.category] || 0) + answer;
    });

    const sortedCategories = Object.entries(categoryScores)
      .sort(([, a], [, b]) => b - a)
      .map(([cat]) => cat);

    const topInterests = sortedCategories.slice(0, 3);
    const careerPathways = sortedCategories.slice(0, 5);

    return {
      interestCategories: sortedCategories,
      topInterests,
      careerPathways,
      completedAt: new Date().toISOString()
    };
  }
};
