import { School, CurriculumType } from '../types';

// Top 50 NZ Schools based on Crimson Education Rankings 2025
const SCHOOL_LAST_VERIFIED = '2026-03-01';
const SCHOOL_OPEN_DAY_BY_ID: Record<string, string> = {
  'st-kentigern': 'https://www.saintkentigern.com/open-days',
  'st-cuthberts': 'https://stcuthberts.school.nz/admissions/visit-us-trial/',
  'diocesan-girls': 'https://www.diocesan.school.nz/admissions/visit-us/',
  'kings-college': 'https://www.kingscollege.school.nz/admissions/visit-kings',
  'st-margarets': 'https://stmargarets.school.nz/enrol/',
  'st-andrews': 'https://www.stac.school.nz/enrolments/visit-us/',
  'st-pauls-collegiate': 'https://www.stpauls.school.nz/page/enrolments',
  'st-peters-cambridge': 'https://www.stpeters.school.nz/open-days',
};

export const SCHOOL_DB: School[] = [
  {
    id: 'st-cuthberts',
    name: "Saint Cuthbert's College",
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 1,
    rankingMovement: '-',
    strengths: ['STEM', 'Arts', 'Academic Excellence'],
    website: 'https://www.stcuthberts.school.nz',
    notes: 'Leading IB school with 20% of students achieving IB scores of 40+'
  },
  {
    id: 'acg-parnell',
    name: 'ACG Parnell',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['Cambridge'],
    ranking: 2,
    rankingMovement: '+1',
    strengths: ['Academic Excellence', 'International Recognition', 'Arts'],
    website: 'https://www.acgedu.com/nz/parnell',
    notes: '14 Top-in-the-World and 18 Top-in-New-Zealand awards'
  },
  {
    id: 'kristin-school',
    name: 'Kristin School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 3,
    rankingMovement: '-1',
    strengths: ['STEM', 'Academic Excellence', 'International'],
    website: 'https://www.kristin.school.nz',
    notes: '36% of IB candidates achieve 40+ points'
  },
  {
    id: 'pinehurst-school',
    name: 'Pinehurst School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['Cambridge'],
    ranking: 4,
    rankingMovement: '-',
    strengths: ['Academic Excellence', 'International Recognition'],
    website: 'https://www.pinehurst.school.nz'
  },
  {
    id: 'diocesan-girls',
    name: "Diocesan School for Girls",
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 5,
    rankingMovement: '-',
    strengths: ['Academic Excellence', 'Arts', 'Leadership'],
    website: 'https://www.diocesan.school.nz'
  },
  {
    id: 'rangitoto-college',
    name: 'Rangitoto College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 6,
    rankingMovement: '+1',
    strengths: ['STEM', 'Academic Excellence', 'Diversity'],
    website: 'https://www.rangitoto.school.nz',
    notes: 'Top public school, breaking into top 10 for second year'
  },
  {
    id: 'st-kentigern',
    name: 'Saint Kentigern College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 7,
    rankingMovement: '-1',
    strengths: ['STEM', 'Academic Excellence', 'Sports'],
    website: 'https://www.saintkentigern.com/college',
    notes: 'Senior pathways are NCEA and IB'
  },
  {
    id: 'rangi-ruru',
    name: "Rangi Ruru Girls' School",
    location: 'Christchurch',
    region: 'Canterbury',
    type: 'Private',
    curricula: ['NCEA'],
    ranking: 8,
    rankingMovement: '-',
    strengths: ['Academic Excellence', 'Arts', 'Leadership'],
    website: 'https://www.rangiruru.school.nz'
  },
  {
    id: 'auckland-grammar',
    name: 'Auckland Grammar School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA', 'Cambridge'],
    ranking: 9,
    rankingMovement: '+1',
    strengths: ['STEM', 'Academic Excellence', 'Sports'],
    website: 'https://www.ags.school.nz',
    notes: 'Top public boys school'
  },
  {
    id: 'baradene-college',
    name: 'Baradene College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['NCEA'],
    ranking: 10,
    rankingMovement: '+1',
    strengths: ['STEM', 'Academic Excellence', 'Arts'],
    website: 'https://www.baradene.school.nz'
  },
  {
    id: 'woodford-house',
    name: 'Woodford House',
    location: 'Hastings',
    region: 'Hawke\'s Bay',
    type: 'Private',
    curricula: ['NCEA'],
    ranking: 11,
    rankingMovement: '-2',
    strengths: ['Academic Excellence', 'Arts', 'Boarding'],
    website: 'https://www.woodford.school.nz'
  },
  {
    id: 'samuel-marsden',
    name: 'Samuel Marsden Collegiate',
    location: 'Wellington',
    region: 'Wellington',
    type: 'Private',
    curricula: ['NCEA', 'Cambridge'],
    ranking: 12,
    rankingMovement: '+2',
    strengths: ['Academic Excellence', 'Arts'],
    website: 'https://www.marsden.school.nz'
  },
  {
    id: 'lindisfarne-college',
    name: 'Lindisfarne College',
    location: 'Hastings',
    region: 'Hawke\'s Bay',
    type: 'Private',
    curricula: ['NCEA'],
    ranking: 13,
    rankingMovement: '+4',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.lindisfarne.school.nz'
  },
  {
    id: 'macleans-college',
    name: 'Macleans College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA', 'Cambridge'],
    ranking: 14,
    rankingMovement: '-2',
    strengths: ['STEM', 'Academic Excellence'],
    website: 'https://www.macleans.school.nz'
  },
  {
    id: 'queen-margaret',
    name: 'Queen Margaret College',
    location: 'Wellington',
    region: 'Wellington',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 15,
    rankingMovement: '-2',
    strengths: ['Academic Excellence', 'Arts'],
    website: 'https://www.qmc.school.nz'
  },
  {
    id: 'st-margarets',
    name: "Saint Margaret's College",
    location: 'Christchurch',
    region: 'Canterbury',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 16,
    rankingMovement: '+2',
    strengths: ['Academic Excellence', 'Arts'],
    website: 'https://www.stmargarets.school.nz'
  },
  {
    id: 'st-peters-auckland',
    name: "Saint Peter's College Auckland",
    location: 'Auckland',
    region: 'Auckland',
    type: 'Integrated',
    curricula: ['NCEA', 'Cambridge'],
    ranking: 17,
    rankingMovement: '-1',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.st-peters.school.nz'
  },
  {
    id: 'westlake-boys',
    name: 'Westlake Boys\' High School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 18,
    rankingMovement: '-3',
    strengths: ['STEM', 'Sports', 'Academic Excellence'],
    website: 'https://www.westlake.school.nz'
  },
  {
    id: 'st-andrews',
    name: "Saint Andrew's College",
    location: 'Christchurch',
    region: 'Canterbury',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 19,
    rankingMovement: '-',
    strengths: ['Academic Excellence', 'Sports', 'Arts'],
    website: 'https://www.stac.school.nz'
  },
  {
    id: 'kings-college',
    name: "King's College",
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['NCEA', 'Cambridge'],
    ranking: 20,
    rankingMovement: '+3',
    strengths: ['Academic Excellence', 'Sports', 'Boarding'],
    website: 'https://www.kingscollege.school.nz'
  },
  // Adding more schools to reach comprehensive coverage
  {
    id: 'christs-college',
    name: "Christ's College",
    location: 'Christchurch',
    region: 'Canterbury',
    type: 'Private',
    curricula: ['NCEA'],
    ranking: 21,
    rankingMovement: '-1',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.christscollege.com'
  },
  {
    id: 'carmel-college',
    name: 'Carmel College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 22,
    rankingMovement: '-1',
    strengths: ['Academic Excellence', 'Arts'],
    website: 'https://www.carmel.school.nz'
  },
  {
    id: 'scots-college',
    name: 'Scots College',
    location: 'Wellington',
    region: 'Wellington',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 23,
    rankingMovement: '-1',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.scotscollege.school.nz'
  },
  {
    id: 'iona-college',
    name: 'Iona College',
    location: 'Havelock North',
    region: 'Hawke\'s Bay',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 24,
    rankingMovement: '+7',
    strengths: ['Academic Excellence', 'Arts'],
    website: 'https://www.iona.school.nz'
  },
  {
    id: 'sacred-heart-auckland',
    name: 'Sacred Heart College Auckland',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 25,
    rankingMovement: '-1',
    strengths: ['Academic Excellence'],
    website: 'https://www.sacredheart.school.nz'
  },
  {
    id: 'epsom-girls',
    name: 'Epsom Girls\' Grammar School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 26,
    rankingMovement: '-1',
    strengths: ['STEM', 'Academic Excellence'],
    website: 'https://www.eggs.school.nz'
  },
  {
    id: 'wellington-college',
    name: 'Wellington College',
    location: 'Wellington',
    region: 'Wellington',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 27,
    rankingMovement: '+2',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.wellington-college.school.nz'
  },
  {
    id: 'westlake-girls',
    name: 'Westlake Girls\' High School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 28,
    rankingMovement: '-1',
    strengths: ['STEM', 'Academic Excellence'],
    website: 'https://www.westlakegirls.school.nz'
  },
  {
    id: 'glendowie-college',
    name: 'Glendowie College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA', 'IB'],
    ranking: 29,
    rankingMovement: 'New',
    strengths: ['Academic Excellence'],
    website: 'https://www.glendowiecollege.school.nz'
  },
  {
    id: 'waikato-diocesan',
    name: 'Waikato Diocesan School for Girls',
    location: 'Hamilton',
    region: 'Waikato',
    type: 'Private',
    curricula: ['NCEA'],
    ranking: 30,
    rankingMovement: '-1',
    strengths: ['Academic Excellence', 'Arts'],
    website: 'https://www.waikatodiocesan.school.nz'
  },
  // Additional schools to reach comprehensive coverage
  {
    id: 'st-marys-auckland',
    name: "Saint Mary's College Auckland",
    location: 'Auckland',
    region: 'Auckland',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 31,
    rankingMovement: '-3',
    strengths: ['Academic Excellence'],
    website: 'https://www.stmaryak.school.nz'
  },
  {
    id: 'st-peters-cambridge',
    name: "Saint Peter's School Cambridge",
    location: 'Cambridge',
    region: 'Waikato',
    type: 'Private',
    curricula: ['NCEA', 'IB'],
    ranking: 32,
    rankingMovement: '+4',
    strengths: ['Academic Excellence'],
    website: 'https://www.stpeters.school.nz'
  },
  {
    id: 'sancta-maria',
    name: 'Sancta Maria College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 33,
    rankingMovement: '+3',
    strengths: ['Academic Excellence'],
    website: 'https://www.sanctamaria.school.nz'
  },
  {
    id: 'st-pauls-collegiate',
    name: "Saint Paul's Collegiate School",
    location: 'Hamilton',
    region: 'Waikato',
    type: 'Private',
    curricula: ['NCEA', 'Cambridge'],
    ranking: 34,
    rankingMovement: '-',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.stpauls.school.nz'
  },
  {
    id: 'wellington-girls',
    name: 'Wellington Girls\' College',
    location: 'Wellington',
    region: 'Wellington',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 35,
    rankingMovement: '-2',
    strengths: ['Academic Excellence'],
    website: 'https://www.wgc.school.nz'
  },
  {
    id: 'hutt-international-boys',
    name: 'Hutt International Boys\' School',
    location: 'Lower Hutt',
    region: 'Wellington',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 36,
    rankingMovement: '-4',
    strengths: ['Academic Excellence'],
    website: 'https://www.hibs.school.nz'
  },
  {
    id: 'marist-college',
    name: 'Marist College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 37,
    rankingMovement: '+1',
    strengths: ['Academic Excellence'],
    website: 'https://www.marist.school.nz'
  },
  {
    id: 'takapuna-grammar',
    name: 'Takapuna Grammar School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA', 'IB'],
    ranking: 38,
    rankingMovement: '+1',
    strengths: ['Academic Excellence'],
    website: 'https://www.takapuna.school.nz'
  },
  {
    id: 'mt-albert-grammar',
    name: 'Mt. Albert Grammar School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 39,
    rankingMovement: '-2',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.mags.school.nz'
  },
  {
    id: 'selwyn-college',
    name: 'Selwyn College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 40,
    rankingMovement: '-',
    strengths: ['Academic Excellence'],
    website: 'https://www.selwyn.school.nz'
  },
  {
    id: 'long-bay-college',
    name: 'Long Bay College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 41,
    rankingMovement: '-',
    strengths: ['Academic Excellence'],
    website: 'https://www.longbaycollege.school.nz'
  },
  {
    id: 'botany-downs',
    name: 'Botany Downs Secondary College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 42,
    rankingMovement: '-',
    strengths: ['Academic Excellence'],
    website: 'https://www.bdsc.school.nz'
  },
  {
    id: 'wentworth-college',
    name: 'Wentworth College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['Cambridge'],
    ranking: 43,
    rankingMovement: 'New',
    strengths: ['Academic Excellence'],
    website: 'https://www.wentworth.school.nz'
  },
  {
    id: 'napier-girls',
    name: 'Napier Girls\' High School',
    location: 'Napier',
    region: 'Hawke\'s Bay',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 44,
    rankingMovement: '-2',
    strengths: ['Academic Excellence'],
    website: 'https://www.nghs.school.nz'
  },
  {
    id: 'rosmini-college',
    name: 'Rosmini College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Integrated',
    curricula: ['NCEA'],
    ranking: 45,
    rankingMovement: '-1',
    strengths: ['Academic Excellence'],
    website: 'https://www.rosmini.school.nz'
  },
  {
    id: 'hamilton-boys',
    name: 'Hamilton Boys\' High School',
    location: 'Hamilton',
    region: 'Waikato',
    type: 'Public',
    curricula: ['NCEA', 'Cambridge'],
    ranking: 46,
    rankingMovement: '+1',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.hbhs.school.nz'
  },
  {
    id: 'western-springs',
    name: 'Western Springs College',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 47,
    rankingMovement: '-1',
    strengths: ['Academic Excellence', 'Arts'],
    website: 'https://www.westernsprings.school.nz'
  },
  {
    id: 'dilworth-school',
    name: 'Dilworth School',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['NCEA'],
    ranking: 48,
    rankingMovement: '-3',
    strengths: ['Academic Excellence', 'Boarding'],
    website: 'https://www.dilworth.school.nz'
  },
  {
    id: 'acg-sunderland',
    name: 'ACG Sunderland',
    location: 'Auckland',
    region: 'Auckland',
    type: 'Private',
    curricula: ['Cambridge'],
    ranking: 49,
    rankingMovement: 'New',
    strengths: ['Academic Excellence'],
    website: 'https://www.acgedu.com/nz/sunderland'
  },
  {
    id: 'kings-high',
    name: 'King\'s High School',
    location: 'Dunedin',
    region: 'Otago',
    type: 'Public',
    curricula: ['NCEA'],
    ranking: 50,
    rankingMovement: '-1',
    strengths: ['Academic Excellence', 'Sports'],
    website: 'https://www.kingshigh.school.nz'
  }
].map((school) => ({
  ...school,
  openDay: {
    url: SCHOOL_OPEN_DAY_BY_ID[school.id] || school.website || 'https://www.educationcounts.govt.nz',
    note: 'Check open days, tours, and admissions events on the official site.',
  },
  lastVerified: SCHOOL_LAST_VERIFIED,
  sourceUrl: school.website || 'https://www.educationcounts.govt.nz',
}));

// School database service functions
export const schoolService = {
  /**
   * Get all schools
   */
  getAllSchools: (): School[] => {
    return SCHOOL_DB;
  },

  /**
   * Get school by ID
   */
  getSchoolById: (id: string): School | undefined => {
    return SCHOOL_DB.find(school => school.id === id);
  },

  /**
   * Search schools by name
   */
  searchSchools: (query: string): School[] => {
    const lowerQuery = query.toLowerCase();
    return SCHOOL_DB.filter(school => 
      school.name.toLowerCase().includes(lowerQuery) ||
      school.location.toLowerCase().includes(lowerQuery)
    );
  },

  /**
   * Get schools by curriculum
   */
  getSchoolsByCurriculum: (curriculum: CurriculumType): School[] => {
    return SCHOOL_DB.filter(school => school.curricula.includes(curriculum));
  },

  /**
   * Get schools by region
   */
  getSchoolsByRegion: (region: string): School[] => {
    return SCHOOL_DB.filter(school => school.region === region);
  },

  /**
   * Get top ranked schools
   */
  getTopSchools: (limit: number = 10): School[] => {
    return SCHOOL_DB
      .filter(school => school.ranking !== undefined)
      .sort((a, b) => (a.ranking || 999) - (b.ranking || 999))
      .slice(0, limit);
  },

  /**
   * Find school by name (fuzzy match)
   */
  findSchoolByName: (name: string): School | undefined => {
    const lowerName = name.toLowerCase();
    return SCHOOL_DB.find(school => 
      school.name.toLowerCase() === lowerName ||
      school.name.toLowerCase().includes(lowerName) ||
      lowerName.includes(school.name.toLowerCase())
    );
  }
};
