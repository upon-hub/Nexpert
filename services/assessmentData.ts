// Comprehensive Assessment Data Service
// Contains complete RIASEC, Tahatū, and Quick Self Test data structures

import { QuickSelfTestQuestion } from '../types';

// ============================================================================
// RIASEC ASSESSMENT DATA (Holland Code)
// ============================================================================

export interface RIASECQuestion {
  id: number;
  text: string;
  category: 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
  subcategory: string;
}

export const RIASEC_DESCRIPTIONS = {
  R: {
    name: 'Realistic',
    description: 'Practical, hands-on, mechanical',
    traits: ['Practical', 'Athletic', 'Straightforward', 'Mechanical'],
    careers: ['Engineer', 'Mechanic', 'Athlete', 'Farmer', 'Carpenter', 'Electrician'],
    majors: ['Engineering', 'Agriculture', 'Trades', 'Sports Science', 'Architecture']
  },
  I: {
    name: 'Investigative',
    description: 'Analytical, intellectual, scientific',
    traits: ['Analytical', 'Intellectual', 'Scientific', 'Curious'],
    careers: ['Scientist', 'Doctor', 'Researcher', 'Mathematician', 'Data Analyst'],
    majors: ['Medicine', 'Science', 'Mathematics', 'Computer Science', 'Research']
  },
  A: {
    name: 'Artistic',
    description: 'Creative, expressive, original',
    traits: ['Creative', 'Expressive', 'Original', 'Independent'],
    careers: ['Artist', 'Musician', 'Writer', 'Designer', 'Actor'],
    majors: ['Fine Arts', 'Design', 'Music', 'Creative Writing', 'Media']
  },
  S: {
    name: 'Social',
    description: 'Helping, teaching, counseling',
    traits: ['Helpful', 'Friendly', 'Trustworthy', 'Cooperative'],
    careers: ['Teacher', 'Counselor', 'Nurse', 'Social Worker', 'Therapist'],
    majors: ['Education', 'Psychology', 'Nursing', 'Social Work', 'Health Sciences']
  },
  E: {
    name: 'Enterprising',
    description: 'Leadership, persuasive, ambitious',
    traits: ['Ambitious', 'Energetic', 'Sociable', 'Persuasive'],
    careers: ['Entrepreneur', 'Manager', 'Sales Executive', 'Lawyer', 'Politician'],
    majors: ['Business', 'Law', 'Marketing', 'Management', 'Finance']
  },
  C: {
    name: 'Conventional',
    description: 'Organized, detail-oriented, systematic',
    traits: ['Organized', 'Detail-oriented', 'Efficient', 'Systematic'],
    careers: ['Accountant', 'Administrator', 'Banker', 'Auditor', 'Data Entry'],
    majors: ['Accounting', 'Finance', 'Administration', 'Information Systems']
  }
};

export const COMPREHENSIVE_RIASEC_QUESTIONS: RIASECQuestion[] = [
  // Realistic (R)
  { id: 1, text: "I enjoy working with tools, machines, or equipment", category: 'R', subcategory: 'Tools' },
  { id: 2, text: "I like building or fixing things with my hands", category: 'R', subcategory: 'Construction' },
  { id: 3, text: "I prefer outdoor work over office work", category: 'R', subcategory: 'Outdoor' },
  { id: 4, text: "I enjoy operating machinery or vehicles", category: 'R', subcategory: 'Operation' },
  { id: 5, text: "I like working with plants or animals", category: 'R', subcategory: 'Nature' },
  { id: 6, text: "I enjoy physical activities and sports", category: 'R', subcategory: 'Physical' },

  // Investigative (I)
  { id: 7, text: "I enjoy solving complex problems", category: 'I', subcategory: 'Problem Solving' },
  { id: 8, text: "I like to research and investigate topics in depth", category: 'I', subcategory: 'Research' },
  { id: 9, text: "I enjoy understanding how things work", category: 'I', subcategory: 'Analysis' },
  { id: 10, text: "I like working with numbers and data", category: 'I', subcategory: 'Data' },
  { id: 11, text: "I prefer working independently on intellectual tasks", category: 'I', subcategory: 'Independence' },
  { id: 12, text: "I enjoy scientific experiments and discoveries", category: 'I', subcategory: 'Science' },

  // Artistic (A)
  { id: 13, text: "I enjoy creative writing, music, or art", category: 'A', subcategory: 'Creation' },
  { id: 14, text: "I like expressing myself through creative projects", category: 'A', subcategory: 'Expression' },
  { id: 15, text: "I enjoy designing things or spaces", category: 'A', subcategory: 'Design' },
  { id: 16, text: "I prefer working in unstructured environments", category: 'A', subcategory: 'Freedom' },
  { id: 17, text: "I appreciate beauty and aesthetics", category: 'A', subcategory: 'Aesthetics' },
  { id: 18, text: "I enjoy performing or entertaining others", category: 'A', subcategory: 'Performance' },

  // Social (S)
  { id: 19, text: "I enjoy helping others solve their problems", category: 'S', subcategory: 'Helping' },
  { id: 20, text: "I like teaching or training others", category: 'S', subcategory: 'Teaching' },
  { id: 21, text: "I prefer working in teams rather than alone", category: 'S', subcategory: 'Teamwork' },
  { id: 22, text: "I enjoy counseling or advising others", category: 'S', subcategory: 'Counseling' },
  { id: 23, text: "I like volunteering for community service", category: 'S', subcategory: 'Service' },
  { id: 24, text: "I enjoy caring for others' well-being", category: 'S', subcategory: 'Care' },

  // Enterprising (E)
  { id: 25, text: "I enjoy leading and influencing others", category: 'E', subcategory: 'Leadership' },
  { id: 26, text: "I like selling products or ideas", category: 'E', subcategory: 'Sales' },
  { id: 27, text: "I enjoy starting new projects or businesses", category: 'E', subcategory: 'Entrepreneurship' },
  { id: 28, text: "I like taking risks and making decisions", category: 'E', subcategory: 'Risk Taking' },
  { id: 29, text: "I enjoy persuading and negotiating with others", category: 'E', subcategory: 'Persuasion' },
  { id: 30, text: "I prefer competitive environments", category: 'E', subcategory: 'Competition' },

  // Conventional (C)
  { id: 31, text: "I enjoy organizing information and data", category: 'C', subcategory: 'Organization' },
  { id: 32, text: "I like following established procedures", category: 'C', subcategory: 'Procedures' },
  { id: 33, text: "I prefer clear instructions and expectations", category: 'C', subcategory: 'Structure' },
  { id: 34, text: "I enjoy working with numbers and records", category: 'C', subcategory: 'Numbers' },
  { id: 35, text: "I like accuracy and attention to detail", category: 'C', subcategory: 'Detail' },
  { id: 36, text: "I prefer stable and predictable work environments", category: 'C', subcategory: 'Stability' }
];

// ============================================================================
// TAHATŪ ASSESSMENT DATA (NZ Career Pathways)
// ============================================================================

export interface TahatuCategory {
  id: string;
  name: string;
  teReoName: string;
  description: string;
  relatedCareers: string[];
  relatedDegrees: string[];
  riasecMapping: string[];
}

export const TAHATU_CATEGORIES: TahatuCategory[] = [
  {
    id: 'tech',
    name: 'Technology & Computing',
    teReoName: 'Hangarau',
    description: 'Creating and working with technology systems',
    relatedCareers: ['Software Developer', 'IT Specialist', 'Data Scientist', 'Cybersecurity Analyst', 'AI Engineer'],
    relatedDegrees: ['Computer Science', 'Software Engineering', 'Information Technology', 'Data Science'],
    riasecMapping: ['I', 'R', 'C']
  },
  {
    id: 'health',
    name: 'Health & Medicine',
    teReoName: 'Hauora',
    description: 'Helping people with their physical and mental health',
    relatedCareers: ['Doctor', 'Nurse', 'Physiotherapist', 'Psychologist', 'Pharmacist'],
    relatedDegrees: ['Medicine', 'Nursing', 'Health Sciences', 'Pharmacy', 'Psychology'],
    riasecMapping: ['I', 'S', 'R']
  },
  {
    id: 'business',
    name: 'Business & Commerce',
    teReoName: 'Pakihi',
    description: 'Leading organizations and managing resources',
    relatedCareers: ['Manager', 'Accountant', 'Entrepreneur', 'Marketing Manager', 'Financial Analyst'],
    relatedDegrees: ['Business', 'Commerce', 'Accounting', 'Finance', 'Marketing'],
    riasecMapping: ['E', 'C', 'S']
  },
  {
    id: 'arts',
    name: 'Arts & Design',
    teReoName: 'Toi',
    description: 'Creating visual, performing, or design works',
    relatedCareers: ['Graphic Designer', 'Architect', 'Artist', 'Musician', 'Fashion Designer'],
    relatedDegrees: ['Fine Arts', 'Design', 'Architecture', 'Music', 'Creative Industries'],
    riasecMapping: ['A', 'E', 'S']
  },
  {
    id: 'education',
    name: 'Education & Teaching',
    teReoName: 'Mātauranga',
    description: 'Teaching, mentoring, and developing others',
    relatedCareers: ['Teacher', 'Lecturer', 'Education Administrator', 'Tutor', 'Training Specialist'],
    relatedDegrees: ['Education', 'Teaching', 'Early Childhood Education'],
    riasecMapping: ['S', 'A', 'E']
  },
  {
    id: 'engineering',
    name: 'Engineering & Construction',
    teReoName: 'Pūkaha',
    description: 'Designing and building structures and systems',
    relatedCareers: ['Civil Engineer', 'Mechanical Engineer', 'Electrical Engineer', 'Architect', 'Project Manager'],
    relatedDegrees: ['Engineering', 'Architecture', 'Construction Management'],
    riasecMapping: ['R', 'I', 'C']
  },
  {
    id: 'science',
    name: 'Science & Research',
    teReoName: 'Pūtaiao',
    description: 'Discovering and understanding the natural world',
    relatedCareers: ['Scientist', 'Researcher', 'Lab Technician', 'Environmental Scientist', 'Biologist'],
    relatedDegrees: ['Science', 'Biology', 'Chemistry', 'Physics', 'Environmental Science'],
    riasecMapping: ['I', 'R', 'A']
  },
  {
    id: 'social',
    name: 'Social Services',
    teReoName: 'Ratonga Hapori',
    description: 'Supporting communities and individuals in need',
    relatedCareers: ['Social Worker', 'Counselor', 'Community Worker', 'Youth Worker', 'Support Worker'],
    relatedDegrees: ['Social Work', 'Psychology', 'Community Development', 'Counseling'],
    riasecMapping: ['S', 'A', 'E']
  },
  {
    id: 'law',
    name: 'Law & Justice',
    teReoName: 'Ture',
    description: 'Upholding law, justice, and rights',
    relatedCareers: ['Lawyer', 'Judge', 'Police Officer', 'Legal Advisor', 'Policy Analyst'],
    relatedDegrees: ['Law', 'Criminal Justice', 'Politics', 'Policy Studies'],
    riasecMapping: ['E', 'I', 'S']
  },
  {
    id: 'media',
    name: 'Media & Communications',
    teReoName: 'Pāpāho',
    description: 'Creating and sharing information and stories',
    relatedCareers: ['Journalist', 'PR Specialist', 'Content Creator', 'Broadcaster', 'Communications Manager'],
    relatedDegrees: ['Communications', 'Journalism', 'Media Studies', 'Public Relations'],
    riasecMapping: ['A', 'E', 'S']
  },
  {
    id: 'environment',
    name: 'Environment & Sustainability',
    teReoName: 'Taiao',
    description: 'Protecting and sustaining our natural environment',
    relatedCareers: ['Environmental Scientist', 'Conservation Officer', 'Sustainability Manager', 'Marine Biologist'],
    relatedDegrees: ['Environmental Science', 'Conservation', 'Sustainability', 'Marine Science'],
    riasecMapping: ['I', 'R', 'S']
  },
  {
    id: 'tourism',
    name: 'Tourism & Hospitality',
    teReoName: 'Tāpoi',
    description: 'Creating experiences and serving visitors',
    relatedCareers: ['Hotel Manager', 'Tour Guide', 'Event Planner', 'Chef', 'Travel Agent'],
    relatedDegrees: ['Tourism Management', 'Hospitality', 'Event Management'],
    riasecMapping: ['E', 'S', 'A']
  }
];

export interface TahatuQuestion {
  id: number;
  text: string;
  categoryId: string;
}

export const COMPREHENSIVE_TAHATU_QUESTIONS: TahatuQuestion[] = [
  // Technology & Computing
  { id: 1, text: "I enjoy programming and coding", categoryId: 'tech' },
  { id: 2, text: "I like solving technical problems", categoryId: 'tech' },
  { id: 3, text: "I'm interested in how computers and networks work", categoryId: 'tech' },

  // Health & Medicine
  { id: 4, text: "I want to help people improve their health", categoryId: 'health' },
  { id: 5, text: "I'm interested in how the human body works", categoryId: 'health' },
  { id: 6, text: "I would enjoy working in a hospital or clinic", categoryId: 'health' },

  // Business & Commerce
  { id: 7, text: "I'm interested in starting or running a business", categoryId: 'business' },
  { id: 8, text: "I enjoy understanding how money and markets work", categoryId: 'business' },
  { id: 9, text: "I would like to lead teams and make decisions", categoryId: 'business' },

  // Arts & Design
  { id: 10, text: "I enjoy creating visual art or designs", categoryId: 'arts' },
  { id: 11, text: "I appreciate music, theater, or performance", categoryId: 'arts' },
  { id: 12, text: "I like expressing myself creatively", categoryId: 'arts' },

  // Education & Teaching
  { id: 13, text: "I enjoy helping others learn new things", categoryId: 'education' },
  { id: 14, text: "I would like to work with children or young people", categoryId: 'education' },
  { id: 15, text: "I find it rewarding to explain complex topics", categoryId: 'education' },

  // Engineering & Construction
  { id: 16, text: "I enjoy understanding how things are built", categoryId: 'engineering' },
  { id: 17, text: "I like solving practical design problems", categoryId: 'engineering' },
  { id: 18, text: "I'm interested in creating new inventions", categoryId: 'engineering' },

  // Science & Research
  { id: 19, text: "I enjoy conducting experiments", categoryId: 'science' },
  { id: 20, text: "I'm curious about how nature works", categoryId: 'science' },
  { id: 21, text: "I would like to discover new knowledge", categoryId: 'science' },

  // Social Services
  { id: 22, text: "I want to make a difference in people's lives", categoryId: 'social' },
  { id: 23, text: "I'm interested in supporting disadvantaged groups", categoryId: 'social' },
  { id: 24, text: "I enjoy listening to and helping people", categoryId: 'social' },

  // Law & Justice
  { id: 25, text: "I'm interested in laws and legal systems", categoryId: 'law' },
  { id: 26, text: "I would like to advocate for people's rights", categoryId: 'law' },
  { id: 27, text: "I enjoy debating and presenting arguments", categoryId: 'law' },

  // Media & Communications
  { id: 28, text: "I enjoy writing and storytelling", categoryId: 'media' },
  { id: 29, text: "I'm interested in journalism and news", categoryId: 'media' },
  { id: 30, text: "I like creating content for social media", categoryId: 'media' },

  // Environment & Sustainability
  { id: 31, text: "I care deeply about environmental issues", categoryId: 'environment' },
  { id: 32, text: "I'm interested in conservation and wildlife", categoryId: 'environment' },
  { id: 33, text: "I would like to work on sustainability solutions", categoryId: 'environment' },

  // Tourism & Hospitality
  { id: 34, text: "I enjoy meeting people from different cultures", categoryId: 'tourism' },
  { id: 35, text: "I'm interested in travel and tourism", categoryId: 'tourism' },
  { id: 36, text: "I like planning events and experiences", categoryId: 'tourism' }
];

// ============================================================================
// QUICK SELF TEST DATA
// ============================================================================

export const QUICK_SELF_TEST_QUESTIONS: QuickSelfTestQuestion[] = [
  // Interests
  {
    id: 'q1',
    category: 'interests',
    question: 'Which activity sounds most appealing to you?',
    options: [
      { value: 'build', label: 'Building or creating something physical', score: 1 },
      { value: 'analyze', label: 'Analyzing data and solving puzzles', score: 2 },
      { value: 'create', label: 'Creating art, music, or writing', score: 3 },
      { value: 'help', label: 'Helping others with their problems', score: 4 }
    ]
  },
  {
    id: 'q2',
    category: 'interests',
    question: 'What type of projects do you enjoy most?',
    options: [
      { value: 'tech', label: 'Technology and coding projects', score: 1 },
      { value: 'business', label: 'Business and entrepreneurship', score: 2 },
      { value: 'science', label: 'Scientific research and experiments', score: 3 },
      { value: 'social', label: 'Community and social initiatives', score: 4 }
    ]
  },

  // Skills
  {
    id: 'q3',
    category: 'skills',
    question: 'What is your strongest skill?',
    options: [
      { value: 'math', label: 'Mathematics and logical thinking', score: 1 },
      { value: 'communication', label: 'Communication and writing', score: 2 },
      { value: 'creativity', label: 'Creative and artistic expression', score: 3 },
      { value: 'leadership', label: 'Leadership and organization', score: 4 }
    ]
  },
  {
    id: 'q4',
    category: 'skills',
    question: 'How would others describe your working style?',
    options: [
      { value: 'detailed', label: 'Detail-oriented and precise', score: 1 },
      { value: 'innovative', label: 'Innovative and creative', score: 2 },
      { value: 'collaborative', label: 'Collaborative and team-focused', score: 3 },
      { value: 'independent', label: 'Independent and self-driven', score: 4 }
    ]
  },

  // Values
  {
    id: 'q5',
    category: 'values',
    question: 'What matters most to you in a career?',
    options: [
      { value: 'money', label: 'Financial security and high income', score: 1 },
      { value: 'impact', label: 'Making a positive impact on society', score: 2 },
      { value: 'creativity', label: 'Creative freedom and expression', score: 3 },
      { value: 'growth', label: 'Personal growth and learning', score: 4 }
    ]
  },
  {
    id: 'q6',
    category: 'values',
    question: 'What kind of work environment do you prefer?',
    options: [
      { value: 'structured', label: 'Structured with clear procedures', score: 1 },
      { value: 'dynamic', label: 'Dynamic and fast-paced', score: 2 },
      { value: 'flexible', label: 'Flexible and autonomous', score: 3 },
      { value: 'collaborative', label: 'Collaborative and team-oriented', score: 4 }
    ]
  },

  // Personality
  {
    id: 'q7',
    category: 'personality',
    question: 'How do you prefer to spend your free time?',
    options: [
      { value: 'outdoor', label: 'Outdoor activities and sports', score: 1 },
      { value: 'reading', label: 'Reading and learning new things', score: 2 },
      { value: 'social', label: 'Socializing with friends', score: 3 },
      { value: 'creative', label: 'Creative hobbies and projects', score: 4 }
    ]
  },
  {
    id: 'q8',
    category: 'personality',
    question: 'When facing a challenge, you typically:',
    options: [
      { value: 'analyze', label: 'Analyze it carefully before acting', score: 1 },
      { value: 'collaborate', label: 'Discuss it with others for input', score: 2 },
      { value: 'intuition', label: 'Trust your intuition and dive in', score: 3 },
      { value: 'research', label: 'Research all possible solutions', score: 4 }
    ]
  }
];

// ============================================================================
// CAREER PATHWAY MAPPINGS
// ============================================================================

export const CAREER_PATHWAY_MAPPINGS = {
  // RIASEC Code -> Suggested Careers and Degrees
  'RIA': { careers: ['Engineer', 'Architect', 'Industrial Designer'], degrees: ['Engineering', 'Architecture'] },
  'RIS': { careers: ['Doctor', 'Physiotherapist', 'Athletic Trainer'], degrees: ['Medicine', 'Health Sciences'] },
  'RIE': { careers: ['Project Manager', 'Construction Manager'], degrees: ['Engineering', 'Project Management'] },
  'RIC': { careers: ['Quality Assurance', 'Lab Technician'], degrees: ['Science', 'Engineering'] },
  'IAS': { careers: ['Psychologist', 'Research Scientist'], degrees: ['Psychology', 'Science'] },
  'IAE': { careers: ['Data Scientist', 'Business Analyst'], degrees: ['Data Science', 'Business Analytics'] },
  'ISA': { careers: ['Medical Researcher', 'Counseling Psychologist'], degrees: ['Psychology', 'Medicine'] },
  'ISE': { careers: ['Healthcare Administrator', 'Clinical Director'], degrees: ['Health Administration', 'Medicine'] },
  'ASE': { careers: ['Marketing Creative', 'Brand Manager'], degrees: ['Marketing', 'Design'] },
  'ASI': { careers: ['UX Designer', 'Art Therapist'], degrees: ['Design', 'Psychology'] },
  'AES': { careers: ['Entertainment Producer', 'Creative Director'], degrees: ['Media', 'Business'] },
  'AEI': { careers: ['Tech Entrepreneur', 'Innovation Manager'], degrees: ['Business', 'Computer Science'] },
  'SEA': { careers: ['Teacher', 'School Counselor'], degrees: ['Education', 'Psychology'] },
  'SEI': { careers: ['Educational Researcher', 'Curriculum Developer'], degrees: ['Education', 'Research'] },
  'SER': { careers: ['Occupational Therapist', 'Sports Coach'], degrees: ['Health Sciences', 'Sports Science'] },
  'SEC': { careers: ['HR Manager', 'Training Specialist'], degrees: ['Business', 'Psychology'] },
  'EAS': { careers: ['Sales Manager', 'PR Director'], degrees: ['Business', 'Communications'] },
  'EAI': { careers: ['Startup Founder', 'Product Manager'], degrees: ['Business', 'Computer Science'] },
  'ESA': { careers: ['Event Manager', 'Tourism Director'], degrees: ['Event Management', 'Hospitality'] },
  'ESC': { careers: ['Executive Assistant', 'Office Manager'], degrees: ['Business Administration'] },
  'CES': { careers: ['Accountant', 'Financial Advisor'], degrees: ['Accounting', 'Finance'] },
  'CEA': { careers: ['Marketing Analyst', 'Business Consultant'], degrees: ['Business', 'Marketing'] },
  'CSE': { careers: ['Bank Manager', 'Insurance Underwriter'], degrees: ['Finance', 'Business'] },
  'CSA': { careers: ['Administrative Manager', 'Operations Coordinator'], degrees: ['Business Administration'] }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export const getRIASECDescription = (code: string) => {
  const descriptions = code.split('').map(c => RIASEC_DESCRIPTIONS[c as keyof typeof RIASEC_DESCRIPTIONS]);
  return descriptions;
};

export const getTahatuCategoryById = (id: string): TahatuCategory | undefined => {
  return TAHATU_CATEGORIES.find(c => c.id === id);
};

export const getCareerPathwaysByRIASEC = (topThree: string) => {
  return CAREER_PATHWAY_MAPPINGS[topThree as keyof typeof CAREER_PATHWAY_MAPPINGS] || {
    careers: ['Various career paths available'],
    degrees: ['Multiple degree options']
  };
};

export const mapTahatuToUniversityDegrees = (categoryIds: string[]): string[] => {
  const degrees: string[] = [];
  categoryIds.forEach(id => {
    const category = getTahatuCategoryById(id);
    if (category) {
      degrees.push(...category.relatedDegrees);
    }
  });
  return [...new Set(degrees)]; // Remove duplicates
};
