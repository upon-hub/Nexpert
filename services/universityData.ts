import { CurriculumRequirement } from '../types';

export interface Major {
  name: string;
  description: string;
  careerPath: string[];
  prerequisites: CurriculumRequirement;
  subjectRecommendations: {
    essential: string[]; // Must-have subjects
    recommended: string[]; // Highly recommended
    beneficial: string[]; // Helpful but not required
  };
  opportunityCosts?: {
    ifNotTaken: string[]; // What doors close
    alternatives: string[]; // Alternative paths
  };
}

export interface Degree {
  name: string;
  type: 'Undergraduate' | 'Postgraduate';
  duration: string;
  majors: Major[];
  generalRequirements: CurriculumRequirement;
  notes?: string; // Curriculum-specific notes
}

export interface University {
  id: string;
  name: string;
  country: 'NZ' | 'AU';
  location: string;
  qsRank: string;
  color: string;
  logoInitials: string;
  degrees: Degree[];
  strengths: string[];
  scholarships?: {
    name: string;
    value: string;
    eligibility: string;
  }[];
  openDay?: {
    url: string;
    note?: string;
  };
  lastVerified?: string;
  sourceUrl?: string;
}

// Helper function to create CurriculumRequirement
const createRequirement = (
  nceaRank: string,
  nceaSpecific: string[],
  nceaSubjects: string[],
  ibPoints: string,
  ibHL: string[],
  ibSL: string[],
  cambridgeUCAS: string,
  cambridgeALevels: string[],
  effortNCEA: 'Low' | 'Medium' | 'High' | 'Very High' = 'Medium',
  effortIB: 'Low' | 'Medium' | 'High' | 'Very High' = 'High',
  effortCambridge: 'Low' | 'Medium' | 'High' | 'Very High' = 'High'
): CurriculumRequirement => ({
  ncea: {
    rankScore: nceaRank,
    specificRequirements: nceaSpecific,
    approvedSubjects: nceaSubjects,
    literacyNumeracy: true
  },
  ib: {
    points: ibPoints,
    hlRequirements: ibHL,
    slRequirements: ibSL,
    tokEE: 'No E grade',
    cas: true
  },
  cambridge: {
    ucasPoints: cambridgeUCAS,
    aLevels: cambridgeALevels,
    asLevels: [],
    specificGrades: {}
  },
  effortLevel: {
    ncea: effortNCEA,
    ib: effortIB,
    cambridge: effortCambridge
  }
});

const UNIVERSITY_LAST_VERIFIED = '2026-03-01';
const UNIVERSITY_SOURCE_URL_BY_ID: Record<string, string> = {
  uoa: 'https://www.auckland.ac.nz',
  otago: 'https://www.otago.ac.nz',
  vuw: 'https://www.wgtn.ac.nz',
  canterbury: 'https://www.canterbury.ac.nz',
  massey: 'https://www.massey.ac.nz',
  waikato: 'https://www.waikato.ac.nz',
  aut: 'https://www.aut.ac.nz',
  lincoln: 'https://www.lincoln.ac.nz',
  melbourne: 'https://www.unimelb.edu.au',
  anu: 'https://www.anu.edu.au',
  sydney: 'https://www.sydney.edu.au',
  uq: 'https://www.uq.edu.au',
  unsw: 'https://www.unsw.edu.au',
  monash: 'https://www.monash.edu',
  uwa: 'https://www.uwa.edu.au',
  adelaide: 'https://www.adelaide.edu.au',
};
const UNIVERSITY_OPEN_DAY_BY_ID: Record<string, string> = {
  uoa: 'https://www.auckland.ac.nz/en/study/open-day.html',
  otago: 'https://www.otago.ac.nz/open-days',
  vuw: 'https://www.wgtn.ac.nz/explore/open-day',
  canterbury: 'https://www.canterbury.ac.nz/study/getting-started/events/open-day',
  massey: 'https://www.massey.ac.nz/study/visit-massey/open-days/',
  waikato: 'https://www.waikato.ac.nz/study/visit/open-day/',
  aut: 'https://www.aut.ac.nz/events/open-day',
  lincoln: 'https://www.lincoln.ac.nz/events/open-days/',
  melbourne: 'https://study.unimelb.edu.au/connect-with-us/events/open-day',
  anu: 'https://www.anu.edu.au/study/events/open-day',
  sydney: 'https://www.sydney.edu.au/study/events/open-day.html',
  uq: 'https://study.uq.edu.au/events/open-day',
  unsw: 'https://www.unsw.edu.au/study/events/open-day',
  monash: 'https://www.monash.edu/open-day',
  uwa: 'https://www.uwa.edu.au/study/open-day',
  adelaide: 'https://www.adelaide.edu.au/openday/',
};

export const UNIVERSITY_DB: University[] = [
  // ========== NEW ZEALAND TOP 8 UNIVERSITIES ==========
  
  // 1. University of Auckland
  {
    id: 'uoa',
    name: 'University of Auckland',
    country: 'NZ',
    location: 'Auckland',
    qsRank: '#65',
    color: 'blue',
    logoInitials: 'UoA',
    strengths: ['Engineering', 'Medicine', 'Law', 'Business', 'Arts'],
    degrees: [
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          '260 Rank Score',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics', 'Chemistry'],
          '33 Points',
          ['Mathematics HL', 'Physics HL'],
          ['Chemistry SL'],
          '120 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Software Engineering',
            description: 'Development of complex software systems, algorithms, and applications.',
            careerPath: ['Software Architect', 'Lead Developer', 'Tech Entrepreneur', 'Systems Analyst'],
            prerequisites: createRequirement(
              '260 Rank Score',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '33 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '120 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Computer Science', 'Digital Technologies'],
              beneficial: ['Statistics', 'Design']
            },
            opportunityCosts: {
              ifNotTaken: ['Computer Science', 'Information Systems'],
              alternatives: ['Computer Science', 'Information Technology']
            }
          },
          {
            name: 'Biomedical Engineering',
            description: 'Bridge between engineering and medicine, designing medical devices and systems.',
            careerPath: ['Medical Device Designer', 'Biomedical Researcher', 'Clinical Engineer'],
            prerequisites: createRequirement(
              '260 Rank Score',
              ['14 credits Calculus', '14 credits Physics', '14 credits Biology'],
              ['Mathematics', 'Physics', 'Biology'],
              '33 Points',
              ['Mathematics HL', 'Physics HL', 'Biology HL'],
              [],
              '120 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level', 'Biology A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics', 'Biology'],
              recommended: ['Chemistry'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Civil Engineering',
            description: 'Design and construction of infrastructure projects.',
            careerPath: ['Civil Engineer', 'Structural Engineer', 'Project Manager'],
            prerequisites: createRequirement(
              '260 Rank Score',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '33 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '120 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Design', 'Chemistry'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Mechanical Engineering',
            description: 'Design and manufacturing of mechanical systems.',
            careerPath: ['Mechanical Engineer', 'Design Engineer', 'Manufacturing Engineer'],
            prerequisites: createRequirement(
              '260 Rank Score',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '33 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '120 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Design', 'Chemistry'],
              beneficial: ['Technology']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Medicine and Bachelor of Surgery (MBChB)',
        type: 'Undergraduate',
        duration: '6 Years',
        generalRequirements: createRequirement(
          '280 Rank Score',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
          ['Biology', 'Chemistry', 'Physics'],
          '36 Points',
          ['Biology HL', 'Chemistry HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        notes: 'Highly competitive entry. Requires UCAT and interview.',
        majors: [
          {
            name: 'General Medicine',
            description: 'Comprehensive medical training leading to medical practice.',
            careerPath: ['General Practitioner', 'Specialist Doctor', 'Surgeon', 'Medical Researcher'],
            prerequisites: createRequirement(
              '280 Rank Score',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
              ['Biology', 'Chemistry', 'Physics'],
              '36 Points',
              ['Biology HL', 'Chemistry HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Physics'],
              recommended: ['Mathematics', 'Statistics'],
              beneficial: ['English']
            },
            opportunityCosts: {
              ifNotTaken: ['All medical and health science degrees'],
              alternatives: ['Biomedical Science', 'Health Sciences']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Laws (LLB)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          '260 Rank Score',
          [],
          ['English', 'History', 'Classical Studies'],
          '33 Points',
          [],
          ['English SL', 'History SL'],
          '120 UCAS points',
          [],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'Law',
            description: 'Comprehensive legal education covering all areas of law.',
            careerPath: ['Lawyer', 'Barrister', 'Solicitor', 'Legal Advisor', 'Judge'],
            prerequisites: createRequirement(
              '260 Rank Score',
              [],
              ['English'],
              '33 Points',
              [],
              ['English SL'],
              '120 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: ['English'],
              recommended: ['History', 'Classical Studies', 'Economics'],
              beneficial: ['Media Studies', 'Philosophy']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Commerce',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          [],
          ['Mathematics'],
          '31 Points',
          [],
          ['Mathematics SL'],
          '112 UCAS points',
          ['Mathematics A-Level'],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'Accounting',
            description: 'Financial accounting, auditing, and business finance.',
            careerPath: ['Chartered Accountant', 'Financial Analyst', 'Auditor', 'CFO'],
            prerequisites: createRequirement(
              '250 Rank Score',
              [],
              ['Mathematics'],
              '31 Points',
              [],
              ['Mathematics SL'],
              '112 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Economics', 'Accounting'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Finance',
            description: 'Investment analysis, corporate finance, and financial markets.',
            careerPath: ['Investment Banker', 'Financial Advisor', 'Portfolio Manager', 'Risk Analyst'],
            prerequisites: createRequirement(
              '250 Rank Score',
              [],
              ['Mathematics'],
              '31 Points',
              [],
              ['Mathematics SL'],
              '112 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Economics', 'Statistics'],
              beneficial: ['Accounting']
            }
          },
          {
            name: 'Management',
            description: 'Business management, leadership, and organizational behavior.',
            careerPath: ['Business Manager', 'Entrepreneur', 'Consultant', 'Operations Manager'],
            prerequisites: createRequirement(
              '250 Rank Score',
              [],
              [],
              '31 Points',
              [],
              [],
              '112 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: [],
              recommended: ['Economics', 'Business Studies'],
              beneficial: ['Mathematics', 'Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          [],
          ['Mathematics', 'Science'],
          '31 Points',
          [],
          ['Mathematics SL', 'Science SL'],
          '112 UCAS points',
          ['Mathematics A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Computer Science',
            description: 'Algorithms, programming, software development, and computer systems.',
            careerPath: ['Software Developer', 'Data Scientist', 'Systems Architect', 'AI Engineer'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '31 Points',
              ['Mathematics HL'],
              [],
              '112 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Computer Science', 'Physics'],
              beneficial: ['Statistics', 'Digital Technologies']
            }
          },
          {
            name: 'Mathematics',
            description: 'Pure and applied mathematics, statistics, and mathematical modeling.',
            careerPath: ['Mathematician', 'Statistician', 'Data Analyst', 'Actuary'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Calculus'],
              ['Mathematics'],
              '31 Points',
              ['Mathematics HL'],
              [],
              '112 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Statistics', 'Physics'],
              beneficial: ['Computer Science']
            }
          },
          {
            name: 'Physics',
            description: 'Fundamental physics, quantum mechanics, and applied physics.',
            careerPath: ['Physicist', 'Research Scientist', 'Engineer', 'Teacher'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Physics', '14 credits Mathematics'],
              ['Physics', 'Mathematics'],
              '31 Points',
              ['Physics HL', 'Mathematics HL'],
              [],
              '112 UCAS points',
              ['Physics A-Level', 'Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Physics', 'Mathematics'],
              recommended: ['Chemistry'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Chemistry',
            description: 'Organic, inorganic, and physical chemistry.',
            careerPath: ['Chemist', 'Research Scientist', 'Pharmaceutical Researcher', 'Analytical Chemist'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Chemistry', '14 credits Mathematics'],
              ['Chemistry', 'Mathematics'],
              '31 Points',
              ['Chemistry HL', 'Mathematics HL'],
              [],
              '112 UCAS points',
              ['Chemistry A-Level', 'Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Chemistry', 'Mathematics'],
              recommended: ['Physics', 'Biology'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Biological Sciences',
            description: 'Cell biology, genetics, ecology, and evolution.',
            careerPath: ['Biologist', 'Research Scientist', 'Environmental Consultant', 'Biotech Researcher'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Biology'],
              ['Biology'],
              '31 Points',
              ['Biology HL'],
              [],
              '112 UCAS points',
              ['Biology A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology'],
              recommended: ['Chemistry', 'Mathematics'],
              beneficial: ['Statistics', 'Physics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Arts',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '240 Rank Score',
          [],
          [],
          '29 Points',
          [],
          [],
          '104 UCAS points',
          [],
          'Low',
          'Low',
          'Low'
        ),
        majors: [
          {
            name: 'English',
            description: 'Literature, creative writing, and critical analysis.',
            careerPath: ['Writer', 'Editor', 'Teacher', 'Journalist', 'Content Creator'],
            prerequisites: createRequirement(
              '240 Rank Score',
              [],
              ['English'],
              '29 Points',
              [],
              ['English SL'],
              '104 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: ['English'],
              recommended: ['History', 'Classical Studies'],
              beneficial: ['Media Studies', 'Drama']
            }
          },
          {
            name: 'Psychology',
            description: 'Human behavior, mental processes, and psychological research.',
            careerPath: ['Psychologist', 'Counselor', 'Researcher', 'HR Specialist'],
            prerequisites: createRequirement(
              '240 Rank Score',
              [],
              [],
              '29 Points',
              [],
              [],
              '104 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: [],
              recommended: ['Biology', 'Statistics'],
              beneficial: ['Psychology', 'Sociology']
            }
          },
          {
            name: 'History',
            description: 'Historical analysis, research, and interpretation.',
            careerPath: ['Historian', 'Researcher', 'Teacher', 'Museum Curator'],
            prerequisites: createRequirement(
              '240 Rank Score',
              [],
              ['History'],
              '29 Points',
              [],
              ['History SL'],
              '104 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: ['History'],
              recommended: ['English', 'Classical Studies'],
              beneficial: ['Geography', 'Economics']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'University of Auckland Top Achiever Scholarship', value: 'Up to NZD 20,000', eligibility: 'Outstanding school leavers with high academic achievement' },
      { name: 'University of Auckland Academic Potential Scholarship', value: 'Up to NZD 20,000', eligibility: 'School leavers with strong potential and all-round profile' }
    ]
  },

  // 2. University of Otago
  {
    id: 'otago',
    name: 'University of Otago',
    country: 'NZ',
    location: 'Dunedin',
    qsRank: '#197',
    color: 'rose',
    logoInitials: 'UoO',
    strengths: ['Medicine', 'Dentistry', 'Law', 'Marine Science', 'Psychology'],
    degrees: [
      {
        name: 'Health Sciences First Year (HSFY)',
        type: 'Undergraduate',
        duration: '1 Year (Foundation)',
        generalRequirements: createRequirement(
          '280 Rank Score',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
          ['Biology', 'Chemistry', 'Physics'],
          '36 Points',
          ['Biology HL', 'Chemistry HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        notes: 'Competitive gateway to MBChB, Dentistry, Pharmacy, Physiotherapy, and other health professional programmes.',
        majors: [
          {
            name: 'Pre-Medicine',
            description: 'Competitive gateway to MBChB.',
            careerPath: ['General Practitioner', 'Surgeon', 'Specialist Doctor'],
            prerequisites: createRequirement(
              '280 Rank Score',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
              ['Biology', 'Chemistry', 'Physics'],
              '36 Points',
              ['Biology HL', 'Chemistry HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Physics'],
              recommended: ['Mathematics'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Pre-Dentistry',
            description: 'Gateway to Bachelor of Dental Surgery.',
            careerPath: ['Dentist', 'Oral Surgeon', 'Orthodontist'],
            prerequisites: createRequirement(
              '280 Rank Score',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
              ['Biology', 'Chemistry', 'Physics'],
              '36 Points',
              ['Biology HL', 'Chemistry HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Physics'],
              recommended: ['Mathematics'],
              beneficial: ['Design']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Medicine and Bachelor of Surgery (MBChB)',
        type: 'Undergraduate',
        duration: '6 Years',
        generalRequirements: createRequirement(
          '280 Rank Score',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
          ['Biology', 'Chemistry', 'Physics'],
          '36 Points',
          ['Biology HL', 'Chemistry HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        notes: 'Entry via HSFY. Requires UCAT and interview.',
        majors: [
          {
            name: 'General Medicine',
            description: 'Comprehensive medical training.',
            careerPath: ['General Practitioner', 'Specialist Doctor', 'Surgeon'],
            prerequisites: createRequirement(
              '280 Rank Score',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
              ['Biology', 'Chemistry', 'Physics'],
              '36 Points',
              ['Biology HL', 'Chemistry HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Physics'],
              recommended: ['Mathematics'],
              beneficial: ['Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Laws (LLB)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          '260 Rank Score',
          [],
          ['English'],
          '33 Points',
          [],
          ['English SL'],
          '120 UCAS points',
          [],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'Law',
            description: 'Comprehensive legal education.',
            careerPath: ['Lawyer', 'Barrister', 'Solicitor'],
            prerequisites: createRequirement(
              '260 Rank Score',
              [],
              ['English'],
              '33 Points',
              [],
              ['English SL'],
              '120 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: ['English'],
              recommended: ['History', 'Classical Studies'],
              beneficial: ['Economics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          [],
          ['Mathematics', 'Science'],
          '31 Points',
          [],
          ['Mathematics SL', 'Science SL'],
          '112 UCAS points',
          ['Mathematics A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Marine Science',
            description: 'Oceanography, marine biology, and marine conservation.',
            careerPath: ['Marine Biologist', 'Oceanographer', 'Marine Conservationist', 'Researcher'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Biology'],
              ['Biology'],
              '31 Points',
              ['Biology HL'],
              [],
              '112 UCAS points',
              ['Biology A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology'],
              recommended: ['Chemistry', 'Physics', 'Mathematics'],
              beneficial: ['Geography', 'Statistics']
            }
          },
          {
            name: 'Psychology',
            description: 'Psychological research and human behavior.',
            careerPath: ['Psychologist', 'Researcher', 'Counselor'],
            prerequisites: createRequirement(
              '250 Rank Score',
              [],
              [],
              '31 Points',
              [],
              [],
              '112 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: [],
              recommended: ['Biology', 'Statistics'],
              beneficial: ['Psychology', 'Mathematics']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'University of Otago Leaders of Tomorrow Entrance Scholarship', value: 'Typically NZD 7,000 (one year)', eligibility: 'Strong academic achievement with leadership potential' },
      { name: 'University of Otago Academic Excellence Entrance Scholarship', value: 'Varies by award round', eligibility: 'High-achieving domestic school leavers' }
    ]
  },

  // 3. Victoria University of Wellington
  {
    id: 'vuw',
    name: 'Victoria University of Wellington',
    country: 'NZ',
    location: 'Wellington',
    qsRank: '#241',
    color: 'indigo',
    logoInitials: 'VUW',
    strengths: ['Law', 'Arts', 'Business', 'Architecture', 'International Relations'],
    degrees: [
      {
        name: 'Bachelor of Laws (LLB)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          '260 Rank Score',
          [],
          ['English'],
          '33 Points',
          [],
          ['English SL'],
          '120 UCAS points',
          [],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'Law',
            description: 'Comprehensive legal education with strong focus on public law.',
            careerPath: ['Lawyer', 'Barrister', 'Solicitor', 'Public Policy Advisor'],
            prerequisites: createRequirement(
              '260 Rank Score',
              [],
              ['English'],
              '33 Points',
              [],
              ['English SL'],
              '120 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: ['English'],
              recommended: ['History', 'Classical Studies', 'Economics'],
              beneficial: ['Media Studies']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Architecture',
        type: 'Undergraduate',
        duration: '5 Years',
        generalRequirements: createRequirement(
          '260 Rank Score',
          ['14 credits Mathematics'],
          ['Mathematics'],
          '33 Points',
          ['Mathematics HL'],
          [],
          '120 UCAS points',
          ['Mathematics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Architecture',
            description: 'Design, planning, and construction of buildings and structures.',
            careerPath: ['Architect', 'Urban Planner', 'Design Consultant'],
            prerequisites: createRequirement(
              '260 Rank Score',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '33 Points',
              ['Mathematics HL'],
              [],
              '120 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Design', 'Physics', 'Art'],
              beneficial: ['Technology']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Commerce',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          [],
          ['Mathematics'],
          '31 Points',
          [],
          ['Mathematics SL'],
          '112 UCAS points',
          ['Mathematics A-Level'],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'International Business',
            description: 'Global business strategies and international trade.',
            careerPath: ['International Business Manager', 'Trade Analyst', 'Global Consultant'],
            prerequisites: createRequirement(
              '250 Rank Score',
              [],
              [],
              '31 Points',
              [],
              [],
              '112 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: [],
              recommended: ['Economics', 'Mathematics', 'Languages'],
              beneficial: ['Geography', 'History']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'Tangiwai Scholarship', value: 'NZD 5,000 to NZD 10,000', eligibility: 'High-achieving first-year school leavers' },
      { name: 'Kahotea Outstanding Achievement Scholarship', value: 'NZD 5,000', eligibility: 'Outstanding achievement and contribution profile' }
    ]
  },

  // 4. University of Canterbury
  {
    id: 'canterbury',
    name: 'University of Canterbury',
    country: 'NZ',
    location: 'Christchurch',
    qsRank: '#256',
    color: 'amber',
    logoInitials: 'UC',
    strengths: ['Engineering', 'Forestry', 'Geology', 'Education'],
    degrees: [
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          '260 Rank Score',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '33 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '120 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Civil Engineering',
            description: 'Infrastructure design and construction.',
            careerPath: ['Civil Engineer', 'Structural Engineer'],
            prerequisites: createRequirement(
              '260 Rank Score',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '33 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '120 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Design', 'Chemistry'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Forest Engineering',
            description: 'Sustainable forest management and engineering.',
            careerPath: ['Forest Engineer', 'Environmental Consultant'],
            prerequisites: createRequirement(
              '260 Rank Score',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '33 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '120 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Biology', 'Chemistry'],
              beneficial: ['Geography']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'University of Canterbury Undergraduate Entrance Scholarship', value: 'Varies by scholarship round', eligibility: 'Strong academic achievement for incoming first-year students' },
      { name: 'University of Canterbury General Scholarships (Incoming First Year)', value: 'Varies by scholarship', eligibility: 'First-year students meeting each scholarship criteria' }
    ]
  },

  // 5. Massey University
  {
    id: 'massey',
    name: 'Massey University',
    country: 'NZ',
    location: 'Palmerston North / Auckland',
    qsRank: '#239',
    color: 'emerald',
    logoInitials: 'MU',
    strengths: ['Agriculture', 'Veterinary Science', 'Aviation', 'Design'],
    degrees: [
      {
        name: 'Bachelor of Veterinary Science',
        type: 'Undergraduate',
        duration: '5 Years',
        generalRequirements: createRequirement(
          '280 Rank Score',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
          ['Biology', 'Chemistry', 'Physics'],
          '36 Points',
          ['Biology HL', 'Chemistry HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        majors: [
          {
            name: 'Veterinary Science',
            description: 'Animal health, surgery, and veterinary medicine.',
            careerPath: ['Veterinarian', 'Animal Surgeon', 'Research Veterinarian'],
            prerequisites: createRequirement(
              '280 Rank Score',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
              ['Biology', 'Chemistry', 'Physics'],
              '36 Points',
              ['Biology HL', 'Chemistry HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Physics'],
              recommended: ['Mathematics'],
              beneficial: ['Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Aviation',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          ['14 credits Mathematics', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '31 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '112 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Aviation',
            description: 'Pilot training and aviation management.',
            careerPath: ['Commercial Pilot', 'Aviation Manager', 'Flight Instructor'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Mathematics', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '31 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '112 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['English'],
              beneficial: ['Geography']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'Massey University Undergraduate First Year Scholarship – School Leavers', value: 'NZD 3,000', eligibility: 'Final-year or recent school leavers with strong results' },
      { name: 'Massey University Accommodation Scholarship', value: 'NZD 5,000', eligibility: 'First-year students planning to live in Massey accommodation' }
    ]
  },

  // 6. University of Waikato
  {
    id: 'waikato',
    name: 'University of Waikato',
    country: 'NZ',
    location: 'Hamilton',
    qsRank: '#373',
    color: 'slate',
    logoInitials: 'UoW',
    strengths: ['Education', 'Management', 'Computer Science', 'Māori Studies'],
    degrees: [
      {
        name: 'Bachelor of Education',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '240 Rank Score',
          [],
          [],
          '29 Points',
          [],
          [],
          '104 UCAS points',
          [],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'Teaching',
            description: 'Primary or secondary school teaching.',
            careerPath: ['Teacher', 'Education Consultant', 'Curriculum Developer'],
            prerequisites: createRequirement(
              '240 Rank Score',
              [],
              [],
              '29 Points',
              [],
              [],
              '104 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: [],
              recommended: ['English', 'Mathematics'],
              beneficial: ['Subject area of interest']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Computer Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          ['14 credits Mathematics'],
          ['Mathematics'],
          '31 Points',
          ['Mathematics HL'],
          [],
          '112 UCAS points',
          ['Mathematics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Computer Science',
            description: 'Software development and computer systems.',
            careerPath: ['Software Developer', 'Systems Analyst'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '31 Points',
              ['Mathematics HL'],
              [],
              '112 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Computer Science', 'Physics'],
              beneficial: ['Statistics']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'University of Waikato Te Paewai o te Rangi Scholarship', value: 'Up to NZD 15,000', eligibility: 'Outstanding school leavers with strong academics' },
      { name: 'University of Waikato Ko Te Tangata School Leaver Scholarship', value: 'Varies by scholarship terms', eligibility: 'School leavers with strong achievement and leadership profile' }
    ]
  },

  // 7. Auckland University of Technology (AUT)
  {
    id: 'aut',
    name: 'Auckland University of Technology',
    country: 'NZ',
    location: 'Auckland',
    qsRank: '#407',
    color: 'blue',
    logoInitials: 'AUT',
    strengths: ['Health Sciences', 'Sport Science', 'Design', 'Hospitality'],
    degrees: [
      {
        name: 'Bachelor of Health Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          ['14 credits Biology'],
          ['Biology'],
          '31 Points',
          ['Biology HL'],
          [],
          '112 UCAS points',
          ['Biology A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Physiotherapy',
            description: 'Physical therapy and rehabilitation.',
            careerPath: ['Physiotherapist', 'Sports Therapist', 'Rehabilitation Specialist'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Biology', '14 credits Physics'],
              ['Biology', 'Physics'],
              '31 Points',
              ['Biology HL', 'Physics HL'],
              [],
              '112 UCAS points',
              ['Biology A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Physics'],
              recommended: ['Chemistry', 'Mathematics'],
              beneficial: ['Physical Education']
            }
          },
          {
            name: 'Nursing',
            description: 'Nursing practice and patient care.',
            careerPath: ['Registered Nurse', 'Nurse Practitioner', 'Clinical Nurse'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Biology'],
              ['Biology'],
              '31 Points',
              ['Biology HL'],
              [],
              '112 UCAS points',
              ['Biology A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology'],
              recommended: ['Chemistry', 'English'],
              beneficial: ['Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Sport and Exercise Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          ['14 credits Biology', '14 credits Physics'],
          ['Biology', 'Physics'],
          '31 Points',
          ['Biology HL', 'Physics HL'],
          [],
          '112 UCAS points',
          ['Biology A-Level', 'Physics A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Sport Science',
            description: 'Exercise physiology, biomechanics, and sports performance.',
            careerPath: ['Sports Scientist', 'Exercise Physiologist', 'Performance Analyst'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Biology', '14 credits Physics'],
              ['Biology', 'Physics'],
              '31 Points',
              ['Biology HL', 'Physics HL'],
              [],
              '112 UCAS points',
              ['Biology A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Physics'],
              recommended: ['Chemistry', 'Mathematics'],
              beneficial: ['Physical Education']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'AUT School Leaver Scholarship (Academic Excellence)', value: 'NZD 6,500', eligibility: 'School leavers with strong academic performance' },
      { name: 'AUT School Leaver Scholarship (Significant Student/Kiwa/New Horizons categories)', value: 'NZD 6,500', eligibility: 'School leavers with leadership, service, or equity-category eligibility' }
    ]
  },

  // 8. Lincoln University
  {
    id: 'lincoln',
    name: 'Lincoln University',
    country: 'NZ',
    location: 'Lincoln',
    qsRank: '#362',
    color: 'emerald',
    logoInitials: 'LU',
    strengths: ['Agriculture', 'Environmental Science', 'Landscape Architecture'],
    degrees: [
      {
        name: 'Bachelor of Agricultural Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          ['14 credits Biology', '14 credits Chemistry'],
          ['Biology', 'Chemistry'],
          '31 Points',
          ['Biology HL', 'Chemistry HL'],
          [],
          '112 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Agriculture',
            description: 'Sustainable agriculture and farm management.',
            careerPath: ['Agricultural Scientist', 'Farm Manager', 'Agricultural Consultant'],
            prerequisites: createRequirement(
              '250 Rank Score',
              ['14 credits Biology', '14 credits Chemistry'],
              ['Biology', 'Chemistry'],
              '31 Points',
              ['Biology HL', 'Chemistry HL'],
              [],
              '112 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry'],
              recommended: ['Mathematics', 'Physics'],
              beneficial: ['Geography']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Landscape Architecture',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          '250 Rank Score',
          [],
          [],
          '31 Points',
          [],
          [],
          '112 UCAS points',
          [],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'Landscape Architecture',
            description: 'Landscape design and environmental planning.',
            careerPath: ['Landscape Architect', 'Urban Planner', 'Environmental Designer'],
            prerequisites: createRequirement(
              '250 Rank Score',
              [],
              [],
              '31 Points',
              [],
              [],
              '112 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: [],
              recommended: ['Design', 'Biology', 'Geography'],
              beneficial: ['Art', 'Mathematics']
            }
          }
        ]
      }
    ],
    scholarships: [
      { name: 'Lincoln University Future Leader Scholarship', value: 'Varies by scholarship terms', eligibility: 'School leavers demonstrating leadership and academic potential' },
      { name: 'Lincoln University International School Leavers Scholarship', value: 'Up to NZD 10,000', eligibility: 'Eligible international school leavers entering undergraduate study' }
    ]
  },

  // ========== AUSTRALIAN GROUP OF EIGHT UNIVERSITIES ==========

  // 1. University of Melbourne
  {
    id: 'melbourne',
    name: 'University of Melbourne',
    country: 'AU',
    location: 'Melbourne',
    qsRank: '#14',
    color: 'indigo',
    logoInitials: 'UniMelb',
    strengths: ['Arts', 'Biomedicine', 'Commerce', 'Engineering'],
    degrees: [
      {
        name: 'Bachelor of Biomedicine',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Mathematics'],
          ['Biology', 'Chemistry', 'Mathematics'],
          '39 Points',
          ['Biology HL', 'Chemistry HL', 'Mathematics HL'],
          [],
          '152 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Mathematics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        notes: 'Melbourne Model: 3-year undergraduate + graduate professional degree. Highly competitive.',
        majors: [
          {
            name: 'Genetics',
            description: 'Study of inheritance, DNA, and genetic engineering.',
            careerPath: ['Geneticist', 'Biotech Researcher', 'Clinical Geneticist'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Mathematics'],
              ['Biology', 'Chemistry', 'Mathematics'],
              '39 Points',
              ['Biology HL', 'Chemistry HL', 'Mathematics HL'],
              [],
              '152 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Mathematics'],
              recommended: ['Physics'],
              beneficial: ['Statistics']
            },
            opportunityCosts: {
              ifNotTaken: ['All biomedical and health science degrees'],
              alternatives: ['Biomedical Science', 'Science']
            }
          },
          {
            name: 'Neuroscience',
            description: 'Brain function, neural systems, and neurological disorders.',
            careerPath: ['Neuroscientist', 'Neurologist', 'Research Scientist'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Mathematics'],
              ['Biology', 'Chemistry', 'Mathematics'],
              '39 Points',
              ['Biology HL', 'Chemistry HL', 'Mathematics HL'],
              [],
              '152 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Mathematics'],
              recommended: ['Physics'],
              beneficial: ['Psychology']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Commerce',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Mathematics'],
          ['Mathematics'],
          '38 Points',
          ['Mathematics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Finance',
            description: 'Investment analysis, corporate finance, and financial markets.',
            careerPath: ['Investment Banker', 'Financial Analyst', 'Portfolio Manager'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '38 Points',
              ['Mathematics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Economics', 'Statistics'],
              beneficial: ['Accounting']
            }
          },
          {
            name: 'Actuarial Studies',
            description: 'Risk assessment, insurance, and financial modeling.',
            careerPath: ['Actuary', 'Risk Analyst', 'Insurance Consultant'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '38 Points',
              ['Mathematics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Statistics', 'Economics'],
              beneficial: ['Accounting']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Mathematics'],
          ['Mathematics'],
          '37 Points',
          ['Mathematics HL'],
          [],
          '136 UCAS points',
          ['Mathematics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Computer Science',
            description: 'Algorithms, programming, and computer systems.',
            careerPath: ['Software Engineer', 'Data Scientist', 'AI Researcher'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '37 Points',
              ['Mathematics HL'],
              [],
              '136 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Computer Science', 'Physics'],
              beneficial: ['Statistics']
            }
          }
        ]
      }
    ]
  },

  // 2. Australian National University (ANU)
  {
    id: 'anu',
    name: 'Australian National University',
    country: 'AU',
    location: 'Canberra',
    qsRank: '#34',
    color: 'blue',
    logoInitials: 'ANU',
    strengths: ['Political Science', 'International Relations', 'Physics', 'Economics'],
    degrees: [
      {
        name: 'Bachelor of International Relations',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          [],
          [],
          '37 Points',
          [],
          [],
          '136 UCAS points',
          [],
          'Medium',
          'Medium',
          'Medium'
        ),
        majors: [
          {
            name: 'International Relations',
            description: 'Global politics, diplomacy, and international affairs.',
            careerPath: ['Diplomat', 'Policy Analyst', 'International Consultant'],
            prerequisites: createRequirement(
              'Scholarship Level',
              [],
              [],
              '37 Points',
              [],
              [],
              '136 UCAS points',
              []
            ),
            subjectRecommendations: {
              essential: [],
              recommended: ['History', 'Geography', 'Economics', 'Languages'],
              beneficial: ['English', 'Classical Studies']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Mathematics'],
          ['Mathematics'],
          '37 Points',
          ['Mathematics HL'],
          [],
          '136 UCAS points',
          ['Mathematics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Physics',
            description: 'Advanced physics, quantum mechanics, and research.',
            careerPath: ['Physicist', 'Research Scientist', 'Quantum Engineer'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Mathematics', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '37 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '136 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Chemistry'],
              beneficial: ['Statistics']
            }
          }
        ]
      }
    ]
  },

  // 3. University of Sydney
  {
    id: 'sydney',
    name: 'University of Sydney',
    country: 'AU',
    location: 'Sydney',
    qsRank: '#19',
    color: 'blue',
    logoInitials: 'USyd',
    strengths: ['Medicine', 'Law', 'Engineering', 'Arts'],
    degrees: [
      {
        name: 'Bachelor of Medicine and Bachelor of Surgery',
        type: 'Undergraduate',
        duration: '7 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
          ['Biology', 'Chemistry', 'Physics'],
          '39 Points',
          ['Biology HL', 'Chemistry HL', 'Physics HL'],
          [],
          '152 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        notes: 'Highly competitive. Requires UCAT and interview.',
        majors: [
          {
            name: 'Medicine',
            description: 'Comprehensive medical training.',
            careerPath: ['Doctor', 'Surgeon', 'Medical Specialist'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
              ['Biology', 'Chemistry', 'Physics'],
              '39 Points',
              ['Biology HL', 'Chemistry HL', 'Physics HL'],
              [],
              '152 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Physics'],
              recommended: ['Mathematics'],
              beneficial: ['Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '38 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Aerospace Engineering',
            description: 'Aircraft and spacecraft design.',
            careerPath: ['Aerospace Engineer', 'Aircraft Designer', 'Space Systems Engineer'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '38 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Chemistry'],
              beneficial: ['Design']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Sport and Exercise Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Biology', '14 credits Physics'],
          ['Biology', 'Physics'],
          '37 Points',
          ['Biology HL', 'Physics HL'],
          [],
          '136 UCAS points',
          ['Biology A-Level', 'Physics A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Sport Science',
            description: 'Exercise physiology and sports performance.',
            careerPath: ['Sports Scientist', 'Exercise Physiologist'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Biology', '14 credits Physics'],
              ['Biology', 'Physics'],
              '37 Points',
              ['Biology HL', 'Physics HL'],
              [],
              '136 UCAS points',
              ['Biology A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Physics'],
              recommended: ['Chemistry', 'Mathematics'],
              beneficial: ['Physical Education']
            }
          }
        ]
      }
    ]
  },

  // 4. University of Queensland
  {
    id: 'uq',
    name: 'University of Queensland',
    country: 'AU',
    location: 'Brisbane',
    qsRank: '#43',
    color: 'purple',
    logoInitials: 'UQ',
    strengths: ['Medicine', 'Engineering', 'Business', 'Agriculture'],
    degrees: [
      {
        name: 'Bachelor of Medicine and Bachelor of Surgery',
        type: 'Undergraduate',
        duration: '6 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
          ['Biology', 'Chemistry', 'Physics'],
          '39 Points',
          ['Biology HL', 'Chemistry HL', 'Physics HL'],
          [],
          '152 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        notes: 'Requires UCAT and interview.',
        majors: [
          {
            name: 'Medicine',
            description: 'Comprehensive medical training.',
            careerPath: ['Doctor', 'Surgeon', 'Medical Specialist'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Physics'],
              ['Biology', 'Chemistry', 'Physics'],
              '39 Points',
              ['Biology HL', 'Chemistry HL', 'Physics HL'],
              [],
              '152 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Physics'],
              recommended: ['Mathematics'],
              beneficial: ['Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '38 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Chemical Engineering',
            description: 'Process engineering and chemical systems.',
            careerPath: ['Chemical Engineer', 'Process Engineer', 'Plant Manager'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Calculus', '14 credits Physics', '14 credits Chemistry'],
              ['Mathematics', 'Physics', 'Chemistry'],
              '38 Points',
              ['Mathematics HL', 'Physics HL', 'Chemistry HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level', 'Chemistry A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics', 'Chemistry'],
              recommended: [],
              beneficial: ['Statistics']
            }
          }
        ]
      }
    ]
  },

  // 5. University of New South Wales (UNSW)
  {
    id: 'unsw',
    name: 'UNSW Sydney',
    country: 'AU',
    location: 'Sydney',
    qsRank: '#19',
    color: 'amber',
    logoInitials: 'UNSW',
    strengths: ['Engineering', 'Business', 'Computer Science', 'Medicine'],
    degrees: [
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '38 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Software Engineering',
            description: 'Software systems development and engineering.',
            careerPath: ['Software Engineer', 'Systems Architect', 'Tech Lead'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '38 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Computer Science'],
              beneficial: ['Statistics']
            }
          },
          {
            name: 'Electrical Engineering',
            description: 'Electrical systems, electronics, and power engineering.',
            careerPath: ['Electrical Engineer', 'Electronics Engineer', 'Power Systems Engineer'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '38 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Chemistry'],
              beneficial: ['Design']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Computer Science',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Mathematics'],
          ['Mathematics'],
          '38 Points',
          ['Mathematics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Artificial Intelligence',
            description: 'Machine learning, AI systems, and robotics.',
            careerPath: ['AI Engineer', 'Machine Learning Engineer', 'AI Researcher'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '38 Points',
              ['Mathematics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Computer Science', 'Physics'],
              beneficial: ['Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Commerce',
        type: 'Undergraduate',
        duration: '3 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Mathematics'],
          ['Mathematics'],
          '37 Points',
          ['Mathematics HL'],
          [],
          '136 UCAS points',
          ['Mathematics A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Actuarial Studies',
            description: 'Risk assessment and financial modeling.',
            careerPath: ['Actuary', 'Risk Analyst', 'Insurance Consultant'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Mathematics'],
              ['Mathematics'],
              '37 Points',
              ['Mathematics HL'],
              [],
              '136 UCAS points',
              ['Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics'],
              recommended: ['Statistics', 'Economics'],
              beneficial: ['Accounting']
            }
          }
        ]
      }
    ]
  },

  // 6. Monash University
  {
    id: 'monash',
    name: 'Monash University',
    country: 'AU',
    location: 'Melbourne',
    qsRank: '#42',
    color: 'blue',
    logoInitials: 'MU',
    strengths: ['Pharmacy', 'Engineering', 'Business', 'Arts'],
    degrees: [
      {
        name: 'Bachelor of Pharmacy (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Biology', '14 credits Chemistry', '14 credits Mathematics'],
          ['Biology', 'Chemistry', 'Mathematics'],
          '38 Points',
          ['Biology HL', 'Chemistry HL', 'Mathematics HL'],
          [],
          '144 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level', 'Mathematics A-Level'],
          'Very High',
          'Very High',
          'Very High'
        ),
        majors: [
          {
            name: 'Pharmacy',
            description: 'Pharmaceutical science and pharmacy practice.',
            careerPath: ['Pharmacist', 'Pharmaceutical Researcher', 'Clinical Pharmacist'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Biology', '14 credits Chemistry', '14 credits Mathematics'],
              ['Biology', 'Chemistry', 'Mathematics'],
              '38 Points',
              ['Biology HL', 'Chemistry HL', 'Mathematics HL'],
              [],
              '144 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level', 'Mathematics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry', 'Mathematics'],
              recommended: ['Physics'],
              beneficial: ['Statistics']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '38 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Biomedical Engineering',
            description: 'Medical devices and biomedical systems.',
            careerPath: ['Biomedical Engineer', 'Medical Device Designer'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Calculus', '14 credits Physics', '14 credits Biology'],
              ['Mathematics', 'Physics', 'Biology'],
              '38 Points',
              ['Mathematics HL', 'Physics HL', 'Biology HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level', 'Biology A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics', 'Biology'],
              recommended: ['Chemistry'],
              beneficial: ['Statistics']
            }
          }
        ]
      }
    ]
  },

  // 7. University of Western Australia (UWA)
  {
    id: 'uwa',
    name: 'University of Western Australia',
    country: 'AU',
    location: 'Perth',
    qsRank: '#72',
    color: 'blue',
    logoInitials: 'UWA',
    strengths: ['Mining Engineering', 'Marine Science', 'Agriculture'],
    degrees: [
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '38 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Mining Engineering',
            description: 'Mining operations and resource extraction.',
            careerPath: ['Mining Engineer', 'Resource Engineer', 'Mine Manager'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '38 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Chemistry', 'Geography'],
              beneficial: ['Design']
            }
          }
        ]
      }
    ]
  },

  // 8. University of Adelaide
  {
    id: 'adelaide',
    name: 'University of Adelaide',
    country: 'AU',
    location: 'Adelaide',
    qsRank: '#89',
    color: 'blue',
    logoInitials: 'UA',
    strengths: ['Wine Science', 'Engineering', 'Medicine'],
    degrees: [
      {
        name: 'Bachelor of Engineering (Hons)',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Calculus', '14 credits Physics'],
          ['Mathematics', 'Physics'],
          '38 Points',
          ['Mathematics HL', 'Physics HL'],
          [],
          '144 UCAS points',
          ['Mathematics A-Level', 'Physics A-Level'],
          'High',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Mechanical Engineering',
            description: 'Mechanical systems design and manufacturing.',
            careerPath: ['Mechanical Engineer', 'Design Engineer'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Calculus', '14 credits Physics'],
              ['Mathematics', 'Physics'],
              '38 Points',
              ['Mathematics HL', 'Physics HL'],
              [],
              '144 UCAS points',
              ['Mathematics A-Level', 'Physics A-Level']
            ),
            subjectRecommendations: {
              essential: ['Mathematics', 'Physics'],
              recommended: ['Chemistry', 'Design'],
              beneficial: ['Technology']
            }
          }
        ]
      },
      {
        name: 'Bachelor of Viticulture and Oenology',
        type: 'Undergraduate',
        duration: '4 Years',
        generalRequirements: createRequirement(
          'Scholarship Level (280+ Rank Score)',
          ['14 credits Biology', '14 credits Chemistry'],
          ['Biology', 'Chemistry'],
          '37 Points',
          ['Biology HL', 'Chemistry HL'],
          [],
          '136 UCAS points',
          ['Biology A-Level', 'Chemistry A-Level'],
          'Medium',
          'High',
          'High'
        ),
        majors: [
          {
            name: 'Wine Science',
            description: 'Wine production, viticulture, and oenology.',
            careerPath: ['Winemaker', 'Viticulturist', 'Wine Consultant'],
            prerequisites: createRequirement(
              'Scholarship Level',
              ['14 credits Biology', '14 credits Chemistry'],
              ['Biology', 'Chemistry'],
              '37 Points',
              ['Biology HL', 'Chemistry HL'],
              [],
              '136 UCAS points',
              ['Biology A-Level', 'Chemistry A-Level']
            ),
            subjectRecommendations: {
              essential: ['Biology', 'Chemistry'],
              recommended: ['Mathematics'],
              beneficial: ['Geography']
            }
          }
        ]
      }
    ]
  }
].map((university) => ({
  ...university,
  openDay: {
    url: UNIVERSITY_OPEN_DAY_BY_ID[university.id] || UNIVERSITY_SOURCE_URL_BY_ID[university.id] || 'https://www.studywithnewzealand.govt.nz',
    note: 'Check upcoming open days, tours, and admission events.',
  },
  lastVerified: UNIVERSITY_LAST_VERIFIED,
  sourceUrl: UNIVERSITY_SOURCE_URL_BY_ID[university.id] || 'https://www.studywithnewzealand.govt.nz',
}));
