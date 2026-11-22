// Comprehensive University Database
// Contains complete data for NZ Top 8 and Australian Group of Eight universities

import { EnhancedUniversity, EnhancedDegree, EnhancedMajor } from '../types';

// ============================================================================
// NEW ZEALAND TOP 8 UNIVERSITIES
// ============================================================================

export const NZ_UNIVERSITIES: EnhancedUniversity[] = [
  {
    id: 'uoa',
    name: 'University of Auckland',
    shortName: 'UoA',
    country: 'NZ',
    location: 'Auckland',
    qsRank: 65,
    qsRankDisplay: '#65',
    website: 'https://www.auckland.ac.nz',
    color: 'blue',
    logoInitials: 'UoA',
    founded: 1883,
    studentCount: 42000,
    internationalStudentPercentage: 28,
    strengths: ['Engineering', 'Medicine', 'Law', 'Business', 'Sciences', 'Arts'],
    campuses: ['City Campus', 'Grafton Campus', 'Epsom Campus', 'Newmarket Campus'],
    faculties: [
      { id: 'eng', name: 'Faculty of Engineering', description: 'Leading engineering programs', degrees: ['be-hons'] },
      { id: 'med', name: 'Faculty of Medical and Health Sciences', description: 'Medicine and health programs', degrees: ['mbchb', 'bhsc'] },
      { id: 'bus', name: 'Business School', description: 'Triple-accredited business school', degrees: ['bcom', 'bba'] },
      { id: 'sci', name: 'Faculty of Science', description: 'Pure and applied sciences', degrees: ['bsc'] },
      { id: 'arts', name: 'Faculty of Arts', description: 'Humanities and social sciences', degrees: ['ba'] },
      { id: 'law', name: 'Faculty of Law', description: 'Legal studies', degrees: ['llb'] }
    ],
    degrees: [
      {
        id: 'be-hons',
        name: 'Bachelor of Engineering (Honours)',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'eng',
        description: 'Professional engineering degree with specializations',
        majors: [
          { id: 'se', name: 'Software Engineering', description: 'Development of complex software systems', careerPaths: ['Software Architect', 'Lead Developer', 'Tech Lead'], keySubjects: ['Programming', 'Data Structures', 'Algorithms'], relatedMajors: ['Computer Systems', 'Electrical'] },
          { id: 'ce', name: 'Civil Engineering', description: 'Infrastructure and construction', careerPaths: ['Civil Engineer', 'Project Manager', 'Structural Engineer'], keySubjects: ['Mechanics', 'Materials', 'Design'], relatedMajors: ['Environmental', 'Structural'] },
          { id: 'me', name: 'Mechanical Engineering', description: 'Machines and mechanical systems', careerPaths: ['Mechanical Engineer', 'Design Engineer', 'Manufacturing Engineer'], keySubjects: ['Thermodynamics', 'Mechanics', 'Materials'], relatedMajors: ['Mechatronics', 'Aerospace'] },
          { id: 'ee', name: 'Electrical and Electronic Engineering', description: 'Electrical systems and electronics', careerPaths: ['Electrical Engineer', 'Electronics Engineer', 'Power Systems Engineer'], keySubjects: ['Circuits', 'Electronics', 'Power Systems'], relatedMajors: ['Computer Systems', 'Mechatronics'] },
          { id: 'biomed', name: 'Biomedical Engineering', description: 'Engineering solutions for healthcare', careerPaths: ['Biomedical Engineer', 'Medical Device Designer', 'Research Scientist'], keySubjects: ['Biology', 'Biomechanics', 'Medical Imaging'], relatedMajors: ['Chemical', 'Electrical'] }
        ],
        requirements: {
          ncea: { rankScore: 250, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Calculus', 'Physics'], ueRequired: true },
          ib: { minimumPoints: 32, hlSubjects: ['Mathematics', 'Physics'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 120, aLevels: ['Mathematics', 'Physics'], asLevels: [], minimumGrades: { 'Mathematics': 'B', 'Physics': 'B' } },
          atar: 90
        },
        careerOutcomes: ['Professional Engineer', 'Project Manager', 'Technical Consultant', 'Entrepreneur'],
        salaryRange: { entry: '$65,000', mid: '$95,000', senior: '$140,000' }
      },
      {
        id: 'mbchb',
        name: 'Bachelor of Medicine and Bachelor of Surgery (MBChB)',
        type: 'Undergraduate',
        duration: '6 years',
        facultyId: 'med',
        description: 'Medical degree for practicing doctors',
        majors: [
          { id: 'gp', name: 'General Practice', description: 'Primary healthcare', careerPaths: ['General Practitioner', 'Family Doctor'], keySubjects: ['Anatomy', 'Physiology', 'Pathology'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 280, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 36, hlSubjects: ['Biology', 'Chemistry'], slSubjects: ['Mathematics'], minimumHLScore: 6 },
          cambridge: { ucasPoints: 140, aLevels: ['Biology', 'Chemistry'], asLevels: ['Mathematics'], minimumGrades: { 'Biology': 'A', 'Chemistry': 'A' } },
          atar: 95
        },
        careerOutcomes: ['Doctor', 'Surgeon', 'Specialist Physician', 'Medical Researcher'],
        salaryRange: { entry: '$80,000', mid: '$180,000', senior: '$350,000+' }
      },
      {
        id: 'bhsc',
        name: 'Bachelor of Health Sciences',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'med',
        description: 'Foundation for health careers',
        majors: [
          { id: 'ph', name: 'Population Health', description: 'Public health and epidemiology', careerPaths: ['Public Health Analyst', 'Policy Advisor', 'Health Promoter'], keySubjects: ['Epidemiology', 'Statistics', 'Health Policy'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 250, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Biology', 'Statistics'], ueRequired: true },
          ib: { minimumPoints: 31, hlSubjects: ['Biology'], slSubjects: ['Mathematics'], minimumHLScore: 5 },
          cambridge: { ucasPoints: 100, aLevels: ['Biology'], asLevels: ['Mathematics'], minimumGrades: { 'Biology': 'B' } },
          atar: 88
        },
        careerOutcomes: ['Health Professional', 'Policy Analyst', 'Researcher'],
        salaryRange: { entry: '$55,000', mid: '$75,000', senior: '$110,000' }
      },
      {
        id: 'bcom',
        name: 'Bachelor of Commerce',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'bus',
        description: 'Business and commerce degree',
        majors: [
          { id: 'acc', name: 'Accounting', description: 'Financial accounting and auditing', careerPaths: ['Accountant', 'Auditor', 'CFO'], keySubjects: ['Accounting', 'Finance', 'Business Law'], relatedMajors: ['Finance'] },
          { id: 'fin', name: 'Finance', description: 'Financial markets and investment', careerPaths: ['Financial Analyst', 'Investment Banker', 'Fund Manager'], keySubjects: ['Finance', 'Economics', 'Statistics'], relatedMajors: ['Accounting', 'Economics'] },
          { id: 'mkt', name: 'Marketing', description: 'Marketing strategy and analytics', careerPaths: ['Marketing Manager', 'Brand Manager', 'Digital Marketer'], keySubjects: ['Marketing', 'Consumer Behavior', 'Analytics'], relatedMajors: ['Management'] },
          { id: 'mgt', name: 'Management', description: 'Business management and strategy', careerPaths: ['Manager', 'Consultant', 'Entrepreneur'], keySubjects: ['Management', 'Strategy', 'Operations'], relatedMajors: ['Marketing', 'HR'] }
        ],
        requirements: {
          ncea: { rankScore: 180, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 26, hlSubjects: [], slSubjects: ['Mathematics'], minimumHLScore: 4 },
          cambridge: { ucasPoints: 80, aLevels: [], asLevels: ['Mathematics'], minimumGrades: {} },
          atar: 75
        },
        careerOutcomes: ['Business Professional', 'Manager', 'Entrepreneur', 'Consultant'],
        salaryRange: { entry: '$50,000', mid: '$85,000', senior: '$150,000' }
      },
      {
        id: 'bsc',
        name: 'Bachelor of Science',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'sci',
        description: 'Science degree with various specializations',
        majors: [
          { id: 'cs', name: 'Computer Science', description: 'Algorithms, programming, AI', careerPaths: ['Software Developer', 'Data Scientist', 'AI Engineer'], keySubjects: ['Programming', 'Algorithms', 'Mathematics'], relatedMajors: ['Statistics', 'Mathematics'] },
          { id: 'bio', name: 'Biological Sciences', description: 'Study of living organisms', careerPaths: ['Biologist', 'Researcher', 'Lab Technician'], keySubjects: ['Biology', 'Chemistry', 'Genetics'], relatedMajors: ['Chemistry', 'Biomedical Science'] },
          { id: 'chem', name: 'Chemistry', description: 'Chemical processes and compounds', careerPaths: ['Chemist', 'Researcher', 'Pharmaceutical Scientist'], keySubjects: ['Chemistry', 'Mathematics', 'Physics'], relatedMajors: ['Biology', 'Physics'] },
          { id: 'phys', name: 'Physics', description: 'Fundamental physics and applications', careerPaths: ['Physicist', 'Engineer', 'Researcher'], keySubjects: ['Physics', 'Mathematics', 'Programming'], relatedMajors: ['Mathematics', 'Engineering Science'] }
        ],
        requirements: {
          ncea: { rankScore: 165, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 26, hlSubjects: [], slSubjects: [], minimumHLScore: 4 },
          cambridge: { ucasPoints: 80, aLevels: [], asLevels: [], minimumGrades: {} },
          atar: 75
        },
        careerOutcomes: ['Scientist', 'Researcher', 'Technical Specialist'],
        salaryRange: { entry: '$55,000', mid: '$80,000', senior: '$120,000' }
      },
      {
        id: 'llb',
        name: 'Bachelor of Laws (LLB)',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'law',
        description: 'Professional law degree',
        majors: [
          { id: 'law', name: 'Law', description: 'General legal practice', careerPaths: ['Lawyer', 'Barrister', 'Judge', 'Legal Counsel'], keySubjects: ['Contract Law', 'Criminal Law', 'Constitutional Law'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 250, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 33, hlSubjects: ['English'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 120, aLevels: ['English'], asLevels: [], minimumGrades: { 'English': 'B' } },
          atar: 90
        },
        careerOutcomes: ['Lawyer', 'Judge', 'Legal Advisor', 'Policy Analyst'],
        salaryRange: { entry: '$60,000', mid: '$120,000', senior: '$250,000+' }
      }
    ],
    scholarships: [
      { name: 'University of Auckland Scholarship', value: 'Up to $10,000', eligibility: 'Top academic achievers' },
      { name: 'Academic Potential Scholarship', value: '$5,000', eligibility: 'Students with potential' }
    ],
    applicationDeadlines: { domestic: 'December 8', international: 'December 8' }
  },
  {
    id: 'otago',
    name: 'University of Otago',
    shortName: 'Otago',
    country: 'NZ',
    location: 'Dunedin',
    qsRank: 197,
    qsRankDisplay: '#197',
    website: 'https://www.otago.ac.nz',
    color: 'rose',
    logoInitials: 'UoO',
    founded: 1869,
    studentCount: 21000,
    internationalStudentPercentage: 15,
    strengths: ['Medicine', 'Dentistry', 'Law', 'Marine Science', 'Health Sciences'],
    campuses: ['Dunedin Campus', 'Christchurch Campus', 'Wellington Campus'],
    faculties: [
      { id: 'health', name: 'Division of Health Sciences', description: 'Health and medical programs', degrees: ['hsfy', 'bds'] },
      { id: 'sci', name: 'Division of Sciences', description: 'Science programs', degrees: ['bsc-otago'] },
      { id: 'hum', name: 'Division of Humanities', description: 'Arts and humanities', degrees: ['ba-otago'] },
      { id: 'bus', name: 'Otago Business School', description: 'Business education', degrees: ['bcom-otago'] }
    ],
    degrees: [
      {
        id: 'hsfy',
        name: 'Health Sciences First Year (HSFY)',
        type: 'Undergraduate',
        duration: '1 year (Foundation)',
        facultyId: 'health',
        description: 'Gateway to medical and health programs',
        majors: [
          { id: 'pre-med', name: 'Pre-Medicine', description: 'Pathway to MBChB', careerPaths: ['Doctor', 'Surgeon'], keySubjects: ['Biology', 'Chemistry', 'Physics'], relatedMajors: [] },
          { id: 'pre-dent', name: 'Pre-Dentistry', description: 'Pathway to BDS', careerPaths: ['Dentist', 'Oral Surgeon'], keySubjects: ['Biology', 'Chemistry', 'Physics'], relatedMajors: [] },
          { id: 'pre-pharm', name: 'Pre-Pharmacy', description: 'Pathway to BPharm', careerPaths: ['Pharmacist', 'Clinical Pharmacist'], keySubjects: ['Biology', 'Chemistry'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 280, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 36, hlSubjects: ['Biology', 'Chemistry'], slSubjects: [], minimumHLScore: 6 },
          cambridge: { ucasPoints: 140, aLevels: ['Biology', 'Chemistry'], asLevels: [], minimumGrades: { 'Biology': 'A', 'Chemistry': 'A' } },
          atar: 95
        },
        careerOutcomes: ['Health Professional', 'Doctor', 'Dentist', 'Pharmacist'],
        salaryRange: { entry: '$80,000', mid: '$150,000', senior: '$300,000+' }
      },
      {
        id: 'bds',
        name: 'Bachelor of Dental Surgery (BDS)',
        type: 'Undergraduate',
        duration: '5 years',
        facultyId: 'health',
        description: 'Professional dentistry degree',
        majors: [
          { id: 'dent', name: 'Dentistry', description: 'General dental practice', careerPaths: ['Dentist', 'Oral Surgeon', 'Orthodontist'], keySubjects: ['Anatomy', 'Oral Biology', 'Dental Materials'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 280, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 36, hlSubjects: ['Biology', 'Chemistry'], slSubjects: [], minimumHLScore: 6 },
          cambridge: { ucasPoints: 140, aLevels: ['Biology', 'Chemistry'], asLevels: [], minimumGrades: { 'Biology': 'A', 'Chemistry': 'A' } },
          atar: 95
        },
        careerOutcomes: ['Dentist', 'Specialist', 'Practice Owner'],
        salaryRange: { entry: '$90,000', mid: '$180,000', senior: '$350,000+' }
      }
    ],
    scholarships: [
      { name: 'Otago Leaders of Tomorrow Scholarship', value: '$15,000', eligibility: 'Leadership and academic excellence' },
      { name: 'Vice-Chancellor\'s Scholarship', value: '$10,000', eligibility: 'Outstanding academic achievement' }
    ],
    applicationDeadlines: { domestic: 'December 10', international: 'October 15' }
  },
  {
    id: 'vuw',
    name: 'Victoria University of Wellington',
    shortName: 'VUW',
    country: 'NZ',
    location: 'Wellington',
    qsRank: 241,
    qsRankDisplay: '#241',
    website: 'https://www.wgtn.ac.nz',
    color: 'emerald',
    logoInitials: 'VUW',
    founded: 1897,
    studentCount: 22000,
    internationalStudentPercentage: 18,
    strengths: ['Law', 'Public Policy', 'Creative Arts', 'Science', 'Architecture'],
    campuses: ['Kelburn Campus', 'Pipitea Campus', 'Te Aro Campus'],
    faculties: [
      { id: 'law', name: 'Faculty of Law', description: 'Leading law school', degrees: ['llb-vuw'] },
      { id: 'eng', name: 'Faculty of Engineering', description: 'Engineering programs', degrees: ['be-vuw'] },
      { id: 'arch', name: 'Faculty of Architecture and Design', description: 'Architecture and design', degrees: ['barch'] }
    ],
    degrees: [
      {
        id: 'llb-vuw',
        name: 'Bachelor of Laws (LLB)',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'law',
        description: 'Premier law program in the capital',
        majors: [
          { id: 'law', name: 'Law', description: 'Legal practice and theory', careerPaths: ['Lawyer', 'Policy Advisor', 'Judge'], keySubjects: ['Public Law', 'Criminal Law', 'Contract Law'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 250, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 33, hlSubjects: ['English'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 120, aLevels: ['English'], asLevels: [], minimumGrades: { 'English': 'B' } },
          atar: 90
        },
        careerOutcomes: ['Lawyer', 'Policy Analyst', 'Government Official'],
        salaryRange: { entry: '$60,000', mid: '$120,000', senior: '$250,000+' }
      },
      {
        id: 'barch',
        name: 'Bachelor of Architecture Studies',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'arch',
        description: 'Foundation for architecture career',
        majors: [
          { id: 'arch', name: 'Architecture', description: 'Building design and planning', careerPaths: ['Architect', 'Urban Planner', 'Interior Designer'], keySubjects: ['Design', 'Construction', 'History'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 200, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 28, hlSubjects: [], slSubjects: [], minimumHLScore: 4 },
          cambridge: { ucasPoints: 90, aLevels: [], asLevels: [], minimumGrades: {} },
          atar: 80
        },
        careerOutcomes: ['Architect', 'Designer', 'Planner'],
        salaryRange: { entry: '$50,000', mid: '$80,000', senior: '$130,000' }
      }
    ],
    scholarships: [
      { name: 'Victoria Excellence Scholarship', value: '$5,000', eligibility: 'Academic excellence' }
    ],
    applicationDeadlines: { domestic: 'December 15', international: 'November 30' }
  },
  {
    id: 'canterbury',
    name: 'University of Canterbury',
    shortName: 'UC',
    country: 'NZ',
    location: 'Christchurch',
    qsRank: 256,
    qsRankDisplay: '#256',
    website: 'https://www.canterbury.ac.nz',
    color: 'amber',
    logoInitials: 'UC',
    founded: 1873,
    studentCount: 18000,
    internationalStudentPercentage: 15,
    strengths: ['Engineering', 'Forestry', 'Speech and Language', 'Computer Science'],
    campuses: ['Ilam Campus'],
    faculties: [
      { id: 'eng', name: 'College of Engineering', description: 'Engineering excellence', degrees: ['be-uc'] },
      { id: 'sci', name: 'College of Science', description: 'Scientific research', degrees: ['bsc-uc'] }
    ],
    degrees: [
      {
        id: 'be-uc',
        name: 'Bachelor of Engineering (Honours)',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'eng',
        description: 'Accredited engineering degree',
        majors: [
          { id: 'civil', name: 'Civil Engineering', description: 'Infrastructure engineering', careerPaths: ['Civil Engineer', 'Structural Engineer'], keySubjects: ['Mechanics', 'Materials', 'Structures'], relatedMajors: [] },
          { id: 'mech', name: 'Mechanical Engineering', description: 'Mechanical systems', careerPaths: ['Mechanical Engineer', 'Design Engineer'], keySubjects: ['Thermodynamics', 'Mechanics', 'Design'], relatedMajors: [] },
          { id: 'soft', name: 'Software Engineering', description: 'Software development', careerPaths: ['Software Engineer', 'Developer'], keySubjects: ['Programming', 'Software Design', 'Algorithms'], relatedMajors: [] }
        ],
        requirements: {
          // FLAG: Canterbury does NOT use NCEA rank score. Actual entry = 14 L3 credits in calculus (incl. differentiation+integration) + physics + chemistry. rankScore below is indicative only.
          ncea: { rankScore: 250, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Calculus', 'Physics'], ueRequired: true },
          ib: { minimumPoints: 32, hlSubjects: ['Mathematics', 'Physics'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 120, aLevels: ['Mathematics', 'Physics'], asLevels: [], minimumGrades: { 'Mathematics': 'B', 'Physics': 'B' } },
          atar: 90
        },
        careerOutcomes: ['Professional Engineer', 'Technical Lead'],
        salaryRange: { entry: '$65,000', mid: '$95,000', senior: '$140,000' }
      }
    ],
    scholarships: [
      { name: 'UC Undergraduate Scholarship', value: '$6,000', eligibility: 'Academic merit' }
    ],
    applicationDeadlines: { domestic: 'December 15', international: 'November 15' }
  },
  {
    id: 'massey',
    name: 'Massey University',
    shortName: 'Massey',
    country: 'NZ',
    location: 'Palmerston North',
    qsRank: 239,
    qsRankDisplay: '#239',
    website: 'https://www.massey.ac.nz',
    color: 'indigo',
    logoInitials: 'MU',
    founded: 1927,
    studentCount: 30000,
    internationalStudentPercentage: 12,
    strengths: ['Agriculture', 'Veterinary Science', 'Aviation', 'Design', 'Food Technology'],
    campuses: ['Manawatū Campus', 'Auckland Campus', 'Wellington Campus'],
    faculties: [
      { id: 'vet', name: 'School of Veterinary Science', description: 'Only vet school in NZ', degrees: ['bvsc'] },
      { id: 'agr', name: 'College of Sciences', description: 'Agricultural sciences', degrees: ['bagsc'] }
    ],
    degrees: [
      {
        id: 'bvsc',
        name: 'Bachelor of Veterinary Science (BVSc)',
        type: 'Undergraduate',
        duration: '5 years',
        facultyId: 'vet',
        description: 'Professional veterinary degree',
        majors: [
          { id: 'vet', name: 'Veterinary Science', description: 'Animal health and medicine', careerPaths: ['Veterinarian', 'Animal Specialist'], keySubjects: ['Biology', 'Chemistry', 'Animal Science'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 280, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Biology', 'Chemistry'], ueRequired: true },
          ib: { minimumPoints: 36, hlSubjects: ['Biology', 'Chemistry'], slSubjects: [], minimumHLScore: 6 },
          cambridge: { ucasPoints: 140, aLevels: ['Biology', 'Chemistry'], asLevels: [], minimumGrades: { 'Biology': 'A', 'Chemistry': 'A' } },
          atar: 95
        },
        careerOutcomes: ['Veterinarian', 'Animal Specialist', 'Researcher'],
        salaryRange: { entry: '$70,000', mid: '$100,000', senior: '$150,000' }
      }
    ],
    scholarships: [
      { name: 'Massey Scholars Award', value: '$8,000', eligibility: 'Academic excellence' }
    ],
    applicationDeadlines: { domestic: 'December 1', international: 'October 31' }
  },
  {
    id: 'waikato',
    name: 'University of Waikato',
    shortName: 'Waikato',
    country: 'NZ',
    location: 'Hamilton',
    qsRank: 331,
    qsRankDisplay: '#331',
    website: 'https://www.waikato.ac.nz',
    color: 'slate',
    logoInitials: 'UoW',
    founded: 1964,
    studentCount: 12000,
    internationalStudentPercentage: 20,
    strengths: ['Management', 'Computer Science', 'Environmental Science', 'Māori Studies'],
    campuses: ['Hamilton Campus', 'Tauranga Campus'],
    faculties: [
      { id: 'mgmt', name: 'Waikato Management School', description: 'Triple-accredited business school', degrees: ['bms'] },
      { id: 'comp', name: 'School of Computing', description: 'Computer science programs', degrees: ['bcms'] }
    ],
    degrees: [
      {
        id: 'bms',
        name: 'Bachelor of Management Studies',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'mgmt',
        description: 'Comprehensive management degree',
        majors: [
          { id: 'acc', name: 'Accounting', description: 'Financial accounting', careerPaths: ['Accountant', 'Auditor'], keySubjects: ['Accounting', 'Finance'], relatedMajors: [] },
          { id: 'hr', name: 'Human Resource Management', description: 'People management', careerPaths: ['HR Manager', 'Recruiter'], keySubjects: ['HR', 'Psychology', 'Management'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 180, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 26, hlSubjects: [], slSubjects: [], minimumHLScore: 4 },
          cambridge: { ucasPoints: 80, aLevels: [], asLevels: [], minimumGrades: {} },
          atar: 75
        },
        careerOutcomes: ['Manager', 'Business Professional'],
        salaryRange: { entry: '$50,000', mid: '$80,000', senior: '$140,000' }
      }
    ],
    scholarships: [
      { name: 'Te Paewai o te Rangi Excellence Scholarship', value: '$10,000', eligibility: 'Outstanding achievement' }
    ],
    applicationDeadlines: { domestic: 'December 1', international: 'November 30' }
  },
  {
    id: 'aut',
    name: 'Auckland University of Technology',
    shortName: 'AUT',
    country: 'NZ',
    location: 'Auckland',
    qsRank: 407,
    qsRankDisplay: '#407',
    website: 'https://www.aut.ac.nz',
    color: 'blue',
    logoInitials: 'AUT',
    founded: 2000,
    studentCount: 29000,
    internationalStudentPercentage: 27,
    strengths: ['Sports Science', 'Communication', 'Creative Technologies', 'Health Sciences'],
    campuses: ['City Campus', 'North Campus', 'South Campus'],
    faculties: [
      { id: 'health', name: 'Faculty of Health and Environmental Sciences', description: 'Health programs', degrees: ['bhsc-aut'] },
      { id: 'bus', name: 'Business School', description: 'Business education', degrees: ['bbus'] }
    ],
    degrees: [
      {
        id: 'bhsc-aut',
        name: 'Bachelor of Health Science',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'health',
        description: 'Health science degree',
        majors: [
          { id: 'physio', name: 'Physiotherapy', description: 'Physical rehabilitation', careerPaths: ['Physiotherapist'], keySubjects: ['Anatomy', 'Physiology'], relatedMajors: [] },
          { id: 'nursing', name: 'Nursing', description: 'Nursing practice', careerPaths: ['Registered Nurse'], keySubjects: ['Nursing', 'Health Sciences'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 230, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Biology'], ueRequired: true },
          ib: { minimumPoints: 29, hlSubjects: ['Biology'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 100, aLevels: ['Biology'], asLevels: [], minimumGrades: { 'Biology': 'B' } },
          atar: 82
        },
        careerOutcomes: ['Health Professional', 'Nurse', 'Physiotherapist'],
        salaryRange: { entry: '$55,000', mid: '$75,000', senior: '$100,000' }
      }
    ],
    scholarships: [
      { name: 'AUT Excellence Scholarship', value: '$5,000', eligibility: 'Academic achievement' }
    ],
    applicationDeadlines: { domestic: 'December 15', international: 'November 15' }
  },
  {
    id: 'lincoln',
    name: 'Lincoln University',
    shortName: 'Lincoln',
    country: 'NZ',
    location: 'Lincoln, Canterbury',
    qsRank: 362,
    qsRankDisplay: '#362',
    website: 'https://www.lincoln.ac.nz',
    color: 'emerald',
    logoInitials: 'LU',
    founded: 1878,
    studentCount: 3000,
    internationalStudentPercentage: 40,
    strengths: ['Agriculture', 'Horticulture', 'Viticulture', 'Environmental Management'],
    campuses: ['Lincoln Campus'],
    faculties: [
      { id: 'agr', name: 'Faculty of Agriculture and Life Sciences', description: 'Agricultural education', degrees: ['bagsc-lincoln'] }
    ],
    degrees: [
      {
        id: 'bagsc-lincoln',
        name: 'Bachelor of Agricultural Science',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'agr',
        description: 'Agricultural science degree',
        majors: [
          { id: 'agr', name: 'Agriculture', description: 'Agricultural production', careerPaths: ['Agricultural Scientist', 'Farm Manager'], keySubjects: ['Agriculture', 'Biology', 'Chemistry'], relatedMajors: [] },
          { id: 'vit', name: 'Viticulture and Oenology', description: 'Wine production', careerPaths: ['Winemaker', 'Viticulturist'], keySubjects: ['Chemistry', 'Biology', 'Wine Science'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 180, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 26, hlSubjects: [], slSubjects: [], minimumHLScore: 4 },
          cambridge: { ucasPoints: 80, aLevels: [], asLevels: [], minimumGrades: {} },
          atar: 75
        },
        careerOutcomes: ['Agricultural Professional', 'Farm Manager'],
        salaryRange: { entry: '$50,000', mid: '$75,000', senior: '$120,000' }
      }
    ],
    scholarships: [
      { name: 'Lincoln Undergraduate Scholarship', value: '$5,000', eligibility: 'Academic merit' }
    ],
    applicationDeadlines: { domestic: 'January 15', international: 'December 1' }
  }
];

// ============================================================================
// AUSTRALIAN GROUP OF EIGHT UNIVERSITIES
// ============================================================================

export const AU_UNIVERSITIES: EnhancedUniversity[] = [
  {
    id: 'melbourne',
    name: 'University of Melbourne',
    shortName: 'Melbourne',
    country: 'AU',
    location: 'Melbourne',
    state: 'Victoria',
    qsRank: 14,
    qsRankDisplay: '#14',
    website: 'https://www.unimelb.edu.au',
    color: 'indigo',
    logoInitials: 'UniMelb',
    founded: 1853,
    studentCount: 52000,
    internationalStudentPercentage: 42,
    strengths: ['Arts', 'Biomedicine', 'Commerce', 'Law', 'Engineering', 'Science'],
    campuses: ['Parkville', 'Southbank', 'Burnley', 'Dookie', 'Werribee'],
    faculties: [
      { id: 'arts', name: 'Faculty of Arts', description: 'Humanities and social sciences', degrees: ['ba-melb'] },
      { id: 'biomed', name: 'Faculty of Medicine, Dentistry and Health Sciences', description: 'Health programs', degrees: ['bbiomed'] },
      { id: 'bus', name: 'Melbourne Business School', description: 'Business education', degrees: ['bcom-melb'] },
      { id: 'sci', name: 'Faculty of Science', description: 'Scientific research', degrees: ['bsc-melb'] }
    ],
    degrees: [
      {
        id: 'bbiomed',
        name: 'Bachelor of Biomedicine',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'biomed',
        description: 'Foundation for medical and health careers',
        majors: [
          { id: 'genetics', name: 'Genetics', description: 'Study of inheritance and DNA', careerPaths: ['Geneticist', 'Biotech Entrepreneur', 'Research Scientist'], keySubjects: ['Biology', 'Chemistry', 'Genetics'], relatedMajors: ['Biochemistry', 'Cell Biology'] },
          { id: 'neuro', name: 'Neuroscience', description: 'Brain and nervous system', careerPaths: ['Neuroscientist', 'Clinical Researcher'], keySubjects: ['Biology', 'Psychology', 'Chemistry'], relatedMajors: ['Psychology', 'Physiology'] },
          { id: 'immuno', name: 'Immunology', description: 'Immune system function', careerPaths: ['Immunologist', 'Medical Researcher'], keySubjects: ['Biology', 'Chemistry', 'Microbiology'], relatedMajors: ['Microbiology', 'Pathology'] }
        ],
        requirements: {
          ncea: { rankScore: 300, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Chemistry', 'Mathematics'], ueRequired: true },
          ib: { minimumPoints: 39, hlSubjects: ['Chemistry'], slSubjects: ['Mathematics'], minimumHLScore: 6 },
          cambridge: { ucasPoints: 152, aLevels: ['Chemistry', 'Mathematics'], asLevels: [], minimumGrades: { 'Chemistry': 'A', 'Mathematics': 'A' } },
          atar: 98
        },
        careerOutcomes: ['Medical Professional', 'Research Scientist', 'Biotechnologist'],
        salaryRange: { entry: '$65,000', mid: '$100,000', senior: '$180,000' }
      },
      {
        id: 'bcom-melb',
        name: 'Bachelor of Commerce',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'bus',
        description: 'Comprehensive business degree',
        majors: [
          { id: 'fin', name: 'Finance', description: 'Financial markets and investment', careerPaths: ['Investment Banker', 'Financial Analyst', 'Fund Manager'], keySubjects: ['Finance', 'Economics', 'Mathematics'], relatedMajors: ['Economics', 'Actuarial Studies'] },
          { id: 'act', name: 'Actuarial Studies', description: 'Risk and statistics', careerPaths: ['Actuary', 'Risk Analyst', 'Insurance Executive'], keySubjects: ['Mathematics', 'Statistics', 'Economics'], relatedMajors: ['Finance', 'Economics'] },
          { id: 'eco', name: 'Economics', description: 'Economic theory and policy', careerPaths: ['Economist', 'Policy Analyst', 'Consultant'], keySubjects: ['Economics', 'Mathematics', 'Statistics'], relatedMajors: ['Finance', 'Management'] }
        ],
        requirements: {
          ncea: { rankScore: 280, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Mathematics'], ueRequired: true },
          ib: { minimumPoints: 36, hlSubjects: ['Mathematics'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 140, aLevels: ['Mathematics'], asLevels: [], minimumGrades: { 'Mathematics': 'A' } },
          atar: 95
        },
        careerOutcomes: ['Finance Professional', 'Consultant', 'Executive'],
        salaryRange: { entry: '$60,000', mid: '$100,000', senior: '$200,000+' }
      }
    ],
    scholarships: [
      { name: 'Melbourne Chancellor\'s Scholarship', value: '$60,000 over 3 years', eligibility: 'Exceptional academic achievement' },
      { name: 'Melbourne National Merit Scholarship', value: '$10,000', eligibility: 'High achievers' }
    ],
    applicationDeadlines: { domestic: 'December 20', international: 'November 30' }
  },
  {
    id: 'anu',
    name: 'Australian National University',
    shortName: 'ANU',
    country: 'AU',
    location: 'Canberra',
    state: 'ACT',
    qsRank: 30,
    qsRankDisplay: '#30',
    website: 'https://www.anu.edu.au',
    color: 'amber',
    logoInitials: 'ANU',
    founded: 1946,
    studentCount: 25000,
    internationalStudentPercentage: 35,
    strengths: ['Politics', 'International Relations', 'Science', 'Economics', 'Law'],
    campuses: ['Acton Campus'],
    faculties: [
      { id: 'arts', name: 'College of Arts and Social Sciences', description: 'Humanities programs', degrees: ['ba-anu'] },
      { id: 'bus', name: 'College of Business and Economics', description: 'Business programs', degrees: ['bcom-anu'] },
      { id: 'sci', name: 'College of Science', description: 'Science programs', degrees: ['bsc-anu'] }
    ],
    degrees: [
      {
        id: 'bppe',
        name: 'Bachelor of Philosophy, Politics and Economics',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'arts',
        description: 'Premier interdisciplinary degree',
        majors: [
          { id: 'ppe', name: 'Philosophy, Politics and Economics', description: 'Interdisciplinary study', careerPaths: ['Policy Advisor', 'Diplomat', 'Consultant'], keySubjects: ['Philosophy', 'Politics', 'Economics'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 290, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 38, hlSubjects: [], slSubjects: [], minimumHLScore: 6 },
          cambridge: { ucasPoints: 144, aLevels: [], asLevels: [], minimumGrades: {} },
          atar: 97
        },
        careerOutcomes: ['Policy Analyst', 'Diplomat', 'Political Advisor'],
        salaryRange: { entry: '$65,000', mid: '$110,000', senior: '$200,000+' }
      }
    ],
    scholarships: [
      { name: 'ANU Chancellor\'s International Scholarship', value: '$25,000/year', eligibility: 'International students with exceptional academic records' }
    ],
    applicationDeadlines: { domestic: 'December 18', international: 'December 15' }
  },
  {
    id: 'sydney',
    name: 'University of Sydney',
    shortName: 'Sydney',
    country: 'AU',
    location: 'Sydney',
    state: 'NSW',
    qsRank: 18,
    qsRankDisplay: '#18',
    website: 'https://www.sydney.edu.au',
    color: 'rose',
    logoInitials: 'USYD',
    founded: 1850,
    studentCount: 70000,
    internationalStudentPercentage: 40,
    strengths: ['Medicine', 'Law', 'Engineering', 'Business', 'Veterinary Science'],
    campuses: ['Camperdown/Darlington', 'Sydney CBD', 'Camden'],
    faculties: [
      { id: 'med', name: 'Faculty of Medicine and Health', description: 'Medical programs', degrees: ['bmed-syd'] },
      { id: 'eng', name: 'Faculty of Engineering', description: 'Engineering programs', degrees: ['be-syd'] },
      { id: 'bus', name: 'Business School', description: 'Business education', degrees: ['bcom-syd'] }
    ],
    degrees: [
      {
        id: 'be-syd',
        name: 'Bachelor of Engineering Honours',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'eng',
        description: 'Professional engineering degree',
        majors: [
          { id: 'aero', name: 'Aeronautical Engineering', description: 'Aircraft and spacecraft design', careerPaths: ['Aerospace Engineer', 'Systems Engineer'], keySubjects: ['Physics', 'Mathematics', 'Mechanics'], relatedMajors: ['Mechanical', 'Mechatronic'] },
          { id: 'soft', name: 'Software Engineering', description: 'Software development', careerPaths: ['Software Engineer', 'Tech Lead'], keySubjects: ['Programming', 'Mathematics', 'Algorithms'], relatedMajors: ['Computer Science'] },
          { id: 'biomed', name: 'Biomedical Engineering', description: 'Medical device engineering', careerPaths: ['Biomedical Engineer', 'Medical Device Designer'], keySubjects: ['Biology', 'Engineering', 'Chemistry'], relatedMajors: ['Electrical', 'Chemical'] }
        ],
        requirements: {
          ncea: { rankScore: 280, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Calculus', 'Physics'], ueRequired: true },
          ib: { minimumPoints: 36, hlSubjects: ['Mathematics', 'Physics'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 140, aLevels: ['Mathematics', 'Physics'], asLevels: [], minimumGrades: { 'Mathematics': 'A', 'Physics': 'B' } },
          atar: 95
        },
        careerOutcomes: ['Professional Engineer', 'Technical Leader'],
        salaryRange: { entry: '$70,000', mid: '$110,000', senior: '$180,000' }
      }
    ],
    scholarships: [
      { name: 'Sydney Scholars Award', value: '$40,000', eligibility: 'Outstanding academic achievement' }
    ],
    applicationDeadlines: { domestic: 'January 31', international: 'December 1' }
  },
  {
    id: 'uq',
    name: 'University of Queensland',
    shortName: 'UQ',
    country: 'AU',
    location: 'Brisbane',
    state: 'Queensland',
    qsRank: 40,
    qsRankDisplay: '#40',
    website: 'https://www.uq.edu.au',
    color: 'blue',
    logoInitials: 'UQ',
    founded: 1909,
    studentCount: 54000,
    internationalStudentPercentage: 30,
    strengths: ['Agriculture', 'Mining', 'Sports Science', 'Biological Sciences', 'Psychology'],
    campuses: ['St Lucia', 'Gatton', 'Herston'],
    faculties: [
      { id: 'sci', name: 'Faculty of Science', description: 'Science programs', degrees: ['bsc-uq'] },
      { id: 'health', name: 'Faculty of Health and Behavioural Sciences', description: 'Health programs', degrees: ['bhsc-uq'] }
    ],
    degrees: [
      {
        id: 'bsc-uq',
        name: 'Bachelor of Science',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'sci',
        description: 'Science degree with various specializations',
        majors: [
          { id: 'marine', name: 'Marine Science', description: 'Ocean and marine ecosystems', careerPaths: ['Marine Biologist', 'Environmental Scientist'], keySubjects: ['Biology', 'Chemistry', 'Environmental Science'], relatedMajors: ['Environmental Science', 'Zoology'] },
          { id: 'bio', name: 'Biomedical Science', description: 'Medical research foundations', careerPaths: ['Research Scientist', 'Medical Researcher'], keySubjects: ['Biology', 'Chemistry', 'Genetics'], relatedMajors: ['Genetics', 'Microbiology'] }
        ],
        requirements: {
          ncea: { rankScore: 200, literacyCredits: 10, numeracyCredits: 10, specificSubjects: [], ueRequired: true },
          ib: { minimumPoints: 28, hlSubjects: [], slSubjects: [], minimumHLScore: 4 },
          cambridge: { ucasPoints: 96, aLevels: [], asLevels: [], minimumGrades: {} },
          atar: 82
        },
        careerOutcomes: ['Scientist', 'Researcher', 'Technical Specialist'],
        salaryRange: { entry: '$55,000', mid: '$85,000', senior: '$130,000' }
      }
    ],
    scholarships: [
      { name: 'UQ Excellence Scholarship', value: '$12,000', eligibility: 'High academic achievers' }
    ],
    applicationDeadlines: { domestic: 'January 15', international: 'November 30' }
  },
  {
    id: 'unsw',
    name: 'University of New South Wales',
    shortName: 'UNSW',
    country: 'AU',
    location: 'Sydney',
    state: 'NSW',
    qsRank: 19,
    qsRankDisplay: '#19',
    website: 'https://www.unsw.edu.au',
    color: 'amber',
    logoInitials: 'UNSW',
    founded: 1949,
    studentCount: 63000,
    internationalStudentPercentage: 38,
    strengths: ['Engineering', 'Quantum Computing', 'Actuarial Science', 'Law', 'Business'],
    campuses: ['Kensington', 'Paddington', 'Canberra'],
    faculties: [
      { id: 'eng', name: 'Faculty of Engineering', description: 'Leading engineering school', degrees: ['be-unsw'] },
      { id: 'sci', name: 'Faculty of Science', description: 'Science programs', degrees: ['bsc-unsw'] },
      { id: 'bus', name: 'Business School', description: 'Business education', degrees: ['bcom-unsw'] }
    ],
    degrees: [
      {
        id: 'bsc-unsw',
        name: 'Bachelor of Computer Science',
        type: 'Undergraduate',
        duration: '3 years',
        facultyId: 'sci',
        description: 'Computer science degree',
        majors: [
          { id: 'ai', name: 'Artificial Intelligence', description: 'Machine learning and AI', careerPaths: ['AI Engineer', 'ML Researcher', 'Data Scientist'], keySubjects: ['Programming', 'Mathematics', 'Statistics'], relatedMajors: ['Data Science', 'Computer Science'] },
          { id: 'cyber', name: 'Security Engineering', description: 'Cybersecurity', careerPaths: ['Security Engineer', 'Penetration Tester'], keySubjects: ['Security', 'Networks', 'Programming'], relatedMajors: ['Computer Science', 'Networks'] }
        ],
        requirements: {
          ncea: { rankScore: 280, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Mathematics'], ueRequired: true },
          ib: { minimumPoints: 38, hlSubjects: ['Mathematics'], slSubjects: [], minimumHLScore: 6 },
          cambridge: { ucasPoints: 144, aLevels: ['Mathematics'], asLevels: [], minimumGrades: { 'Mathematics': 'A' } },
          atar: 96
        },
        careerOutcomes: ['Software Engineer', 'AI Researcher', 'Tech Lead'],
        salaryRange: { entry: '$75,000', mid: '$120,000', senior: '$200,000+' }
      }
    ],
    scholarships: [
      { name: 'UNSW Academic Excellence Award', value: '$10,000', eligibility: 'Outstanding academic performance' }
    ],
    applicationDeadlines: { domestic: 'December 31', international: 'November 30' }
  },
  {
    id: 'monash',
    name: 'Monash University',
    shortName: 'Monash',
    country: 'AU',
    location: 'Melbourne',
    state: 'Victoria',
    qsRank: 37,
    qsRankDisplay: '#37',
    website: 'https://www.monash.edu',
    color: 'slate',
    logoInitials: 'Monash',
    founded: 1958,
    studentCount: 86000,
    internationalStudentPercentage: 35,
    strengths: ['Pharmacy', 'Education', 'Engineering', 'Medicine', 'IT'],
    campuses: ['Clayton', 'Caulfield', 'Parkville', 'Peninsula'],
    faculties: [
      { id: 'pharm', name: 'Faculty of Pharmacy and Pharmaceutical Sciences', description: 'Pharmacy programs', degrees: ['bpharm'] },
      { id: 'it', name: 'Faculty of Information Technology', description: 'IT programs', degrees: ['bit'] }
    ],
    degrees: [
      {
        id: 'bpharm',
        name: 'Bachelor of Pharmacy (Honours)',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'pharm',
        description: 'Professional pharmacy degree',
        majors: [
          { id: 'pharm', name: 'Pharmacy', description: 'Pharmaceutical practice', careerPaths: ['Pharmacist', 'Clinical Pharmacist', 'Pharmaceutical Scientist'], keySubjects: ['Chemistry', 'Biology', 'Pharmacology'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 260, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Chemistry', 'Mathematics'], ueRequired: true },
          ib: { minimumPoints: 34, hlSubjects: ['Chemistry'], slSubjects: ['Mathematics'], minimumHLScore: 5 },
          cambridge: { ucasPoints: 128, aLevels: ['Chemistry'], asLevels: ['Mathematics'], minimumGrades: { 'Chemistry': 'B' } },
          atar: 91
        },
        careerOutcomes: ['Pharmacist', 'Clinical Specialist', 'Researcher'],
        salaryRange: { entry: '$70,000', mid: '$95,000', senior: '$140,000' }
      }
    ],
    scholarships: [
      { name: 'Monash International Merit Scholarship', value: '$10,000/year', eligibility: 'International students with excellent grades' }
    ],
    applicationDeadlines: { domestic: 'December 31', international: 'November 15' }
  },
  {
    id: 'uwa',
    name: 'University of Western Australia',
    shortName: 'UWA',
    country: 'AU',
    location: 'Perth',
    state: 'Western Australia',
    qsRank: 77,
    qsRankDisplay: '#77',
    website: 'https://www.uwa.edu.au',
    color: 'blue',
    logoInitials: 'UWA',
    founded: 1911,
    studentCount: 25000,
    internationalStudentPercentage: 30,
    strengths: ['Mining Engineering', 'Agriculture', 'Marine Science', 'Psychology'],
    campuses: ['Crawley', 'Claremont', 'Albany'],
    faculties: [
      { id: 'eng', name: 'Faculty of Engineering and Mathematical Sciences', description: 'Engineering programs', degrees: ['be-uwa'] },
      { id: 'sci', name: 'Faculty of Science', description: 'Science programs', degrees: ['bsc-uwa'] }
    ],
    degrees: [
      {
        id: 'be-uwa',
        name: 'Bachelor of Engineering (Honours)',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'eng',
        description: 'Engineering with mining focus',
        majors: [
          { id: 'mining', name: 'Mining Engineering', description: 'Resource extraction', careerPaths: ['Mining Engineer', 'Project Manager'], keySubjects: ['Geology', 'Engineering', 'Mathematics'], relatedMajors: ['Civil', 'Environmental'] },
          { id: 'enviro', name: 'Environmental Engineering', description: 'Environmental protection', careerPaths: ['Environmental Engineer', 'Sustainability Manager'], keySubjects: ['Chemistry', 'Biology', 'Engineering'], relatedMajors: ['Civil', 'Chemical'] }
        ],
        requirements: {
          ncea: { rankScore: 260, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Calculus', 'Physics'], ueRequired: true },
          ib: { minimumPoints: 33, hlSubjects: ['Mathematics', 'Physics'], slSubjects: [], minimumHLScore: 5 },
          cambridge: { ucasPoints: 120, aLevels: ['Mathematics', 'Physics'], asLevels: [], minimumGrades: { 'Mathematics': 'B', 'Physics': 'B' } },
          atar: 90
        },
        careerOutcomes: ['Mining Engineer', 'Environmental Consultant'],
        salaryRange: { entry: '$80,000', mid: '$130,000', senior: '$200,000+' }
      }
    ],
    scholarships: [
      { name: 'UWA Global Excellence Scholarship', value: 'Up to full tuition', eligibility: 'International high achievers' }
    ],
    applicationDeadlines: { domestic: 'January 15', international: 'December 1' }
  },
  {
    id: 'adelaide',
    name: 'University of Adelaide',
    shortName: 'Adelaide',
    country: 'AU',
    location: 'Adelaide',
    state: 'South Australia',
    qsRank: 89,
    qsRankDisplay: '#89',
    website: 'https://www.adelaide.edu.au',
    color: 'rose',
    logoInitials: 'UoA',
    founded: 1874,
    studentCount: 27000,
    internationalStudentPercentage: 30,
    strengths: ['Wine Studies', 'Agriculture', 'Medicine', 'Dentistry', 'Engineering'],
    campuses: ['North Terrace', 'Roseworthy', 'Waite'],
    faculties: [
      { id: 'eng', name: 'Faculty of Engineering, Computer and Mathematical Sciences', description: 'Engineering programs', degrees: ['be-adl'] },
      { id: 'health', name: 'Faculty of Health and Medical Sciences', description: 'Health programs', degrees: ['bmed-adl'] }
    ],
    degrees: [
      {
        id: 'bvit',
        name: 'Bachelor of Viticulture and Oenology',
        type: 'Undergraduate',
        duration: '4 years',
        facultyId: 'eng',
        description: 'Wine science and production',
        majors: [
          { id: 'wine', name: 'Viticulture and Oenology', description: 'Wine making and grape growing', careerPaths: ['Winemaker', 'Viticulturist', 'Wine Consultant'], keySubjects: ['Chemistry', 'Biology', 'Wine Science'], relatedMajors: [] }
        ],
        requirements: {
          ncea: { rankScore: 200, literacyCredits: 10, numeracyCredits: 10, specificSubjects: ['Chemistry'], ueRequired: true },
          ib: { minimumPoints: 28, hlSubjects: ['Chemistry'], slSubjects: [], minimumHLScore: 4 },
          cambridge: { ucasPoints: 96, aLevels: ['Chemistry'], asLevels: [], minimumGrades: { 'Chemistry': 'C' } },
          atar: 80
        },
        careerOutcomes: ['Winemaker', 'Wine Industry Professional'],
        salaryRange: { entry: '$55,000', mid: '$85,000', senior: '$150,000' }
      }
    ],
    scholarships: [
      { name: 'Adelaide International Scholarship', value: '15-50% tuition', eligibility: 'International students' }
    ],
    applicationDeadlines: { domestic: 'January 31', international: 'December 1' }
  }
];

// ============================================================================
// COMBINED DATABASE
// ============================================================================

export const ENHANCED_UNIVERSITY_DB: EnhancedUniversity[] = [...NZ_UNIVERSITIES, ...AU_UNIVERSITIES];

// Helper functions
export const getUniversityById = (id: string): EnhancedUniversity | undefined => {
  return ENHANCED_UNIVERSITY_DB.find(u => u.id === id);
};

export const getUniversitiesByCountry = (country: 'NZ' | 'AU'): EnhancedUniversity[] => {
  return ENHANCED_UNIVERSITY_DB.filter(u => u.country === country);
};

export const searchUniversities = (query: string): EnhancedUniversity[] => {
  const lowerQuery = query.toLowerCase();
  return ENHANCED_UNIVERSITY_DB.filter(u =>
    u.name.toLowerCase().includes(lowerQuery) ||
    u.shortName.toLowerCase().includes(lowerQuery) ||
    u.location.toLowerCase().includes(lowerQuery) ||
    u.strengths.some(s => s.toLowerCase().includes(lowerQuery))
  );
};

export const getUniversitiesByRankRange = (minRank: number, maxRank: number): EnhancedUniversity[] => {
  return ENHANCED_UNIVERSITY_DB.filter(u => u.qsRank >= minRank && u.qsRank <= maxRank);
};

export const getDegreesByName = (degreeName: string): { university: EnhancedUniversity, degree: EnhancedDegree }[] => {
  const results: { university: EnhancedUniversity, degree: EnhancedDegree }[] = [];
  for (const uni of ENHANCED_UNIVERSITY_DB) {
    for (const degree of uni.degrees) {
      if (degree.name.toLowerCase().includes(degreeName.toLowerCase())) {
        results.push({ university: uni, degree });
      }
    }
  }
  return results;
};

export const getMajorsByCareerPath = (career: string): { university: EnhancedUniversity, degree: EnhancedDegree, major: EnhancedMajor }[] => {
  const results: { university: EnhancedUniversity, degree: EnhancedDegree, major: EnhancedMajor }[] = [];
  for (const uni of ENHANCED_UNIVERSITY_DB) {
    for (const degree of uni.degrees) {
      for (const major of degree.majors) {
        if (major.careerPaths.some(c => c.toLowerCase().includes(career.toLowerCase()))) {
          results.push({ university: uni, degree, major });
        }
      }
    }
  }
  return results;
};
