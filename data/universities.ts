// Comprehensive NZ8 and Go8 University Data
// Sources: QS World Rankings 2024, Times Higher Education 2024, ARWU 2023
// Updated: January 2024

export interface UniversityRanking {
  qs2024: number | null;
  the2024: number | null;
  arwu2023: number | null;
}

export interface UniversityProgram {
  name: string;
  faculty: string;
  duration: string;
  nceaRequirements?: NCEARequirements;
  ibRequirements?: IBRequirements;
  cambridgeRequirements?: CambridgeRequirements;
  careerPaths: string[];
  riasecCodes: string[];
}

export interface NCEARequirements {
  level3Credits: number;
  ueRequired: boolean;
  rankScore?: number;
  subjectRequirements?: string[];
  guaranteedEntry?: number;
}

export interface IBRequirements {
  minimumPoints: number;
  subjectRequirements?: string[];
}

export interface CambridgeRequirements {
  minimumPoints: number;
  subjectRequirements?: string[];
}

export interface University {
  id: string;
  name: string;
  shortName: string;
  country: 'NZ' | 'AU';
  group: 'NZ8' | 'Go8';
  city: string;
  founded: number;
  students: number;
  internationalStudents: number;
  rankings: UniversityRanking;
  strengths: string[];
  website: string;
  logo: string;
  color: string;
  description: string;
  programs: UniversityProgram[];
}

// ============================================================================
// NEW ZEALAND UNIVERSITIES (NZ8)
// ============================================================================

export const NZ_UNIVERSITIES: University[] = [
  {
    id: 'uoa',
    name: 'University of Auckland',
    shortName: 'UoA',
    country: 'NZ',
    group: 'NZ8',
    city: 'Auckland',
    founded: 1883,
    students: 46000,
    internationalStudents: 9000,
    rankings: {
      qs2024: 68,
      the2024: 123,
      arwu2023: 201,
    },
    strengths: ['Medicine', 'Engineering', 'Business', 'Law', 'Arts'],
    website: 'https://www.auckland.ac.nz',
    logo: 'UoA',
    color: '#00467F',
    description: 'New Zealand\'s largest and highest-ranked university, offering comprehensive programs across all major disciplines.',
    programs: [
      {
        name: 'Bachelor of Medicine and Bachelor of Surgery (MBChB)',
        faculty: 'Medical and Health Sciences',
        duration: '6 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 260,
          subjectRequirements: ['Chemistry', 'Biology or Physics'],
          guaranteedEntry: 280,
        },
        ibRequirements: {
          minimumPoints: 33,
          subjectRequirements: ['Chemistry HL', 'Biology or Physics HL'],
        },
        careerPaths: ['Doctor', 'Surgeon', 'General Practitioner', 'Medical Researcher'],
        riasecCodes: ['ISR', 'IRS'],
      },
      {
        name: 'Bachelor of Engineering (Honours)',
        faculty: 'Engineering',
        duration: '4 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 230,
          subjectRequirements: ['Mathematics', 'Physics'],
          guaranteedEntry: 260,
        },
        ibRequirements: {
          minimumPoints: 29,
          subjectRequirements: ['Mathematics HL', 'Physics HL'],
        },
        careerPaths: ['Software Engineer', 'Civil Engineer', 'Mechanical Engineer', 'Biomedical Engineer'],
        riasecCodes: ['RIC', 'IRC'],
      },
      {
        name: 'Bachelor of Commerce',
        faculty: 'Business School',
        duration: '3 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 180,
          guaranteedEntry: 210,
        },
        ibRequirements: {
          minimumPoints: 26,
        },
        careerPaths: ['Accountant', 'Financial Analyst', 'Marketing Manager', 'Business Consultant'],
        riasecCodes: ['ECS', 'CES'],
      },
      {
        name: 'Bachelor of Laws (LLB)',
        faculty: 'Law',
        duration: '4 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 220,
          guaranteedEntry: 250,
        },
        ibRequirements: {
          minimumPoints: 30,
        },
        careerPaths: ['Lawyer', 'Barrister', 'Judge', 'Legal Advisor', 'Policy Analyst'],
        riasecCodes: ['EIS', 'ESI'],
      },
    ],
  },
  {
    id: 'otago',
    name: 'University of Otago',
    shortName: 'Otago',
    country: 'NZ',
    group: 'NZ8',
    city: 'Dunedin',
    founded: 1869,
    students: 21000,
    internationalStudents: 3000,
    rankings: {
      qs2024: 206,
      the2024: 301,
      arwu2023: 301,
    },
    strengths: ['Health Sciences', 'Sciences', 'Humanities', 'Dentistry'],
    website: 'https://www.otago.ac.nz',
    logo: 'Otago',
    color: '#003B5C',
    description: 'New Zealand\'s oldest university, renowned for its campus culture and health sciences programs.',
    programs: [
      {
        name: 'Bachelor of Dental Surgery (BDS)',
        faculty: 'Dentistry',
        duration: '5 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 270,
          subjectRequirements: ['Chemistry', 'Biology or Physics'],
        },
        ibRequirements: {
          minimumPoints: 35,
          subjectRequirements: ['Chemistry HL', 'Biology HL'],
        },
        careerPaths: ['Dentist', 'Oral Surgeon', 'Orthodontist', 'Dental Researcher'],
        riasecCodes: ['ISR', 'RIS'],
      },
      {
        name: 'Bachelor of Pharmacy (BPharm)',
        faculty: 'Pharmacy',
        duration: '4 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 240,
          subjectRequirements: ['Chemistry', 'Biology or Physics', 'Mathematics'],
        },
        ibRequirements: {
          minimumPoints: 31,
          subjectRequirements: ['Chemistry HL'],
        },
        careerPaths: ['Pharmacist', 'Clinical Pharmacist', 'Pharmaceutical Researcher'],
        riasecCodes: ['ICS', 'ISC'],
      },
    ],
  },
  {
    id: 'victoria',
    name: 'Victoria University of Wellington',
    shortName: 'VUW',
    country: 'NZ',
    group: 'NZ8',
    city: 'Wellington',
    founded: 1897,
    students: 22000,
    internationalStudents: 3500,
    rankings: {
      qs2024: 241,
      the2024: 401,
      arwu2023: 401,
    },
    strengths: ['Law', 'Humanities', 'Government', 'Architecture', 'Design'],
    website: 'https://www.wgtn.ac.nz',
    logo: 'VUW',
    color: '#006B3F',
    description: 'Located in NZ\'s capital, known for strong connections to government and creative industries.',
    programs: [
      {
        name: 'Bachelor of Architecture',
        faculty: 'Architecture and Design Innovation',
        duration: '3 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 200,
        },
        ibRequirements: {
          minimumPoints: 27,
        },
        careerPaths: ['Architect', 'Urban Designer', 'Interior Designer', 'Landscape Architect'],
        riasecCodes: ['AIR', 'ARI'],
      },
      {
        name: 'Bachelor of Laws (LLB)',
        faculty: 'Law',
        duration: '4 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 220,
        },
        ibRequirements: {
          minimumPoints: 30,
        },
        careerPaths: ['Lawyer', 'Judge', 'Policy Advisor', 'Parliamentary Counsel'],
        riasecCodes: ['EIS', 'ESI'],
      },
    ],
  },
  {
    id: 'canterbury',
    name: 'University of Canterbury',
    shortName: 'UC',
    country: 'NZ',
    group: 'NZ8',
    city: 'Christchurch',
    founded: 1873,
    students: 18000,
    internationalStudents: 2500,
    rankings: {
      qs2024: 256,
      the2024: 401,
      arwu2023: 401,
    },
    strengths: ['Engineering', 'Science', 'Forestry', 'Education'],
    website: 'https://www.canterbury.ac.nz',
    logo: 'UC',
    color: '#8B0000',
    description: 'Leading engineering and science programs with strong industry connections.',
    programs: [],
  },
  {
    id: 'waikato',
    name: 'University of Waikato',
    shortName: 'Waikato',
    country: 'NZ',
    group: 'NZ8',
    city: 'Hamilton',
    founded: 1964,
    students: 13000,
    internationalStudents: 2000,
    rankings: {
      qs2024: 331,
      the2024: 401,
      arwu2023: 501,
    },
    strengths: ['Management', 'Maori Studies', 'Computer Science', 'Education'],
    website: 'https://www.waikato.ac.nz',
    logo: 'Waikato',
    color: '#E31837',
    description: 'Known for its triple-crowned business school and strong Maori engagement.',
    programs: [],
  },
  {
    id: 'massey',
    name: 'Massey University',
    shortName: 'Massey',
    country: 'NZ',
    group: 'NZ8',
    city: 'Palmerston North',
    founded: 1927,
    students: 30000,
    internationalStudents: 4000,
    rankings: {
      qs2024: 239,
      the2024: 601,
      arwu2023: 501,
    },
    strengths: ['Veterinary Science', 'Agriculture', 'Aviation', 'Creative Arts'],
    website: 'https://www.massey.ac.nz',
    logo: 'Massey',
    color: '#1E3765',
    description: 'NZ\'s largest distance learning provider with unique programs in veterinary and aviation.',
    programs: [
      {
        name: 'Bachelor of Veterinary Science (BVSc)',
        faculty: 'Veterinary Medicine',
        duration: '5 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 270,
          subjectRequirements: ['Chemistry', 'Biology', 'Physics or Mathematics'],
        },
        ibRequirements: {
          minimumPoints: 35,
          subjectRequirements: ['Chemistry HL', 'Biology HL'],
        },
        careerPaths: ['Veterinarian', 'Animal Scientist', 'Wildlife Biologist'],
        riasecCodes: ['IRS', 'RIS'],
      },
    ],
  },
  {
    id: 'lincoln',
    name: 'Lincoln University',
    shortName: 'Lincoln',
    country: 'NZ',
    group: 'NZ8',
    city: 'Lincoln',
    founded: 1878,
    students: 3500,
    internationalStudents: 700,
    rankings: {
      qs2024: 362,
      the2024: 501,
      arwu2023: 701,
    },
    strengths: ['Agriculture', 'Food Science', 'Viticulture', 'Environmental Management'],
    website: 'https://www.lincoln.ac.nz',
    logo: 'Lincoln',
    color: '#004F2D',
    description: 'Specialist land-based university with world-leading agriculture and horticulture programs.',
    programs: [],
  },
  {
    id: 'aut',
    name: 'Auckland University of Technology',
    shortName: 'AUT',
    country: 'NZ',
    group: 'NZ8',
    city: 'Auckland',
    founded: 2000,
    students: 29000,
    internationalStudents: 6000,
    rankings: {
      qs2024: 407,
      the2024: 251,
      arwu2023: 601,
    },
    strengths: ['Sport', 'Health', 'Engineering', 'Business', 'Communications'],
    website: 'https://www.aut.ac.nz',
    logo: 'AUT',
    color: '#FF6900',
    description: 'New Zealand\'s fastest-growing university with industry-connected practical learning.',
    programs: [],
  },
];

// ============================================================================
// AUSTRALIAN UNIVERSITIES (Group of Eight - Go8)
// ============================================================================

export const AU_UNIVERSITIES: University[] = [
  {
    id: 'melbourne',
    name: 'University of Melbourne',
    shortName: 'UniMelb',
    country: 'AU',
    group: 'Go8',
    city: 'Melbourne',
    founded: 1853,
    students: 52000,
    internationalStudents: 21000,
    rankings: {
      qs2024: 14,
      the2024: 37,
      arwu2023: 35,
    },
    strengths: ['Medicine', 'Law', 'Engineering', 'Business', 'Arts'],
    website: 'https://www.unimelb.edu.au',
    logo: 'UniMelb',
    color: '#094183',
    description: 'Australia\'s second-oldest university and consistently ranked #1 in Australia.',
    programs: [
      {
        name: 'Bachelor of Biomedicine',
        faculty: 'Medicine, Dentistry and Health Sciences',
        duration: '3 years',
        nceaRequirements: {
          level3Credits: 60,
          ueRequired: true,
          rankScore: 260,
          subjectRequirements: ['Chemistry', 'Mathematics'],
        },
        ibRequirements: {
          minimumPoints: 36,
          subjectRequirements: ['Chemistry HL', 'Mathematics HL'],
        },
        careerPaths: ['Medical Doctor (via graduate entry)', 'Biomedical Researcher', 'Clinical Scientist'],
        riasecCodes: ['IRS', 'ISR'],
      },
    ],
  },
  {
    id: 'sydney',
    name: 'University of Sydney',
    shortName: 'USyd',
    country: 'AU',
    group: 'Go8',
    city: 'Sydney',
    founded: 1850,
    students: 73000,
    internationalStudents: 29000,
    rankings: {
      qs2024: 19,
      the2024: 60,
      arwu2023: 63,
    },
    strengths: ['Medicine', 'Law', 'Engineering', 'Arts', 'Business'],
    website: 'https://www.sydney.edu.au',
    logo: 'USyd',
    color: '#E64626',
    description: 'Australia\'s oldest university with a beautiful heritage campus and global reputation.',
    programs: [],
  },
  {
    id: 'unsw',
    name: 'University of New South Wales',
    shortName: 'UNSW',
    country: 'AU',
    group: 'Go8',
    city: 'Sydney',
    founded: 1949,
    students: 65000,
    internationalStudents: 24000,
    rankings: {
      qs2024: 19,
      the2024: 84,
      arwu2023: 72,
    },
    strengths: ['Engineering', 'Business', 'Law', 'Medicine', 'Built Environment'],
    website: 'https://www.unsw.edu.au',
    logo: 'UNSW',
    color: '#FFCD00',
    description: 'Leading research-intensive university known for engineering and graduate employability.',
    programs: [],
  },
  {
    id: 'anu',
    name: 'Australian National University',
    shortName: 'ANU',
    country: 'AU',
    group: 'Go8',
    city: 'Canberra',
    founded: 1946,
    students: 25000,
    internationalStudents: 9000,
    rankings: {
      qs2024: 34,
      the2024: 67,
      arwu2023: 77,
    },
    strengths: ['Politics', 'International Relations', 'Science', 'Research'],
    website: 'https://www.anu.edu.au',
    logo: 'ANU',
    color: '#BD8B13',
    description: 'Australia\'s national research university located in the capital with strong policy connections.',
    programs: [],
  },
  {
    id: 'monash',
    name: 'Monash University',
    shortName: 'Monash',
    country: 'AU',
    group: 'Go8',
    city: 'Melbourne',
    founded: 1958,
    students: 87000,
    internationalStudents: 35000,
    rankings: {
      qs2024: 42,
      the2024: 54,
      arwu2023: 77,
    },
    strengths: ['Pharmacy', 'Engineering', 'Medicine', 'Business', 'Education'],
    website: 'https://www.monash.edu',
    logo: 'Monash',
    color: '#006DAE',
    description: 'Australia\'s largest university with global campuses and industry partnerships.',
    programs: [],
  },
  {
    id: 'queensland',
    name: 'University of Queensland',
    shortName: 'UQ',
    country: 'AU',
    group: 'Go8',
    city: 'Brisbane',
    founded: 1909,
    students: 55000,
    internationalStudents: 20000,
    rankings: {
      qs2024: 43,
      the2024: 70,
      arwu2023: 51,
    },
    strengths: ['Bioengineering', 'Environmental Science', 'Mining', 'Agriculture'],
    website: 'https://www.uq.edu.au',
    logo: 'UQ',
    color: '#51247A',
    description: 'Queensland\'s oldest university with stunning campus and strong research output.',
    programs: [],
  },
  {
    id: 'western-australia',
    name: 'University of Western Australia',
    shortName: 'UWA',
    country: 'AU',
    group: 'Go8',
    city: 'Perth',
    founded: 1911,
    students: 26000,
    internationalStudents: 7000,
    rankings: {
      qs2024: 72,
      the2024: 143,
      arwu2023: 102,
    },
    strengths: ['Mining', 'Agriculture', 'Medicine', 'Marine Science'],
    website: 'https://www.uwa.edu.au',
    logo: 'UWA',
    color: '#113a2e',
    description: 'Western Australia\'s premier university with beautiful campus and strong mining industry ties.',
    programs: [],
  },
  {
    id: 'adelaide',
    name: 'University of Adelaide',
    shortName: 'Adelaide',
    country: 'AU',
    group: 'Go8',
    city: 'Adelaide',
    founded: 1874,
    students: 28000,
    internationalStudents: 9000,
    rankings: {
      qs2024: 89,
      the2024: 111,
      arwu2023: 151,
    },
    strengths: ['Wine', 'Health', 'Engineering', 'Agriculture', 'Music'],
    website: 'https://www.adelaide.edu.au',
    logo: 'Adelaide',
    color: '#A51C30',
    description: 'Australia\'s third-oldest university with strengths in health sciences and viticulture.',
    programs: [],
  },
];

// ============================================================================
// COMBINED DATA
// ============================================================================

export const ALL_UNIVERSITIES = [...NZ_UNIVERSITIES, ...AU_UNIVERSITIES];

export const getUniversityById = (id: string): University | undefined => {
  return ALL_UNIVERSITIES.find((u) => u.id === id);
};

export const getUniversitiesByCountry = (country: 'NZ' | 'AU'): University[] => {
  return ALL_UNIVERSITIES.filter((u) => u.country === country);
};

export const getUniversitiesByRanking = (
  rankingType: 'qs2024' | 'the2024' | 'arwu2023',
  limit?: number
): University[] => {
  const sorted = [...ALL_UNIVERSITIES]
    .filter((u) => u.rankings[rankingType] !== null)
    .sort((a, b) => (a.rankings[rankingType] || 999) - (b.rankings[rankingType] || 999));

  return limit ? sorted.slice(0, limit) : sorted;
};

// ============================================================================
// EDUCATION TRENDS AND PROJECTIONS (2024-2034)
// ============================================================================

export interface EducationTrend {
  category: string;
  trend: string;
  growthRate: string;
  timeframe: string;
  impactedDegrees: string[];
  skills: string[];
}

export const EDUCATION_TRENDS_2024_2034: EducationTrend[] = [
  {
    category: 'Technology & AI',
    trend: 'Artificial Intelligence and Machine Learning integration across all sectors',
    growthRate: '+40% job growth',
    timeframe: '2024-2034',
    impactedDegrees: ['Computer Science', 'Data Science', 'Software Engineering', 'AI/ML Specializations'],
    skills: ['Python', 'Machine Learning', 'Neural Networks', 'Data Analysis', 'Ethics in AI'],
  },
  {
    category: 'Healthcare',
    trend: 'Aging population driving healthcare demand in NZ/AU',
    growthRate: '+25% workforce needed',
    timeframe: '2024-2034',
    impactedDegrees: ['Medicine', 'Nursing', 'Allied Health', 'Aged Care', 'Physiotherapy'],
    skills: ['Patient Care', 'Digital Health', 'Geriatric Care', 'Telehealth'],
  },
  {
    category: 'Sustainability',
    trend: 'Net-zero commitments creating green economy jobs',
    growthRate: '+35% in green jobs',
    timeframe: '2024-2034',
    impactedDegrees: ['Environmental Science', 'Renewable Energy Engineering', 'Sustainable Business'],
    skills: ['Carbon Accounting', 'Renewable Technology', 'Environmental Impact Assessment'],
  },
  {
    category: 'Cybersecurity',
    trend: 'Increasing cyber threats requiring specialized security professionals',
    growthRate: '+30% annually',
    timeframe: '2024-2034',
    impactedDegrees: ['Cybersecurity', 'Information Technology', 'Computer Science'],
    skills: ['Network Security', 'Penetration Testing', 'Incident Response', 'Compliance'],
  },
  {
    category: 'Construction & Infrastructure',
    trend: 'Major infrastructure projects across NZ/AU',
    growthRate: '+20% workforce',
    timeframe: '2024-2030',
    impactedDegrees: ['Civil Engineering', 'Construction Management', 'Architecture'],
    skills: ['Project Management', 'BIM Software', 'Sustainable Design'],
  },
  {
    category: 'Creative Industries',
    trend: 'Growth in gaming, film, and digital content',
    growthRate: '+28% industry growth',
    timeframe: '2024-2034',
    impactedDegrees: ['Game Development', 'Digital Media', 'Animation', 'Film Production'],
    skills: ['3D Modeling', 'Game Engines', 'Storytelling', 'UX Design'],
  },
];

export const EMERGING_FIELDS = [
  'Quantum Computing',
  'Space Technology',
  'Biotechnology',
  'AgTech',
  'FinTech',
  'EdTech',
  'HealthTech',
  'Climate Tech',
];

export const DECLINING_FIELDS = [
  'Traditional Retail Management',
  'Manual Manufacturing',
  'Print Media',
  'Traditional Banking Operations',
];
