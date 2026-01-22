import { RIASECResults, TahatuResults } from '../types';
import { UNIVERSITY_DB } from './universityData';

// RIASEC to Major Mapping
const RIASEC_TO_MAJORS: Record<string, string[]> = {
  'R': ['Engineering', 'Architecture', 'Agriculture', 'Construction', 'Mechanics'],
  'I': ['Science', 'Medicine', 'Research', 'Mathematics', 'Physics', 'Chemistry'],
  'A': ['Arts', 'Design', 'Media', 'Music', 'Creative Writing', 'Film'],
  'S': ['Education', 'Social Work', 'Psychology', 'Counseling', 'Nursing'],
  'E': ['Business', 'Law', 'Management', 'Marketing', 'Entrepreneurship'],
  'C': ['Accounting', 'Finance', 'Administration', 'Data Analysis', 'Information Systems']
};

// Tahatu categories to career pathways
const TAHATU_TO_CAREERS: Record<string, string[]> = {
  'Technology & Computing': ['Software Engineering', 'Computer Science', 'Information Technology'],
  'Health & Medicine': ['Medicine', 'Nursing', 'Physiotherapy', 'Pharmacy'],
  'Business & Commerce': ['Business Administration', 'Commerce', 'Economics', 'Management'],
  'Arts & Design': ['Fine Arts', 'Graphic Design', 'Architecture', 'Media Studies'],
  'Education & Teaching': ['Education', 'Teaching', 'Early Childhood Education'],
  'Engineering & Construction': ['Civil Engineering', 'Mechanical Engineering', 'Construction'],
  'Science & Research': ['Science', 'Research', 'Laboratory Science'],
  'Social Services': ['Social Work', 'Psychology', 'Counseling'],
  'Law & Justice': ['Law', 'Criminology', 'Justice Studies'],
  'Media & Communications': ['Journalism', 'Communications', 'Media Studies']
};

export const recommendationService = {
  // Get recommended majors based on RIASEC code
  getRecommendedMajors: (riasec: RIASECResults): string[] => {
    const majors: string[] = [];
    const topCodes = riasec.topThree.split('');

    topCodes.forEach(code => {
      const codeMajors = RIASEC_TO_MAJORS[code] || [];
      majors.push(...codeMajors);
    });

    // Remove duplicates
    return [...new Set(majors)];
  },

  // Get recommended universities based on RIASEC and Tahatu
  getRecommendedUniversities: (riasec?: RIASECResults, tahatu?: TahatuResults): string[] => {
    const universities: string[] = [];

    // Get majors from RIASEC
    if (riasec) {
      const majors = recommendationService.getRecommendedMajors(riasec);
      
      // Find universities that offer these majors
      UNIVERSITY_DB.forEach(uni => {
        uni.degrees.forEach(degree => {
          degree.majors.forEach(major => {
            if (majors.some(m => major.name.toLowerCase().includes(m.toLowerCase()))) {
              if (!universities.includes(uni.name)) {
                universities.push(uni.name);
              }
            }
          });
        });
      });
    }

    // Add universities based on Tahatu interests
    if (tahatu) {
      tahatu.careerPathways.forEach(pathway => {
        const careers = TAHATU_TO_CAREERS[pathway] || [];
        careers.forEach(career => {
          UNIVERSITY_DB.forEach(uni => {
            uni.degrees.forEach(degree => {
              degree.majors.forEach(major => {
                if (major.name.toLowerCase().includes(career.toLowerCase())) {
                  if (!universities.includes(uni.name)) {
                    universities.push(uni.name);
                  }
                }
              });
            });
          });
        });
      });
    }

    return universities.slice(0, 5); // Return top 5
  },

  // Get career matches
  getCareerMatches: (riasec?: RIASECResults, tahatu?: TahatuResults): string[] => {
    const careers: string[] = [];

    if (riasec) {
      const topCodes = riasec.topThree.split('');
      topCodes.forEach(code => {
        const codeMajors = RIASEC_TO_MAJORS[code] || [];
        careers.push(...codeMajors);
      });
    }

    if (tahatu) {
      tahatu.careerPathways.forEach(pathway => {
        const pathwayCareers = TAHATU_TO_CAREERS[pathway] || [];
        careers.push(...pathwayCareers);
      });
    }

    return [...new Set(careers)].slice(0, 10);
  },

  // Generate AI recommendations reasoning
  generateReasoning: (riasec?: RIASECResults, tahatu?: TahatuResults): string => {
    let reasoning = 'Based on your assessment results, ';

    if (riasec) {
      const topCodes = riasec.topThree.split('');
      const codeNames: Record<string, string> = {
        'R': 'Realistic',
        'I': 'Investigative',
        'A': 'Artistic',
        'S': 'Social',
        'E': 'Enterprising',
        'C': 'Conventional'
      };
      reasoning += `your top Holland codes are ${topCodes.map(c => codeNames[c]).join(', ')}, `;
    }

    if (tahatu) {
      reasoning += `and your primary interests align with ${tahatu.topInterests.join(', ')}. `;
    }

    reasoning += 'This suggests you would excel in careers that combine these interests and personality traits.';

    return reasoning;
  }
};
