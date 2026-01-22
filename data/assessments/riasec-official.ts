// Official RIASEC/Holland Code Assessment Framework
// Based on Dr. John Holland's vocational personality theory
// Reference: Holland, J.L. (1997). Making Vocational Choices (3rd ed.)
//
// This assessment implements the Self-Directed Search (SDS) methodology
// with questions adapted for high school students in NZ/AU context.
//
// DISCLAIMER: This assessment is for educational guidance only.
// Professional career counseling is recommended for important decisions.

export type HollandCode = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export interface HollandType {
  code: HollandCode;
  name: string;
  teReoName: string; // Maori translation for NZ context
  description: string;
  characteristics: string[];
  workEnvironments: string[];
  typicalActivities: string[];
  relatedOccupations: string[];
  relatedDegrees: string[];
  compatibleTypes: HollandCode[];
  oppositeType: HollandCode;
}

export const HOLLAND_TYPES: Record<HollandCode, HollandType> = {
  R: {
    code: 'R',
    name: 'Realistic',
    teReoName: 'Te Ao Tūturu', // The practical world
    description: 'Practical, hands-on problem solvers who enjoy working with tools, machines, plants, or animals.',
    characteristics: [
      'Practical and mechanical',
      'Physical and athletic',
      'Straightforward and honest',
      'Prefers concrete tasks',
      'Values things you can see and touch',
      'Independent and self-reliant',
    ],
    workEnvironments: [
      'Outdoor settings',
      'Workshops and labs',
      'Construction sites',
      'Farms and natural environments',
      'Technical facilities',
    ],
    typicalActivities: [
      'Building and repairing things',
      'Working with tools and machinery',
      'Caring for animals or plants',
      'Physical labor and outdoor work',
      'Operating equipment and vehicles',
    ],
    relatedOccupations: [
      'Engineer', 'Electrician', 'Mechanic', 'Farmer', 'Pilot',
      'Carpenter', 'Chef', 'Veterinarian', 'Police Officer', 'Firefighter',
    ],
    relatedDegrees: [
      'Engineering', 'Agriculture', 'Veterinary Science', 'Construction Management',
      'Sports Science', 'Aviation', 'Forestry', 'Marine Science',
    ],
    compatibleTypes: ['I', 'C'],
    oppositeType: 'S',
  },
  I: {
    code: 'I',
    name: 'Investigative',
    teReoName: 'Te Ao Rangahau', // The world of research
    description: 'Analytical and curious thinkers who enjoy researching, solving complex problems, and working with ideas.',
    characteristics: [
      'Analytical and logical',
      'Curious and inquisitive',
      'Independent thinker',
      'Values learning and knowledge',
      'Precise and scientific',
      'Reserved and introspective',
    ],
    workEnvironments: [
      'Research laboratories',
      'Universities and colleges',
      'Medical facilities',
      'Tech companies',
      'Scientific institutions',
    ],
    typicalActivities: [
      'Conducting research and experiments',
      'Analyzing data and information',
      'Solving complex problems',
      'Reading and studying',
      'Using technology and computers',
    ],
    relatedOccupations: [
      'Scientist', 'Doctor', 'Researcher', 'Data Analyst', 'Pharmacist',
      'Psychologist', 'Mathematician', 'Software Developer', 'Economist', 'Biologist',
    ],
    relatedDegrees: [
      'Medicine', 'Science', 'Computer Science', 'Psychology', 'Mathematics',
      'Chemistry', 'Physics', 'Biology', 'Economics', 'Data Science',
    ],
    compatibleTypes: ['R', 'A'],
    oppositeType: 'E',
  },
  A: {
    code: 'A',
    name: 'Artistic',
    teReoName: 'Te Ao Auaha', // The creative world
    description: 'Creative and expressive individuals who enjoy art, music, writing, and other forms of self-expression.',
    characteristics: [
      'Creative and imaginative',
      'Expressive and original',
      'Independent and unconventional',
      'Intuitive and emotional',
      'Values beauty and aesthetics',
      'Open to new experiences',
    ],
    workEnvironments: [
      'Studios and galleries',
      'Theaters and performance spaces',
      'Design firms',
      'Media companies',
      'Museums and cultural institutions',
    ],
    typicalActivities: [
      'Creating art, music, or writing',
      'Performing and entertaining',
      'Designing and decorating',
      'Photography and filmmaking',
      'Expressing ideas creatively',
    ],
    relatedOccupations: [
      'Graphic Designer', 'Musician', 'Writer', 'Architect', 'Actor',
      'Photographer', 'Fashion Designer', 'Film Director', 'Artist', 'Animator',
    ],
    relatedDegrees: [
      'Fine Arts', 'Design', 'Music', 'Creative Writing', 'Architecture',
      'Film & Media', 'Performing Arts', 'Animation', 'Photography', 'Fashion Design',
    ],
    compatibleTypes: ['I', 'S'],
    oppositeType: 'C',
  },
  S: {
    code: 'S',
    name: 'Social',
    teReoName: 'Te Ao Tāngata', // The world of people
    description: 'Helpful and friendly individuals who enjoy working with people, teaching, counseling, and helping others.',
    characteristics: [
      'Helpful and caring',
      'Friendly and cooperative',
      'Good communicator',
      'Empathetic and understanding',
      'Values helping others',
      'Patient and supportive',
    ],
    workEnvironments: [
      'Schools and universities',
      'Hospitals and clinics',
      'Community organizations',
      'Counseling centers',
      'Social service agencies',
    ],
    typicalActivities: [
      'Teaching and mentoring',
      'Counseling and advising',
      'Caring for others',
      'Working in teams',
      'Helping solve personal problems',
    ],
    relatedOccupations: [
      'Teacher', 'Counselor', 'Nurse', 'Social Worker', 'Psychologist',
      'HR Manager', 'Community Worker', 'Coach', 'Therapist', 'Doctor',
    ],
    relatedDegrees: [
      'Education', 'Nursing', 'Psychology', 'Social Work', 'Counseling',
      'Health Sciences', 'Human Services', 'Community Development', 'Speech Therapy',
    ],
    compatibleTypes: ['A', 'E'],
    oppositeType: 'R',
  },
  E: {
    code: 'E',
    name: 'Enterprising',
    teReoName: 'Te Ao Pakihi', // The business world
    description: 'Ambitious and energetic leaders who enjoy persuading others, taking risks, and starting new ventures.',
    characteristics: [
      'Ambitious and confident',
      'Persuasive and influential',
      'Energetic and enthusiastic',
      'Competitive and goal-oriented',
      'Values achievement and status',
      'Risk-taker and decision-maker',
    ],
    workEnvironments: [
      'Corporate offices',
      'Sales and marketing firms',
      'Startups and businesses',
      'Political organizations',
      'Management positions',
    ],
    typicalActivities: [
      'Leading and managing others',
      'Selling and persuading',
      'Starting new projects',
      'Making business decisions',
      'Public speaking and presenting',
    ],
    relatedOccupations: [
      'Entrepreneur', 'Manager', 'Lawyer', 'Sales Executive', 'Politician',
      'Marketing Manager', 'Real Estate Agent', 'Business Consultant', 'CEO', 'Stockbroker',
    ],
    relatedDegrees: [
      'Business', 'Law', 'Marketing', 'Management', 'Finance',
      'Entrepreneurship', 'Commerce', 'International Business', 'Public Relations',
    ],
    compatibleTypes: ['S', 'C'],
    oppositeType: 'I',
  },
  C: {
    code: 'C',
    name: 'Conventional',
    teReoName: 'Te Ao Whakahaere', // The organized world
    description: 'Organized and detail-oriented individuals who enjoy working with data, numbers, and following procedures.',
    characteristics: [
      'Organized and efficient',
      'Detail-oriented and accurate',
      'Reliable and dependable',
      'Follows rules and procedures',
      'Values order and structure',
      'Practical and systematic',
    ],
    workEnvironments: [
      'Offices and banks',
      'Government agencies',
      'Accounting firms',
      'Insurance companies',
      'Administrative settings',
    ],
    typicalActivities: [
      'Organizing files and data',
      'Working with numbers',
      'Following procedures',
      'Using office equipment',
      'Managing records',
    ],
    relatedOccupations: [
      'Accountant', 'Administrator', 'Banker', 'Auditor', 'Bookkeeper',
      'Secretary', 'Data Entry', 'Insurance Agent', 'Financial Planner', 'Tax Consultant',
    ],
    relatedDegrees: [
      'Accounting', 'Finance', 'Business Administration', 'Information Systems',
      'Economics', 'Statistics', 'Actuarial Science', 'Banking',
    ],
    compatibleTypes: ['R', 'E'],
    oppositeType: 'A',
  },
};

// ============================================================================
// RIASEC ASSESSMENT QUESTIONS
// 42 questions (7 per type) based on Holland's Self-Directed Search methodology
// ============================================================================

export interface RIASECQuestion {
  id: string;
  text: string;
  category: HollandCode;
  section: 'activities' | 'competencies' | 'occupations';
}

export const RIASEC_QUESTIONS: RIASECQuestion[] = [
  // REALISTIC - Activities
  { id: 'R1', text: 'Build things using wood, metal, or other materials', category: 'R', section: 'activities' },
  { id: 'R2', text: 'Repair or fix machinery, electronics, or equipment', category: 'R', section: 'activities' },
  { id: 'R3', text: 'Work outdoors in nature or with animals', category: 'R', section: 'activities' },
  // REALISTIC - Competencies
  { id: 'R4', text: 'I can use tools and equipment effectively', category: 'R', section: 'competencies' },
  { id: 'R5', text: 'I am good at physical activities and sports', category: 'R', section: 'competencies' },
  // REALISTIC - Occupations
  { id: 'R6', text: 'I would enjoy being an engineer or technician', category: 'R', section: 'occupations' },
  { id: 'R7', text: 'I would enjoy being a farmer, pilot, or tradesperson', category: 'R', section: 'occupations' },

  // INVESTIGATIVE - Activities
  { id: 'I1', text: 'Conduct scientific experiments or research', category: 'I', section: 'activities' },
  { id: 'I2', text: 'Solve complex mathematical or logic problems', category: 'I', section: 'activities' },
  { id: 'I3', text: 'Analyze data to understand patterns and trends', category: 'I', section: 'activities' },
  // INVESTIGATIVE - Competencies
  { id: 'I4', text: 'I am good at understanding scientific concepts', category: 'I', section: 'competencies' },
  { id: 'I5', text: 'I enjoy thinking deeply about how things work', category: 'I', section: 'competencies' },
  // INVESTIGATIVE - Occupations
  { id: 'I6', text: 'I would enjoy being a scientist or researcher', category: 'I', section: 'occupations' },
  { id: 'I7', text: 'I would enjoy being a doctor, pharmacist, or data analyst', category: 'I', section: 'occupations' },

  // ARTISTIC - Activities
  { id: 'A1', text: 'Create art, music, or creative writing', category: 'A', section: 'activities' },
  { id: 'A2', text: 'Design graphics, websites, or visual content', category: 'A', section: 'activities' },
  { id: 'A3', text: 'Perform, act, or express myself creatively', category: 'A', section: 'activities' },
  // ARTISTIC - Competencies
  { id: 'A4', text: 'I am creative and have good artistic abilities', category: 'A', section: 'competencies' },
  { id: 'A5', text: 'I am good at expressing ideas in unique ways', category: 'A', section: 'competencies' },
  // ARTISTIC - Occupations
  { id: 'A6', text: 'I would enjoy being a designer, artist, or musician', category: 'A', section: 'occupations' },
  { id: 'A7', text: 'I would enjoy being an architect, writer, or filmmaker', category: 'A', section: 'occupations' },

  // SOCIAL - Activities
  { id: 'S1', text: 'Help others learn new skills or concepts', category: 'S', section: 'activities' },
  { id: 'S2', text: 'Volunteer for community service or charity work', category: 'S', section: 'activities' },
  { id: 'S3', text: 'Listen to others and help them with problems', category: 'S', section: 'activities' },
  // SOCIAL - Competencies
  { id: 'S4', text: 'I am good at understanding how others feel', category: 'S', section: 'competencies' },
  { id: 'S5', text: 'I work well with others in team settings', category: 'S', section: 'competencies' },
  // SOCIAL - Occupations
  { id: 'S6', text: 'I would enjoy being a teacher, counselor, or nurse', category: 'S', section: 'occupations' },
  { id: 'S7', text: 'I would enjoy being a social worker or therapist', category: 'S', section: 'occupations' },

  // ENTERPRISING - Activities
  { id: 'E1', text: 'Lead a group or team to achieve a goal', category: 'E', section: 'activities' },
  { id: 'E2', text: 'Sell products, services, or ideas to others', category: 'E', section: 'activities' },
  { id: 'E3', text: 'Start a business or new project', category: 'E', section: 'activities' },
  // ENTERPRISING - Competencies
  { id: 'E4', text: 'I am good at persuading and influencing others', category: 'E', section: 'competencies' },
  { id: 'E5', text: 'I am confident making decisions under pressure', category: 'E', section: 'competencies' },
  // ENTERPRISING - Occupations
  { id: 'E6', text: 'I would enjoy being a business owner or manager', category: 'E', section: 'occupations' },
  { id: 'E7', text: 'I would enjoy being a lawyer, politician, or sales executive', category: 'E', section: 'occupations' },

  // CONVENTIONAL - Activities
  { id: 'C1', text: 'Organize files, records, or information systems', category: 'C', section: 'activities' },
  { id: 'C2', text: 'Work with numbers, spreadsheets, or financial data', category: 'C', section: 'activities' },
  { id: 'C3', text: 'Follow established procedures and guidelines', category: 'C', section: 'activities' },
  // CONVENTIONAL - Competencies
  { id: 'C4', text: 'I am very organized and pay attention to detail', category: 'C', section: 'competencies' },
  { id: 'C5', text: 'I am good at working accurately with numbers', category: 'C', section: 'competencies' },
  // CONVENTIONAL - Occupations
  { id: 'C6', text: 'I would enjoy being an accountant or financial analyst', category: 'C', section: 'occupations' },
  { id: 'C7', text: 'I would enjoy being an administrator or banker', category: 'C', section: 'occupations' },
];

// ============================================================================
// SCORING AND INTERPRETATION
// ============================================================================

export interface RIASECScores {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface RIASECResult {
  scores: RIASECScores;
  primaryCode: HollandCode;
  secondaryCode: HollandCode;
  tertiaryCode: HollandCode;
  hollandCode: string; // e.g., "RIA"
  profile: HollandType;
  recommendations: {
    careers: string[];
    degrees: string[];
    activities: string[];
  };
  consistency: 'high' | 'medium' | 'low';
  differentiation: 'high' | 'medium' | 'low';
}

export function calculateRIASECScores(
  answers: Record<string, number> // question ID -> score (1-5 Likert scale)
): RIASECScores {
  const scores: RIASECScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  RIASEC_QUESTIONS.forEach((q) => {
    const answer = answers[q.id] || 0;
    scores[q.category] += answer;
  });

  // Normalize scores to 0-100 scale (7 questions per type, max 5 points each = 35)
  Object.keys(scores).forEach((key) => {
    scores[key as HollandCode] = Math.round((scores[key as HollandCode] / 35) * 100);
  });

  return scores;
}

export function getHollandCode(scores: RIASECScores): string {
  const sorted = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([code]) => code);

  return sorted.join('');
}

export function calculateConsistency(code: string): 'high' | 'medium' | 'low' {
  const [first, second] = code.split('') as HollandCode[];
  const firstType = HOLLAND_TYPES[first];

  if (firstType.compatibleTypes.includes(second)) {
    return 'high';
  } else if (firstType.oppositeType === second) {
    return 'low';
  }
  return 'medium';
}

export function calculateDifferentiation(scores: RIASECScores): 'high' | 'medium' | 'low' {
  const values = Object.values(scores);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min;

  if (range >= 40) return 'high';
  if (range >= 20) return 'medium';
  return 'low';
}

export function interpretRIASECResults(
  answers: Record<string, number>
): RIASECResult {
  const scores = calculateRIASECScores(answers);
  const hollandCode = getHollandCode(scores);
  const [primary, secondary, tertiary] = hollandCode.split('') as HollandCode[];

  const primaryType = HOLLAND_TYPES[primary];
  const secondaryType = HOLLAND_TYPES[secondary];

  return {
    scores,
    primaryCode: primary,
    secondaryCode: secondary,
    tertiaryCode: tertiary,
    hollandCode,
    profile: primaryType,
    recommendations: {
      careers: [
        ...primaryType.relatedOccupations.slice(0, 5),
        ...secondaryType.relatedOccupations.slice(0, 3),
      ],
      degrees: [
        ...primaryType.relatedDegrees.slice(0, 4),
        ...secondaryType.relatedDegrees.slice(0, 2),
      ],
      activities: primaryType.typicalActivities,
    },
    consistency: calculateConsistency(hollandCode),
    differentiation: calculateDifferentiation(scores),
  };
}

// ============================================================================
// CAREER-DEGREE MAPPING BY HOLLAND CODE
// ============================================================================

export const HOLLAND_CODE_CAREER_MAPPING: Record<string, { careers: string[]; degrees: string[] }> = {
  RIA: { careers: ['Engineer', 'Architect', 'Industrial Designer'], degrees: ['Engineering', 'Architecture'] },
  RIS: { careers: ['Doctor', 'Physiotherapist', 'Veterinarian'], degrees: ['Medicine', 'Health Sciences', 'Veterinary Science'] },
  RIE: { careers: ['Project Manager', 'Construction Manager'], degrees: ['Engineering', 'Project Management'] },
  RIC: { careers: ['Quality Engineer', 'Lab Technician'], degrees: ['Science', 'Engineering'] },
  IAS: { careers: ['Psychologist', 'Research Scientist'], degrees: ['Psychology', 'Science'] },
  IAE: { careers: ['Data Scientist', 'Business Analyst'], degrees: ['Data Science', 'Business Analytics'] },
  ISA: { careers: ['Medical Researcher', 'Clinical Psychologist'], degrees: ['Psychology', 'Medicine'] },
  ISE: { careers: ['Healthcare Administrator', 'Clinical Director'], degrees: ['Health Administration', 'Medicine'] },
  ASE: { careers: ['Marketing Creative', 'Brand Manager'], degrees: ['Marketing', 'Design'] },
  ASI: { careers: ['UX Designer', 'Art Therapist'], degrees: ['Design', 'Psychology'] },
  AES: { careers: ['Entertainment Producer', 'Creative Director'], degrees: ['Media', 'Business'] },
  AEI: { careers: ['Tech Entrepreneur', 'Innovation Manager'], degrees: ['Business', 'Computer Science'] },
  SEA: { careers: ['Teacher', 'School Counselor'], degrees: ['Education', 'Psychology'] },
  SEI: { careers: ['Educational Researcher', 'Curriculum Developer'], degrees: ['Education', 'Research'] },
  SER: { careers: ['Occupational Therapist', 'Sports Coach'], degrees: ['Health Sciences', 'Sports Science'] },
  SEC: { careers: ['HR Manager', 'Training Specialist'], degrees: ['Business', 'Psychology'] },
  EAS: { careers: ['Sales Manager', 'PR Director'], degrees: ['Business', 'Communications'] },
  EAI: { careers: ['Startup Founder', 'Product Manager'], degrees: ['Business', 'Computer Science'] },
  ESA: { careers: ['Event Manager', 'Tourism Director'], degrees: ['Event Management', 'Hospitality'] },
  ESC: { careers: ['Office Manager', 'Executive Assistant'], degrees: ['Business Administration'] },
  CES: { careers: ['Accountant', 'Financial Advisor'], degrees: ['Accounting', 'Finance'] },
  CEA: { careers: ['Marketing Analyst', 'Business Consultant'], degrees: ['Business', 'Marketing'] },
  CSE: { careers: ['Bank Manager', 'Insurance Underwriter'], degrees: ['Finance', 'Business'] },
  CSA: { careers: ['Administrative Manager', 'Operations Coordinator'], degrees: ['Business Administration'] },
  CRI: { careers: ['Database Administrator', 'Systems Analyst'], degrees: ['Information Technology', 'Computer Science'] },
  CIR: { careers: ['Actuary', 'Statistician'], degrees: ['Actuarial Science', 'Statistics'] },
};

export default {
  HOLLAND_TYPES,
  RIASEC_QUESTIONS,
  calculateRIASECScores,
  getHollandCode,
  interpretRIASECResults,
  HOLLAND_CODE_CAREER_MAPPING,
};
