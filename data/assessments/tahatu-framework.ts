/**
 * NZ Vocational Pathways Framework
 *
 * The six Vocational Pathways (Construction & Infrastructure, Manufacturing &
 * Technology, Primary Industries, Services Industries, Social & Community
 * Services, and Creative Industries) are a Ministry of Education / NZQA
 * framework that groups NCEA learning and careers into broad industry sectors.
 *
 * NOTE: This is distinct from "Tahatū" (tahatu.govt.nz), the Tertiary Education
 * Commission's separate career-exploration tool. The two are often conflated;
 * this module implements the Vocational Pathways framework, not the Tahatū tool.
 *
 * This implementation provides the framework structure, assessment questions,
 * and mapping to NZ education pathways and career outcomes.
 *
 * Source: Ministry of Education / NZQA Vocational Pathways
 * (youthguarantee.education.govt.nz)
 */

// ============================================================================
// Vocational Pathways (6 Key Pathways in NZ)
// ============================================================================

export interface VocationalPathway {
  id: string;
  name: string;
  maoriName: string;
  description: string;
  color: string;
  icon: string;
  industries: string[];
  exampleCareers: Career[];
  keySkills: string[];
  relatedSubjects: string[];
  growthOutlook: 'high' | 'medium' | 'stable' | 'declining';
  averageSalaryNZD: {
    entry: number;
    mid: number;
    senior: number;
  };
}

export interface Career {
  title: string;
  maoriTitle?: string;
  description: string;
  pathway: string;
  educationLevel: EducationLevel;
  salaryRange: {
    min: number;
    max: number;
  };
  demandLevel: 'critical' | 'high' | 'medium' | 'low';
  skillsRequired: string[];
  nzqaLevel: number;
  registrationRequired?: string;
  typicalEmployers: string[];
}

export type EducationLevel =
  | 'secondary'
  | 'certificate'
  | 'diploma'
  | 'degree'
  | 'postgraduate'
  | 'doctorate';

export const VOCATIONAL_PATHWAYS: VocationalPathway[] = [
  {
    id: 'construction-infrastructure',
    name: 'Construction and Infrastructure',
    maoriName: 'Hanga Whare me ngā Hanganga',
    description: 'Build and maintain New Zealand\'s buildings, roads, and essential infrastructure. From residential homes to major infrastructure projects.',
    color: '#f59e0b',
    icon: 'HardHat',
    industries: [
      'Residential construction',
      'Commercial construction',
      'Civil engineering',
      'Infrastructure development',
      'Architecture',
      'Project management',
    ],
    exampleCareers: [
      {
        title: 'Civil Engineer',
        description: 'Design and oversee construction of infrastructure like roads, bridges, and water systems',
        pathway: 'construction-infrastructure',
        educationLevel: 'degree',
        salaryRange: { min: 65000, max: 130000 },
        demandLevel: 'high',
        skillsRequired: ['Mathematics', 'Physics', 'Problem-solving', 'Project management', 'CAD software'],
        nzqaLevel: 7,
        registrationRequired: 'CPEng (Chartered Professional Engineer)',
        typicalEmployers: ['NZTA', 'City councils', 'Engineering consultancies', 'Construction companies'],
      },
      {
        title: 'Registered Architect',
        description: 'Design buildings and spaces that are functional, safe, and aesthetically pleasing',
        pathway: 'construction-infrastructure',
        educationLevel: 'degree',
        salaryRange: { min: 60000, max: 150000 },
        demandLevel: 'medium',
        skillsRequired: ['Design', 'Creativity', 'Technical drawing', 'Building codes', 'Communication'],
        nzqaLevel: 7,
        registrationRequired: 'NZRAB Registration',
        typicalEmployers: ['Architecture firms', 'Design consultancies', 'Property developers'],
      },
      {
        title: 'Carpenter',
        description: 'Build and repair building frameworks and structures using wood and other materials',
        pathway: 'construction-infrastructure',
        educationLevel: 'certificate',
        salaryRange: { min: 50000, max: 85000 },
        demandLevel: 'critical',
        skillsRequired: ['Physical fitness', 'Mathematics', 'Blueprint reading', 'Hand tools', 'Safety'],
        nzqaLevel: 4,
        typicalEmployers: ['Construction companies', 'Self-employed', 'House builders'],
      },
      {
        title: 'Electrician',
        description: 'Install, maintain, and repair electrical systems in buildings and infrastructure',
        pathway: 'construction-infrastructure',
        educationLevel: 'certificate',
        salaryRange: { min: 55000, max: 95000 },
        demandLevel: 'critical',
        skillsRequired: ['Electrical theory', 'Problem-solving', 'Safety awareness', 'Mathematics', 'Attention to detail'],
        nzqaLevel: 4,
        registrationRequired: 'Electrical Workers Registration Board',
        typicalEmployers: ['Electrical contractors', 'Construction companies', 'Self-employed'],
      },
      {
        title: 'Project Manager (Construction)',
        description: 'Plan, execute, and oversee construction projects from start to finish',
        pathway: 'construction-infrastructure',
        educationLevel: 'degree',
        salaryRange: { min: 80000, max: 180000 },
        demandLevel: 'high',
        skillsRequired: ['Leadership', 'Budgeting', 'Scheduling', 'Communication', 'Risk management'],
        nzqaLevel: 6,
        typicalEmployers: ['Construction companies', 'Property developers', 'Consultancies'],
      },
    ],
    keySkills: [
      'Technical drawing and CAD',
      'Mathematics and measurement',
      'Physical fitness',
      'Problem-solving',
      'Safety awareness',
      'Project planning',
    ],
    relatedSubjects: ['Mathematics', 'Physics', 'Technology', 'Graphics', 'Design'],
    growthOutlook: 'high',
    averageSalaryNZD: { entry: 50000, mid: 75000, senior: 120000 },
  },
  {
    id: 'manufacturing-technology',
    name: 'Manufacturing and Technology',
    maoriName: 'Hanga Rawa me te Hangarau',
    description: 'Create and produce goods using advanced manufacturing techniques, automation, and cutting-edge technology.',
    color: '#2f785a',
    icon: 'Cpu',
    industries: [
      'Advanced manufacturing',
      'Food and beverage production',
      'Tech product development',
      'Automation and robotics',
      'Quality assurance',
      'Research and development',
    ],
    exampleCareers: [
      {
        title: 'Software Developer',
        description: 'Design, develop, and maintain software applications and systems',
        pathway: 'manufacturing-technology',
        educationLevel: 'degree',
        salaryRange: { min: 65000, max: 150000 },
        demandLevel: 'critical',
        skillsRequired: ['Programming', 'Problem-solving', 'Algorithms', 'Teamwork', 'Continuous learning'],
        nzqaLevel: 7,
        typicalEmployers: ['Tech companies', 'Banks', 'Government', 'Startups'],
      },
      {
        title: 'Data Scientist',
        description: 'Analyze complex data to help organizations make better decisions',
        pathway: 'manufacturing-technology',
        educationLevel: 'degree',
        salaryRange: { min: 80000, max: 180000 },
        demandLevel: 'critical',
        skillsRequired: ['Statistics', 'Machine learning', 'Python/R', 'Communication', 'Business acumen'],
        nzqaLevel: 7,
        typicalEmployers: ['Tech companies', 'Banks', 'Consulting firms', 'Research institutes'],
      },
      {
        title: 'Mechanical Engineer',
        description: 'Design, develop, and test mechanical devices and systems',
        pathway: 'manufacturing-technology',
        educationLevel: 'degree',
        salaryRange: { min: 60000, max: 120000 },
        demandLevel: 'high',
        skillsRequired: ['CAD', 'Physics', 'Mathematics', 'Problem-solving', 'Creativity'],
        nzqaLevel: 7,
        registrationRequired: 'CPEng optional',
        typicalEmployers: ['Manufacturing companies', 'Engineering consultancies', 'Research labs'],
      },
      {
        title: 'Food Technologist',
        description: 'Develop and improve food products, ensuring quality and safety',
        pathway: 'manufacturing-technology',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 100000 },
        demandLevel: 'medium',
        skillsRequired: ['Food science', 'Chemistry', 'Quality control', 'Innovation', 'Regulations'],
        nzqaLevel: 7,
        typicalEmployers: ['Fonterra', 'Goodman Fielder', 'Food manufacturers', 'Research institutes'],
      },
      {
        title: 'Automation Technician',
        description: 'Install, maintain, and troubleshoot automated manufacturing systems',
        pathway: 'manufacturing-technology',
        educationLevel: 'diploma',
        salaryRange: { min: 60000, max: 95000 },
        demandLevel: 'high',
        skillsRequired: ['Electronics', 'PLC programming', 'Robotics', 'Troubleshooting', 'Safety'],
        nzqaLevel: 5,
        typicalEmployers: ['Manufacturing plants', 'Automation companies', 'Food processors'],
      },
    ],
    keySkills: [
      'Technical and digital literacy',
      'Problem-solving',
      'Data analysis',
      'Quality control',
      'Innovation and creativity',
      'Continuous learning',
    ],
    relatedSubjects: ['Mathematics', 'Physics', 'Digital Technology', 'Chemistry', 'Statistics'],
    growthOutlook: 'high',
    averageSalaryNZD: { entry: 55000, mid: 85000, senior: 140000 },
  },
  {
    id: 'primary-industries',
    name: 'Primary Industries',
    maoriName: 'Ngā Ahumahi Matua',
    description: 'Work with New Zealand\'s land and natural resources in agriculture, forestry, fishing, and environmental management.',
    color: '#22c55e',
    icon: 'Leaf',
    industries: [
      'Agriculture and farming',
      'Horticulture',
      'Viticulture',
      'Forestry',
      'Fishing and aquaculture',
      'Environmental management',
    ],
    exampleCareers: [
      {
        title: 'Agricultural Scientist',
        description: 'Research and develop methods to improve agricultural productivity and sustainability',
        pathway: 'primary-industries',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 110000 },
        demandLevel: 'high',
        skillsRequired: ['Research', 'Biology', 'Data analysis', 'Problem-solving', 'Communication'],
        nzqaLevel: 7,
        typicalEmployers: ['AgResearch', 'Landcare Research', 'Universities', 'Agribusiness'],
      },
      {
        title: 'Farm Manager',
        description: 'Manage all aspects of farm operations including livestock, crops, and staff',
        pathway: 'primary-industries',
        educationLevel: 'diploma',
        salaryRange: { min: 60000, max: 120000 },
        demandLevel: 'high',
        skillsRequired: ['Animal husbandry', 'Business management', 'Problem-solving', 'Physical fitness', 'Technology'],
        nzqaLevel: 5,
        typicalEmployers: ['Dairy farms', 'Sheep/beef farms', 'Corporate farming', 'Agribusiness'],
      },
      {
        title: 'Viticulturist',
        description: 'Manage vineyards and grape production for wine making',
        pathway: 'primary-industries',
        educationLevel: 'degree',
        salaryRange: { min: 50000, max: 100000 },
        demandLevel: 'medium',
        skillsRequired: ['Horticulture', 'Wine science', 'Business', 'Problem-solving', 'Attention to detail'],
        nzqaLevel: 6,
        typicalEmployers: ['Wineries', 'Vineyard management companies', 'Self-employed'],
      },
      {
        title: 'Environmental Scientist',
        description: 'Study and protect the environment, developing solutions to environmental problems',
        pathway: 'primary-industries',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 100000 },
        demandLevel: 'high',
        skillsRequired: ['Research', 'Data analysis', 'Environmental legislation', 'GIS', 'Communication'],
        nzqaLevel: 7,
        typicalEmployers: ['DOC', 'Regional councils', 'Consultancies', 'Research institutes'],
      },
      {
        title: 'Forestry Manager',
        description: 'Plan and oversee forestry operations including planting, harvesting, and sustainability',
        pathway: 'primary-industries',
        educationLevel: 'degree',
        salaryRange: { min: 65000, max: 130000 },
        demandLevel: 'medium',
        skillsRequired: ['Forest science', 'Business management', 'GIS', 'Health and safety', 'Leadership'],
        nzqaLevel: 6,
        typicalEmployers: ['Forestry companies', 'Consultancies', 'Government agencies'],
      },
    ],
    keySkills: [
      'Environmental awareness',
      'Scientific knowledge',
      'Business management',
      'Technology use',
      'Physical capability',
      'Sustainability mindset',
    ],
    relatedSubjects: ['Biology', 'Chemistry', 'Geography', 'Agriculture', 'Environmental Studies'],
    growthOutlook: 'medium',
    averageSalaryNZD: { entry: 45000, mid: 70000, senior: 110000 },
  },
  {
    id: 'services-industries',
    name: 'Services Industries',
    maoriName: 'Ngā Ahumahi Ratonga',
    description: 'Provide essential services to people and businesses, including hospitality, retail, tourism, and customer service.',
    color: '#ec4899',
    icon: 'Users',
    industries: [
      'Hospitality and tourism',
      'Retail and sales',
      'Customer service',
      'Event management',
      'Travel and tourism',
      'Food service',
    ],
    exampleCareers: [
      {
        title: 'Hotel Manager',
        description: 'Oversee all aspects of hotel operations to ensure guest satisfaction',
        pathway: 'services-industries',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 120000 },
        demandLevel: 'medium',
        skillsRequired: ['Leadership', 'Customer service', 'Business management', 'Communication', 'Problem-solving'],
        nzqaLevel: 6,
        typicalEmployers: ['Hotel chains', 'Boutique hotels', 'Resorts'],
      },
      {
        title: 'Chef',
        maoriTitle: 'Kaihanga Kai',
        description: 'Create and prepare food in restaurants, hotels, and other food service establishments',
        pathway: 'services-industries',
        educationLevel: 'certificate',
        salaryRange: { min: 45000, max: 85000 },
        demandLevel: 'high',
        skillsRequired: ['Culinary arts', 'Creativity', 'Time management', 'Food safety', 'Leadership'],
        nzqaLevel: 4,
        typicalEmployers: ['Restaurants', 'Hotels', 'Catering companies', 'Self-employed'],
      },
      {
        title: 'Tourism Operator',
        description: 'Design and deliver tourism experiences for domestic and international visitors',
        pathway: 'services-industries',
        educationLevel: 'diploma',
        salaryRange: { min: 45000, max: 90000 },
        demandLevel: 'high',
        skillsRequired: ['Customer service', 'Business skills', 'Cultural knowledge', 'Adventure skills', 'Marketing'],
        nzqaLevel: 5,
        typicalEmployers: ['Tourism operators', 'Adventure companies', 'Self-employed'],
      },
      {
        title: 'Event Manager',
        description: 'Plan and coordinate events from corporate functions to festivals',
        pathway: 'services-industries',
        educationLevel: 'degree',
        salaryRange: { min: 50000, max: 100000 },
        demandLevel: 'medium',
        skillsRequired: ['Organization', 'Communication', 'Budget management', 'Creativity', 'Problem-solving'],
        nzqaLevel: 6,
        typicalEmployers: ['Event companies', 'Corporate sector', 'Councils', 'Self-employed'],
      },
      {
        title: 'Retail Manager',
        description: 'Manage retail store operations, staff, and sales performance',
        pathway: 'services-industries',
        educationLevel: 'diploma',
        salaryRange: { min: 50000, max: 85000 },
        demandLevel: 'medium',
        skillsRequired: ['Sales', 'Customer service', 'Team leadership', 'Inventory management', 'Business acumen'],
        nzqaLevel: 5,
        typicalEmployers: ['Retail chains', 'Boutique stores', 'Department stores'],
      },
    ],
    keySkills: [
      'Customer service excellence',
      'Communication',
      'Cultural competency',
      'Problem-solving',
      'Teamwork',
      'Adaptability',
    ],
    relatedSubjects: ['English', 'Business Studies', 'Food Technology', 'Languages', 'Tourism'],
    growthOutlook: 'medium',
    averageSalaryNZD: { entry: 42000, mid: 60000, senior: 95000 },
  },
  {
    id: 'social-community',
    name: 'Social and Community Services',
    maoriName: 'Ngā Ratonga Hapori',
    description: 'Support and care for people in the community through health, education, social work, and community development.',
    color: '#c9a227',
    icon: 'Heart',
    industries: [
      'Healthcare',
      'Education',
      'Social work',
      'Community development',
      'Aged care',
      'Disability support',
    ],
    exampleCareers: [
      {
        title: 'Registered Nurse',
        maoriTitle: 'Nēhi Rēhita',
        description: 'Provide nursing care to patients in hospitals, clinics, and community settings',
        pathway: 'social-community',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 95000 },
        demandLevel: 'critical',
        skillsRequired: ['Medical knowledge', 'Compassion', 'Communication', 'Critical thinking', 'Stamina'],
        nzqaLevel: 7,
        registrationRequired: 'Nursing Council of NZ',
        typicalEmployers: ['DHBs', 'Private hospitals', 'Aged care', 'Community health'],
      },
      {
        title: 'Teacher (Secondary)',
        maoriTitle: 'Kaiako',
        description: 'Educate and inspire secondary school students in specialist subjects',
        pathway: 'social-community',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 95000 },
        demandLevel: 'high',
        skillsRequired: ['Subject expertise', 'Communication', 'Patience', 'Creativity', 'Classroom management'],
        nzqaLevel: 7,
        registrationRequired: 'Teaching Council of Aotearoa NZ',
        typicalEmployers: ['State schools', 'Private schools', 'International schools'],
      },
      {
        title: 'Social Worker',
        maoriTitle: 'Kaimahi Tokanga',
        description: 'Help individuals, families, and communities overcome challenges and improve wellbeing',
        pathway: 'social-community',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 90000 },
        demandLevel: 'high',
        skillsRequired: ['Empathy', 'Communication', 'Problem-solving', 'Cultural competency', 'Resilience'],
        nzqaLevel: 7,
        registrationRequired: 'Social Workers Registration Board',
        typicalEmployers: ['Oranga Tamariki', 'NGOs', 'DHBs', 'Community organizations'],
      },
      {
        title: 'Counselor/Psychologist',
        description: 'Provide mental health support and therapy to individuals and groups',
        pathway: 'social-community',
        educationLevel: 'postgraduate',
        salaryRange: { min: 60000, max: 130000 },
        demandLevel: 'high',
        skillsRequired: ['Psychology', 'Active listening', 'Empathy', 'Critical thinking', 'Ethics'],
        nzqaLevel: 8,
        registrationRequired: 'NZ Psychologists Board',
        typicalEmployers: ['DHBs', 'Private practice', 'Schools', 'Community organizations'],
      },
      {
        title: 'Occupational Therapist',
        description: 'Help people develop, recover, or maintain daily living and work skills',
        pathway: 'social-community',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 95000 },
        demandLevel: 'high',
        skillsRequired: ['Assessment skills', 'Creativity', 'Patience', 'Communication', 'Problem-solving'],
        nzqaLevel: 7,
        registrationRequired: 'Occupational Therapy Board of NZ',
        typicalEmployers: ['DHBs', 'ACC', 'Private practice', 'Schools'],
      },
    ],
    keySkills: [
      'Empathy and compassion',
      'Communication',
      'Cultural competency',
      'Problem-solving',
      'Resilience',
      'Collaboration',
    ],
    relatedSubjects: ['Health Education', 'Biology', 'Psychology', 'Social Studies', 'Te Reo Māori'],
    growthOutlook: 'high',
    averageSalaryNZD: { entry: 50000, mid: 70000, senior: 100000 },
  },
  {
    id: 'creative-industries',
    name: 'Creative Industries',
    maoriName: 'Ngā Ahumahi Auaha',
    description: 'Express creativity through arts, design, media, and entertainment to inspire, inform, and entertain.',
    color: '#f43f5e',
    icon: 'Palette',
    industries: [
      'Film and television',
      'Graphic design',
      'Music and performing arts',
      'Digital media',
      'Advertising and marketing',
      'Game development',
    ],
    exampleCareers: [
      {
        title: 'Graphic Designer',
        description: 'Create visual content for print, digital, and multimedia platforms',
        pathway: 'creative-industries',
        educationLevel: 'degree',
        salaryRange: { min: 45000, max: 90000 },
        demandLevel: 'medium',
        skillsRequired: ['Design software', 'Creativity', 'Typography', 'Color theory', 'Communication'],
        nzqaLevel: 6,
        typicalEmployers: ['Design agencies', 'Marketing firms', 'In-house teams', 'Freelance'],
      },
      {
        title: 'Film/Video Producer',
        description: 'Oversee film and video production from concept to final product',
        pathway: 'creative-industries',
        educationLevel: 'degree',
        salaryRange: { min: 50000, max: 120000 },
        demandLevel: 'medium',
        skillsRequired: ['Project management', 'Creativity', 'Budget management', 'Leadership', 'Storytelling'],
        nzqaLevel: 6,
        typicalEmployers: ['Production companies', 'TV networks', 'Advertising agencies', 'Freelance'],
      },
      {
        title: 'UX/UI Designer',
        description: 'Design user interfaces and experiences for digital products',
        pathway: 'creative-industries',
        educationLevel: 'degree',
        salaryRange: { min: 60000, max: 130000 },
        demandLevel: 'high',
        skillsRequired: ['Design thinking', 'Prototyping', 'User research', 'Visual design', 'Collaboration'],
        nzqaLevel: 6,
        typicalEmployers: ['Tech companies', 'Design agencies', 'Banks', 'Startups'],
      },
      {
        title: 'Marketing Manager',
        description: 'Develop and execute marketing strategies to promote products and services',
        pathway: 'creative-industries',
        educationLevel: 'degree',
        salaryRange: { min: 70000, max: 150000 },
        demandLevel: 'medium',
        skillsRequired: ['Strategic thinking', 'Digital marketing', 'Analytics', 'Communication', 'Creativity'],
        nzqaLevel: 7,
        typicalEmployers: ['Corporates', 'Marketing agencies', 'Non-profits', 'Startups'],
      },
      {
        title: 'Game Developer',
        description: 'Design and develop video games for various platforms',
        pathway: 'creative-industries',
        educationLevel: 'degree',
        salaryRange: { min: 55000, max: 120000 },
        demandLevel: 'high',
        skillsRequired: ['Programming', 'Game engines', 'Creativity', '3D modeling', 'Problem-solving'],
        nzqaLevel: 6,
        typicalEmployers: ['Game studios', 'Tech companies', 'Indie developers', 'Freelance'],
      },
    ],
    keySkills: [
      'Creativity and innovation',
      'Technical skills',
      'Communication',
      'Collaboration',
      'Adaptability',
      'Business awareness',
    ],
    relatedSubjects: ['Art', 'Design', 'Media Studies', 'Digital Technology', 'Music', 'Drama'],
    growthOutlook: 'high',
    averageSalaryNZD: { entry: 45000, mid: 70000, senior: 110000 },
  },
];

// ============================================================================
// Tahatū Assessment Questions
// ============================================================================

export interface TahatuQuestion {
  id: string;
  text: string;
  textMaori?: string;
  category: 'interests' | 'skills' | 'values' | 'workstyle';
  pathwayWeights: Record<string, number>;
}

export const TAHATU_QUESTIONS: TahatuQuestion[] = [
  // Interests Questions
  {
    id: 'int-1',
    text: 'I enjoy working with my hands to build or fix things',
    textMaori: 'He pai ki ahau te mahi ki ōku ringaringa ki te hanga, ki te whakatika rānei i ngā mea',
    category: 'interests',
    pathwayWeights: {
      'construction-infrastructure': 5,
      'manufacturing-technology': 3,
      'primary-industries': 3,
    },
  },
  {
    id: 'int-2',
    text: 'I am fascinated by how technology works and want to create digital solutions',
    category: 'interests',
    pathwayWeights: {
      'manufacturing-technology': 5,
      'creative-industries': 3,
    },
  },
  {
    id: 'int-3',
    text: 'I care deeply about the environment and natural resources',
    textMaori: 'He nui taku aroha ki te taiao me ngā rawa taiao',
    category: 'interests',
    pathwayWeights: {
      'primary-industries': 5,
      'social-community': 2,
    },
  },
  {
    id: 'int-4',
    text: 'I enjoy meeting new people and providing excellent service',
    category: 'interests',
    pathwayWeights: {
      'services-industries': 5,
      'social-community': 3,
    },
  },
  {
    id: 'int-5',
    text: 'I want to make a difference by helping others in need',
    textMaori: 'E hiahia ana ahau ki te āwhina i ētahi atu e hiahiatia ana',
    category: 'interests',
    pathwayWeights: {
      'social-community': 5,
      'services-industries': 2,
    },
  },
  {
    id: 'int-6',
    text: 'I love expressing myself through art, design, or creative projects',
    category: 'interests',
    pathwayWeights: {
      'creative-industries': 5,
      'services-industries': 2,
    },
  },
  {
    id: 'int-7',
    text: 'I enjoy analyzing data and solving complex problems',
    category: 'interests',
    pathwayWeights: {
      'manufacturing-technology': 5,
      'construction-infrastructure': 3,
      'primary-industries': 2,
    },
  },
  {
    id: 'int-8',
    text: 'I am interested in food, cooking, or food production',
    category: 'interests',
    pathwayWeights: {
      'services-industries': 4,
      'primary-industries': 4,
      'manufacturing-technology': 2,
    },
  },

  // Skills Questions
  {
    id: 'skill-1',
    text: 'I am good at working in a team and leading others',
    textMaori: 'He pai tōku mahi tahi me ētahi atu, me te ārahi i ētahi atu',
    category: 'skills',
    pathwayWeights: {
      'construction-infrastructure': 3,
      'services-industries': 4,
      'social-community': 4,
      'creative-industries': 3,
    },
  },
  {
    id: 'skill-2',
    text: 'I have strong mathematical and logical thinking abilities',
    category: 'skills',
    pathwayWeights: {
      'manufacturing-technology': 5,
      'construction-infrastructure': 4,
      'primary-industries': 2,
    },
  },
  {
    id: 'skill-3',
    text: 'I am physically fit and enjoy active, hands-on work',
    category: 'skills',
    pathwayWeights: {
      'construction-infrastructure': 5,
      'primary-industries': 5,
      'services-industries': 2,
    },
  },
  {
    id: 'skill-4',
    text: 'I communicate well with others and can explain complex ideas simply',
    textMaori: 'He pai tōku kōrero ki ētahi atu, ka taea hoki e au te whakamārama i ngā whakaaro uaua',
    category: 'skills',
    pathwayWeights: {
      'social-community': 5,
      'services-industries': 4,
      'creative-industries': 3,
    },
  },
  {
    id: 'skill-5',
    text: 'I am creative and can think of new ideas and solutions',
    category: 'skills',
    pathwayWeights: {
      'creative-industries': 5,
      'manufacturing-technology': 3,
      'services-industries': 2,
    },
  },
  {
    id: 'skill-6',
    text: 'I am detail-oriented and precise in my work',
    category: 'skills',
    pathwayWeights: {
      'manufacturing-technology': 4,
      'construction-infrastructure': 4,
      'social-community': 3,
      'primary-industries': 3,
    },
  },
  {
    id: 'skill-7',
    text: 'I am good with computers and learning new technology',
    category: 'skills',
    pathwayWeights: {
      'manufacturing-technology': 5,
      'creative-industries': 4,
      'services-industries': 2,
    },
  },
  {
    id: 'skill-8',
    text: 'I can stay calm under pressure and handle stressful situations',
    textMaori: 'Ka taea e au te noho mārie i raro i te pēhanga, te whakahaere hoki i ngā āhuatanga taumaha',
    category: 'skills',
    pathwayWeights: {
      'social-community': 5,
      'services-industries': 4,
      'construction-infrastructure': 3,
    },
  },

  // Values Questions
  {
    id: 'val-1',
    text: 'Job security and stable income are very important to me',
    category: 'values',
    pathwayWeights: {
      'construction-infrastructure': 4,
      'social-community': 4,
      'manufacturing-technology': 3,
    },
  },
  {
    id: 'val-2',
    text: 'I value work-life balance and flexibility in my career',
    category: 'values',
    pathwayWeights: {
      'creative-industries': 4,
      'manufacturing-technology': 3,
      'services-industries': 2,
    },
  },
  {
    id: 'val-3',
    text: 'Making a positive impact on society motivates me',
    textMaori: 'Ko te whakapai ake i te hapori te mea e whakahihiko ana i ahau',
    category: 'values',
    pathwayWeights: {
      'social-community': 5,
      'primary-industries': 3,
      'creative-industries': 2,
    },
  },
  {
    id: 'val-4',
    text: 'I want to earn a high income and achieve financial success',
    category: 'values',
    pathwayWeights: {
      'construction-infrastructure': 4,
      'manufacturing-technology': 4,
      'services-industries': 3,
      'creative-industries': 3,
    },
  },
  {
    id: 'val-5',
    text: 'Working outdoors and connecting with nature appeals to me',
    textMaori: 'He pai ki ahau te mahi i waho me te hono ki te taiao',
    category: 'values',
    pathwayWeights: {
      'primary-industries': 5,
      'construction-infrastructure': 3,
    },
  },
  {
    id: 'val-6',
    text: 'I value creativity and the freedom to express myself at work',
    category: 'values',
    pathwayWeights: {
      'creative-industries': 5,
      'services-industries': 2,
    },
  },

  // Work Style Questions
  {
    id: 'ws-1',
    text: 'I prefer working independently with minimal supervision',
    category: 'workstyle',
    pathwayWeights: {
      'creative-industries': 4,
      'primary-industries': 3,
      'manufacturing-technology': 3,
    },
  },
  {
    id: 'ws-2',
    text: 'I thrive in fast-paced, dynamic environments',
    category: 'workstyle',
    pathwayWeights: {
      'services-industries': 5,
      'creative-industries': 4,
      'social-community': 3,
    },
  },
  {
    id: 'ws-3',
    text: 'I enjoy working on long-term projects that I can see through to completion',
    textMaori: 'He pai ki ahau te mahi i ngā kaupapa roa ka taea e au te whakaoti',
    category: 'workstyle',
    pathwayWeights: {
      'construction-infrastructure': 5,
      'manufacturing-technology': 4,
      'primary-industries': 3,
    },
  },
  {
    id: 'ws-4',
    text: 'I like variety in my work and dislike repetitive tasks',
    category: 'workstyle',
    pathwayWeights: {
      'creative-industries': 4,
      'services-industries': 4,
      'social-community': 3,
    },
  },
  {
    id: 'ws-5',
    text: 'I am comfortable with shift work or non-traditional hours',
    category: 'workstyle',
    pathwayWeights: {
      'services-industries': 4,
      'social-community': 4,
      'primary-industries': 3,
    },
  },
  {
    id: 'ws-6',
    text: 'I prefer structured work with clear procedures and guidelines',
    category: 'workstyle',
    pathwayWeights: {
      'construction-infrastructure': 4,
      'manufacturing-technology': 4,
      'social-community': 3,
    },
  },
];

// ============================================================================
// Assessment Scoring and Interpretation
// ============================================================================

export interface TahatuAssessmentResult {
  pathwayScores: Record<string, number>;
  topPathways: VocationalPathway[];
  careerRecommendations: Career[];
  strengthAreas: string[];
  developmentAreas: string[];
  educationRecommendations: EducationRecommendation[];
}

export interface EducationRecommendation {
  level: EducationLevel;
  qualifications: string[];
  providers: string[];
  duration: string;
}

export function calculateTahatuScores(
  answers: Record<string, number> // questionId -> score (1-5)
): Record<string, number> {
  const pathwayScores: Record<string, number> = {
    'construction-infrastructure': 0,
    'manufacturing-technology': 0,
    'primary-industries': 0,
    'services-industries': 0,
    'social-community': 0,
    'creative-industries': 0,
  };

  for (const [questionId, answerScore] of Object.entries(answers)) {
    const question = TAHATU_QUESTIONS.find((q) => q.id === questionId);
    if (!question) continue;

    for (const [pathway, weight] of Object.entries(question.pathwayWeights)) {
      // Scale: answer 1-5, weight 1-5
      // Max contribution per question per pathway = 25
      pathwayScores[pathway] += answerScore * weight;
    }
  }

  // Normalize scores to 0-100
  const maxPossibleScore = TAHATU_QUESTIONS.length * 25; // Theoretical max
  const normalizedScores: Record<string, number> = {};

  for (const [pathway, score] of Object.entries(pathwayScores)) {
    normalizedScores[pathway] = Math.round((score / maxPossibleScore) * 100);
  }

  return normalizedScores;
}

export function interpretTahatuResults(
  scores: Record<string, number>
): TahatuAssessmentResult {
  // Sort pathways by score
  const sortedPathways = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([id]) => VOCATIONAL_PATHWAYS.find((p) => p.id === id)!)
    .filter(Boolean);

  const topPathways = sortedPathways.slice(0, 3);

  // Get career recommendations from top pathways
  const careerRecommendations: Career[] = [];
  for (const pathway of topPathways) {
    // Get top 2 careers from each top pathway
    const topCareers = pathway.exampleCareers
      .sort((a, b) => {
        const demandOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return demandOrder[b.demandLevel] - demandOrder[a.demandLevel];
      })
      .slice(0, 2);
    careerRecommendations.push(...topCareers);
  }

  // Identify strength and development areas
  const strengthAreas = topPathways.flatMap((p) => p.keySkills.slice(0, 2));
  const weakestPathway = sortedPathways[sortedPathways.length - 1];
  const developmentAreas = weakestPathway?.keySkills.slice(0, 2) || [];

  // Education recommendations based on top careers
  const educationLevels = new Set(careerRecommendations.map((c) => c.educationLevel));
  const educationRecommendations: EducationRecommendation[] = [];

  if (educationLevels.has('certificate')) {
    educationRecommendations.push({
      level: 'certificate',
      qualifications: ['NZ Certificate Level 3-4', 'Trade qualification', 'Industry certification'],
      providers: ['Polytechnics', 'Industry Training Organisations (ITOs)', 'Private Training Establishments'],
      duration: '1-2 years',
    });
  }

  if (educationLevels.has('diploma')) {
    educationRecommendations.push({
      level: 'diploma',
      qualifications: ['NZ Diploma Level 5-6', 'Associate Degree'],
      providers: ['Polytechnics', 'Wānanga', 'Universities'],
      duration: '2-3 years',
    });
  }

  if (educationLevels.has('degree')) {
    educationRecommendations.push({
      level: 'degree',
      qualifications: ['Bachelor\'s Degree', 'Bachelor with Honours'],
      providers: ['Universities', 'Wānanga'],
      duration: '3-4 years',
    });
  }

  return {
    pathwayScores: scores,
    topPathways,
    careerRecommendations: careerRecommendations.slice(0, 6),
    strengthAreas: [...new Set(strengthAreas)].slice(0, 4),
    developmentAreas: [...new Set(developmentAreas)].slice(0, 2),
    educationRecommendations,
  };
}

// ============================================================================
// NCEA Subject Mapping to Pathways
// ============================================================================

export interface NCEASubjectMapping {
  subject: string;
  pathways: string[];
  importance: 'essential' | 'recommended' | 'useful';
}

export const NCEA_PATHWAY_MAPPING: NCEASubjectMapping[] = [
  // Essential Subjects
  { subject: 'Mathematics', pathways: ['construction-infrastructure', 'manufacturing-technology'], importance: 'essential' },
  { subject: 'Physics', pathways: ['construction-infrastructure', 'manufacturing-technology'], importance: 'essential' },
  { subject: 'Chemistry', pathways: ['manufacturing-technology', 'primary-industries', 'social-community'], importance: 'essential' },
  { subject: 'Biology', pathways: ['primary-industries', 'social-community'], importance: 'essential' },
  { subject: 'English', pathways: ['social-community', 'creative-industries', 'services-industries'], importance: 'essential' },

  // Recommended Subjects
  { subject: 'Digital Technology', pathways: ['manufacturing-technology', 'creative-industries'], importance: 'recommended' },
  { subject: 'Graphics/Design', pathways: ['construction-infrastructure', 'creative-industries'], importance: 'recommended' },
  { subject: 'Technology (Hard Materials)', pathways: ['construction-infrastructure', 'manufacturing-technology'], importance: 'recommended' },
  { subject: 'Agriculture/Horticulture', pathways: ['primary-industries'], importance: 'recommended' },
  { subject: 'Health Education', pathways: ['social-community', 'services-industries'], importance: 'recommended' },
  { subject: 'Business Studies', pathways: ['services-industries', 'creative-industries'], importance: 'recommended' },
  { subject: 'Art/Design', pathways: ['creative-industries'], importance: 'recommended' },
  { subject: 'Media Studies', pathways: ['creative-industries', 'services-industries'], importance: 'recommended' },

  // Useful Subjects
  { subject: 'Te Reo Māori', pathways: ['social-community', 'services-industries', 'primary-industries'], importance: 'useful' },
  { subject: 'Geography', pathways: ['primary-industries', 'construction-infrastructure'], importance: 'useful' },
  { subject: 'Economics', pathways: ['services-industries', 'manufacturing-technology'], importance: 'useful' },
  { subject: 'Psychology', pathways: ['social-community', 'services-industries'], importance: 'useful' },
  { subject: 'Tourism', pathways: ['services-industries'], importance: 'useful' },
  { subject: 'Food Technology', pathways: ['services-industries', 'primary-industries', 'manufacturing-technology'], importance: 'useful' },
];

export function getRecommendedSubjects(topPathways: string[]): NCEASubjectMapping[] {
  return NCEA_PATHWAY_MAPPING
    .filter((mapping) =>
      mapping.pathways.some((p) => topPathways.includes(p))
    )
    .sort((a, b) => {
      const importanceOrder = { essential: 3, recommended: 2, useful: 1 };
      return importanceOrder[b.importance] - importanceOrder[a.importance];
    });
}

// ============================================================================
// Labor Market Data (NZ-specific)
//
// DISCLAIMER: The salary figures and growth forecasts below are ILLUSTRATIVE
// ESTIMATES for guidance only, not official statistics. They are not sourced
// from MBIE/Stats NZ and should not be presented to students as factual
// projections. Replace with cited data before treating as authoritative.
// ============================================================================

export interface LaborMarketOutlook {
  pathway: string;
  currentDemand: 'very-high' | 'high' | 'moderate' | 'low';
  growthForecast2034: number; // percentage
  skillShortages: string[];
  emergingRoles: string[];
  averageSalary2024: number;
  projectedSalary2034: number;
}

export const NZ_LABOR_MARKET_OUTLOOK: LaborMarketOutlook[] = [
  {
    pathway: 'construction-infrastructure',
    currentDemand: 'very-high',
    growthForecast2034: 15,
    skillShortages: ['Civil engineers', 'Project managers', 'Electricians', 'Plumbers', 'Carpenters'],
    emergingRoles: ['BIM Specialist', 'Sustainability Engineer', 'Prefab Construction Manager'],
    averageSalary2024: 75000,
    projectedSalary2034: 92000,
  },
  {
    pathway: 'manufacturing-technology',
    currentDemand: 'very-high',
    growthForecast2034: 25,
    skillShortages: ['Software developers', 'Data scientists', 'Cybersecurity analysts', 'AI/ML engineers'],
    emergingRoles: ['AI Ethics Officer', 'Quantum Computing Specialist', 'Digital Twin Engineer'],
    averageSalary2024: 95000,
    projectedSalary2034: 130000,
  },
  {
    pathway: 'primary-industries',
    currentDemand: 'high',
    growthForecast2034: 8,
    skillShortages: ['Agricultural scientists', 'Farm managers', 'Environmental consultants'],
    emergingRoles: ['Agritech Specialist', 'Carbon Farming Advisor', 'Precision Agriculture Technician'],
    averageSalary2024: 65000,
    projectedSalary2034: 78000,
  },
  {
    pathway: 'services-industries',
    currentDemand: 'high',
    growthForecast2034: 12,
    skillShortages: ['Chefs', 'Hotel managers', 'Tourism operators'],
    emergingRoles: ['Experience Designer', 'Sustainable Tourism Manager', 'Digital Hospitality Specialist'],
    averageSalary2024: 55000,
    projectedSalary2034: 68000,
  },
  {
    pathway: 'social-community',
    currentDemand: 'very-high',
    growthForecast2034: 20,
    skillShortages: ['Registered nurses', 'Teachers', 'Social workers', 'Mental health professionals'],
    emergingRoles: ['Telehealth Coordinator', 'Wellbeing Coach', 'Community Resilience Officer'],
    averageSalary2024: 70000,
    projectedSalary2034: 88000,
  },
  {
    pathway: 'creative-industries',
    currentDemand: 'high',
    growthForecast2034: 18,
    skillShortages: ['UX designers', 'Game developers', 'Content creators'],
    emergingRoles: ['Metaverse Designer', 'AI Art Director', 'Virtual Production Specialist'],
    averageSalary2024: 72000,
    projectedSalary2034: 95000,
  },
];

export function getPathwayOutlook(pathwayId: string): LaborMarketOutlook | undefined {
  return NZ_LABOR_MARKET_OUTLOOK.find((o) => o.pathway === pathwayId);
}
