import React, { useState } from 'react';
import {
  GraduationCap,
  Calculator,
  BookOpen,
  Award,
  Building2,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Target,
  Clock,
  FileText
} from 'lucide-react';

// IB Subject Groups
const IB_SUBJECT_GROUPS = [
  {
    group: 1,
    name: 'Studies in Language and Literature',
    description: 'First language study (e.g., English A, Chinese A)',
    examples: ['English A: Literature', 'English A: Language and Literature', 'Chinese A: Literature'],
    hlAvailable: true,
    slAvailable: true
  },
  {
    group: 2,
    name: 'Language Acquisition',
    description: 'Second language study',
    examples: ['Spanish B', 'French B', 'Mandarin ab initio', 'German B'],
    hlAvailable: true,
    slAvailable: true
  },
  {
    group: 3,
    name: 'Individuals and Societies',
    description: 'Humanities and social sciences',
    examples: ['History', 'Geography', 'Economics', 'Psychology', 'Business Management'],
    hlAvailable: true,
    slAvailable: true
  },
  {
    group: 4,
    name: 'Sciences',
    description: 'Natural sciences',
    examples: ['Biology', 'Chemistry', 'Physics', 'Computer Science', 'Environmental Systems'],
    hlAvailable: true,
    slAvailable: true
  },
  {
    group: 5,
    name: 'Mathematics',
    description: 'Mathematical studies',
    examples: ['Mathematics: Analysis and Approaches', 'Mathematics: Applications and Interpretation'],
    hlAvailable: true,
    slAvailable: true
  },
  {
    group: 6,
    name: 'The Arts',
    description: 'Creative and performing arts (can be replaced by another Group 1-4 subject)',
    examples: ['Visual Arts', 'Music', 'Theatre', 'Film', 'Dance'],
    hlAvailable: true,
    slAvailable: true
  }
];

// TOK/EE Bonus Matrix
const TOK_EE_BONUS_MATRIX: { [key: string]: { [key: string]: number } } = {
  'A': { 'A': 3, 'B': 3, 'C': 2, 'D': 2, 'E': 0 },
  'B': { 'A': 3, 'B': 2, 'C': 2, 'D': 1, 'E': 0 },
  'C': { 'A': 2, 'B': 2, 'C': 1, 'D': 0, 'E': 0 },
  'D': { 'A': 2, 'B': 1, 'C': 0, 'D': 0, 'E': 0 },
  'E': { 'A': 0, 'B': 0, 'C': 0, 'D': 0, 'E': 0 }
};

// University Requirements
const UNIVERSITY_REQUIREMENTS = [
  { field: 'Medicine / Dentistry', minScore: 40, typicalScore: '42-45', notes: 'Often requires Chemistry HL + Biology HL' },
  { field: 'Law', minScore: 38, typicalScore: '40-43', notes: 'Strong essay subjects preferred' },
  { field: 'Engineering', minScore: 36, typicalScore: '38-42', notes: 'Maths HL + Physics HL typically required' },
  { field: 'Commerce / Business', minScore: 34, typicalScore: '36-40', notes: 'Maths required, Economics helpful' },
  { field: 'Sciences', minScore: 34, typicalScore: '36-40', notes: 'Relevant HL science required' },
  { field: 'Arts / Humanities', minScore: 32, typicalScore: '34-38', notes: 'Flexible subject requirements' },
  { field: 'General University Entry', minScore: 24, typicalScore: '26-30', notes: 'Minimum to pass IB Diploma' }
];

interface IBGuideProps {
  initialTab?: 'scoring' | 'subjects' | 'core' | 'universities';
  highlightScore?: number;
  onScoreSelect?: (score: number) => void;
}

export const IBGuide: React.FC<IBGuideProps> = ({
  initialTab = 'scoring',
  highlightScore,
  onScoreSelect
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null);
  const [tokGrade, setTokGrade] = useState<string>('B');
  const [eeGrade, setEeGrade] = useState<string>('B');
  const [subjectScores, setSubjectScores] = useState<number[]>([6, 6, 5, 5, 5, 5]);

  const tabs = [
    { id: 'scoring', label: 'Scoring', icon: Calculator },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'core', label: 'Core', icon: Award },
    { id: 'universities', label: 'Universities', icon: Building2 }
  ];

  const calculateBonusPoints = () => {
    return TOK_EE_BONUS_MATRIX[tokGrade]?.[eeGrade] || 0;
  };

  const calculateTotalPoints = () => {
    const subjectTotal = subjectScores.reduce((sum, score) => sum + score, 0);
    const bonus = calculateBonusPoints();
    return subjectTotal + bonus;
  };

  const getScoreColor = (score: number) => {
    if (score >= 40) return 'text-emerald-600 bg-emerald-50';
    if (score >= 35) return 'text-blue-600 bg-blue-50';
    if (score >= 30) return 'text-amber-600 bg-amber-50';
    if (score >= 24) return 'text-orange-600 bg-orange-50';
    return 'text-rose-600 bg-rose-50';
  };

  const renderScoringTab = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Overview Card */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-medium text-lg text-gray-900">IB Diploma Points System</h3>
            <p className="text-gray-600 mt-1">
              Maximum 45 points: 42 from subjects (6 × 7) + 3 bonus points from TOK and EE
            </p>
          </div>
        </div>
      </div>

      {/* Subject Score Scale */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4">Subject Score Scale (1-7)</h4>
        <div className="grid grid-cols-7 gap-2">
          {[7, 6, 5, 4, 3, 2, 1].map(score => (
            <div key={score} className="text-center">
              <div className={`w-full aspect-square rounded-xl flex items-center justify-center text-lg font-medium ${
                score >= 6 ? 'bg-emerald-100 text-emerald-700' :
                score >= 4 ? 'bg-amber-100 text-amber-700' :
                'bg-rose-100 text-rose-700'
              }`}>
                {score}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {score === 7 ? 'Excellent' :
                 score === 6 ? 'Very Good' :
                 score === 5 ? 'Good' :
                 score === 4 ? 'Satisfactory' :
                 score === 3 ? 'Mediocre' :
                 score === 2 ? 'Poor' : 'Very Poor'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Calculator */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-amber-500" />
          Interactive Points Calculator
        </h4>

        {/* Subject Scores */}
        <div className="space-y-4 mb-6">
          <p className="text-sm text-gray-600">Set your 6 subject scores:</p>
          <div className="grid grid-cols-6 gap-3">
            {subjectScores.map((score, index) => (
              <div key={index} className="text-center">
                <label className="text-xs text-gray-500 block mb-1">
                  {index < 3 ? 'HL' : 'SL'} {(index % 3) + 1}
                </label>
                <select
                  value={score}
                  onChange={(e) => {
                    const newScores = [...subjectScores];
                    newScores[index] = parseInt(e.target.value);
                    setSubjectScores(newScores);
                  }}
                  className="w-full p-2 border border-gray-200 rounded-lg text-center font-semibold"
                >
                  {[7, 6, 5, 4, 3, 2, 1].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* TOK/EE Bonus */}
        <div className="border-t border-gray-100 pt-4 mb-6">
          <p className="text-sm text-gray-600 mb-3">TOK + Extended Essay Grades:</p>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">TOK Grade</label>
              <select
                value={tokGrade}
                onChange={(e) => setTokGrade(e.target.value)}
                className="w-full p-2 border border-gray-200 rounded-lg"
              >
                {['A', 'B', 'C', 'D', 'E'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">EE Grade</label>
              <select
                value={eeGrade}
                onChange={(e) => setEeGrade(e.target.value)}
                className="w-full p-2 border border-gray-200 rounded-lg"
              >
                {['A', 'B', 'C', 'D', 'E'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">Bonus Points</label>
              <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-center font-medium text-amber-700">
                +{calculateBonusPoints()}
              </div>
            </div>
          </div>
        </div>

        {/* Total */}
        <div className={`rounded-xl p-4 ${getScoreColor(calculateTotalPoints())}`}>
          <div className="flex justify-between items-center">
            <span className="font-medium">Total IB Points</span>
            <span className="text-xl font-medium">{calculateTotalPoints()} / 45</span>
          </div>
          <div className="text-sm mt-1 opacity-80">
            Subjects: {subjectScores.reduce((a, b) => a + b, 0)} + Bonus: {calculateBonusPoints()}
          </div>
        </div>
      </div>

      {/* TOK/EE Bonus Matrix */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4">TOK + Extended Essay Bonus Points Matrix</h4>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="p-2 text-left text-sm text-gray-500">TOK ↓ / EE →</th>
                {['A', 'B', 'C', 'D', 'E'].map(g => (
                  <th key={g} className="p-2 text-center font-semibold">{g}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {['A', 'B', 'C', 'D', 'E'].map(tok => (
                <tr key={tok}>
                  <td className="p-2 font-semibold">{tok}</td>
                  {['A', 'B', 'C', 'D', 'E'].map(ee => {
                    const bonus = TOK_EE_BONUS_MATRIX[tok][ee];
                    const isSelected = tok === tokGrade && ee === eeGrade;
                    return (
                      <td key={ee} className="p-2 text-center">
                        <span className={`inline-block w-8 h-8 rounded-lg flex items-center justify-center font-semibold ${
                          isSelected ? 'bg-amber-500 text-white' :
                          bonus === 3 ? 'bg-emerald-100 text-emerald-700' :
                          bonus === 2 ? 'bg-blue-100 text-blue-700' :
                          bonus === 1 ? 'bg-amber-100 text-amber-700' :
                          'bg-gray-100 text-gray-400'
                        }`}>
                          {bonus}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-500 mt-3">
          <Info className="w-4 h-4 inline mr-1" />
          Note: A failing condition (E in either) results in 0 bonus points
        </p>
      </div>

      {/* HL/SL Requirements */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4">Higher Level (HL) vs Standard Level (SL)</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <h5 className="font-semibold text-amber-800 mb-2">Higher Level (HL)</h5>
            <ul className="space-y-1 text-sm text-amber-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                240 teaching hours
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                3 subjects required
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                More depth and complexity
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Often required for university entry
              </li>
            </ul>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <h5 className="font-semibold text-blue-800 mb-2">Standard Level (SL)</h5>
            <ul className="space-y-1 text-sm text-blue-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                150 teaching hours
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                3 subjects required
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Broad foundational knowledge
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Supports HL specialization
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSubjectsTab = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
        <h3 className="font-medium text-lg text-gray-900 mb-2">IB Subject Groups</h3>
        <p className="text-gray-600">
          Students must choose one subject from each of Groups 1-5, plus either a Group 6 subject or an additional subject from Groups 1-4.
        </p>
      </div>

      {IB_SUBJECT_GROUPS.map(group => (
        <div key={group.group} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <button
            onClick={() => setExpandedGroup(expandedGroup === group.group ? null : group.group)}
            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
                {group.group}
              </div>
              <div className="text-left">
                <h4 className="font-semibold text-gray-900">{group.name}</h4>
                <p className="text-sm text-gray-500">{group.description}</p>
              </div>
            </div>
            {expandedGroup === group.group ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </button>

          {expandedGroup === group.group && (
            <div className="px-4 pb-4 border-t border-gray-100">
              <div className="pt-4">
                <p className="text-sm text-gray-600 mb-3">Example subjects:</p>
                <div className="flex flex-wrap gap-2">
                  {group.examples.map(example => (
                    <span key={example} className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-sm">
                      {example}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-4">
                  {group.hlAvailable && (
                    <span className="text-sm text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> HL Available
                    </span>
                  )}
                  {group.slAvailable && (
                    <span className="text-sm text-blue-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> SL Available
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Subject Selection Tips */}
      <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
        <h4 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
          <Lightbulb className="w-5 h-5" />
          Subject Selection Tips
        </h4>
        <ul className="space-y-2 text-sm text-amber-700">
          <li>• Choose HL subjects aligned with your university goals</li>
          <li>• Consider prerequisite requirements for your target degree</li>
          <li>• Balance difficulty across your 6 subjects</li>
          <li>• Group 6 can be replaced with another Group 1-4 subject</li>
          <li>• Some universities prefer specific HL combinations</li>
        </ul>
      </div>
    </div>
  );

  const renderCoreTab = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Extended Essay */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-xl flex items-center justify-center text-white">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-medium text-lg text-gray-900">Extended Essay (EE)</h4>
            <p className="text-gray-600">Independent research paper of up to 4,000 words</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h5 className="font-semibold text-gray-700 mb-2">Requirements</h5>
            <ul className="space-y-1 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                4,000 word maximum
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                40 hours of work expected
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Supervised by a school mentor
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Subject from IB curriculum
              </li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-gray-700 mb-2">Grading</h5>
            <div className="space-y-1">
              {['A', 'B', 'C', 'D', 'E'].map(grade => (
                <div key={grade} className="flex justify-between text-sm">
                  <span className="font-medium">{grade}</span>
                  <span className="text-gray-500">
                    {grade === 'A' ? 'Excellent (Top ~15%)' :
                     grade === 'B' ? 'Good (Top ~30%)' :
                     grade === 'C' ? 'Satisfactory (Top ~50%)' :
                     grade === 'D' ? 'Mediocre (Pass)' : 'Elementary (Fail)'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Theory of Knowledge */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center text-white">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-medium text-lg text-gray-900">Theory of Knowledge (TOK)</h4>
            <p className="text-gray-600">Explores the nature of knowledge across disciplines</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h5 className="font-semibold text-gray-700 mb-2">Components</h5>
            <ul className="space-y-1 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                TOK Essay (1,600 words) - 67%
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                TOK Exhibition - 33%
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                100 teaching hours
              </li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-gray-700 mb-2">Areas of Knowledge</h5>
            <div className="flex flex-wrap gap-1">
              {['Mathematics', 'Natural Sciences', 'Human Sciences', 'History', 'The Arts'].map(area => (
                <span key={area} className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded text-xs">
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CAS */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-pink-500 rounded-xl flex items-center justify-center text-white">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-medium text-lg text-gray-900">Creativity, Activity, Service (CAS)</h4>
            <p className="text-gray-600">Experiential learning through extracurricular activities</p>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-rose-50 rounded-xl p-4">
            <h5 className="font-semibold text-rose-800 mb-2">Creativity</h5>
            <ul className="space-y-1 text-sm text-rose-700">
              <li>• Music, drama, art</li>
              <li>• Creative writing</li>
              <li>• Design projects</li>
              <li>• Learning new skills</li>
            </ul>
          </div>
          <div className="bg-blue-50 rounded-xl p-4">
            <h5 className="font-semibold text-blue-800 mb-2">Activity</h5>
            <ul className="space-y-1 text-sm text-blue-700">
              <li>• Sports teams</li>
              <li>• Physical training</li>
              <li>• Outdoor adventures</li>
              <li>• Dance, yoga</li>
            </ul>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4">
            <h5 className="font-semibold text-emerald-800 mb-2">Service</h5>
            <ul className="space-y-1 text-sm text-emerald-700">
              <li>• Community volunteering</li>
              <li>• Charity work</li>
              <li>• Tutoring peers</li>
              <li>• Environmental projects</li>
            </ul>
          </div>
        </div>
        <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
          <p className="text-sm text-amber-700">
            <Clock className="w-4 h-4 inline mr-1" />
            CAS runs throughout the two-year programme. Students must complete a CAS project lasting at least one month.
          </p>
        </div>
      </div>

      {/* Passing Requirements */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 text-white">
        <h4 className="font-medium text-lg mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-400" />
          IB Diploma Passing Requirements
        </h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h5 className="font-semibold text-emerald-400 mb-2">Must Achieve</h5>
            <ul className="space-y-1 text-sm text-gray-300">
              <li>• Minimum 24 points total</li>
              <li>• Minimum 12 points from HL subjects</li>
              <li>• Minimum 9 points from SL subjects</li>
              <li>• Complete all CAS requirements</li>
              <li>• Submit Extended Essay</li>
              <li>• Complete TOK requirements</li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-rose-400 mb-2">Automatic Fail Conditions</h5>
            <ul className="space-y-1 text-sm text-gray-300">
              <li>• Score of 1 in any subject</li>
              <li>• Grade E in both TOK and EE</li>
              <li>• More than three 3s (or below)</li>
              <li>• Academic misconduct</li>
              <li>• CAS requirements not met</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const renderUniversitiesTab = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
        <h3 className="font-medium text-lg text-gray-900 mb-2">University Entry Requirements</h3>
        <p className="text-gray-600">
          IB scores required vary by university and programme. Top universities typically require 38+ points for competitive courses.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Field of Study</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Min Score</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Typical Range</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Notes</th>
            </tr>
          </thead>
          <tbody>
            {UNIVERSITY_REQUIREMENTS.map((req, index) => (
              <tr key={req.field} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-3 font-medium text-gray-900">{req.field}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                    req.minScore >= 38 ? 'bg-rose-100 text-rose-700' :
                    req.minScore >= 34 ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {req.minScore}+
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-gray-600">{req.typicalScore}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{req.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* NZ & AU Recognition */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
          <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            New Zealand Universities
          </h4>
          <ul className="space-y-2 text-sm text-blue-700">
            <li>• IB Diploma widely recognized for entry</li>
            <li>• 24+ points = general university entry</li>
            <li>• Competitive programmes: 34-40+ points</li>
            <li>• HL subjects may be required for specific degrees</li>
            <li>• Can apply for entrance scholarships</li>
          </ul>
        </div>
        <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
          <h4 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Australian Universities
          </h4>
          <ul className="space-y-2 text-sm text-amber-700">
            <li>• IB points convert to ATAR equivalent</li>
            <li>• 24 IB ≈ 69 ATAR</li>
            <li>• 35 IB ≈ 91 ATAR</li>
            <li>• 40 IB ≈ 97 ATAR</li>
            <li>• Go8 universities prefer 36+ points</li>
          </ul>
        </div>
      </div>

      {/* Subject Requirements */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4">Common HL Subject Requirements</h4>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium">Medicine</span>
            <span className="text-sm text-gray-500">Chemistry HL + Biology HL</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium">Engineering</span>
            <span className="text-sm text-gray-500">Maths HL + Physics HL</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium">Law</span>
            <span className="text-sm text-gray-500">English HL + History/Economics HL</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="font-medium">Commerce</span>
            <span className="text-sm text-gray-500">Maths HL + Economics/Business HL</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-5 mb-6 text-white">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-lg font-medium">IB Diploma Programme Guide</h1>
            <p className="text-amber-100">International Baccalaureate Scoring System</p>
          </div>
        </div>
        <p className="text-amber-50">
          The IB Diploma is a rigorous two-year curriculum recognized worldwide.
          Maximum score is 45 points, with 24 points required to pass.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-amber-50 border border-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'scoring' && renderScoringTab()}
      {activeTab === 'subjects' && renderSubjectsTab()}
      {activeTab === 'core' && renderCoreTab()}
      {activeTab === 'universities' && renderUniversitiesTab()}
    </div>
  );
};

export default IBGuide;
