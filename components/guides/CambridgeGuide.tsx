import React, { useState } from 'react';
import {
  BookOpen,
  Calculator,
  Award,
  Building2,
  Plus,
  Trash2,
  Info,
  CheckCircle2,
  GraduationCap,
  Target,
  Lightbulb,
  AlertTriangle
} from 'lucide-react';

// UCAS Tariff Points
const A_LEVEL_UCAS_POINTS: { [key: string]: number } = {
  'A*': 56,
  'A': 48,
  'B': 40,
  'C': 32,
  'D': 24,
  'E': 16,
  'U': 0
};

const AS_LEVEL_UCAS_POINTS: { [key: string]: number } = {
  'A': 20,
  'B': 16,
  'C': 12,
  'D': 10,
  'E': 6,
  'U': 0
};

// Popular A-Level Subjects
const POPULAR_SUBJECTS = [
  { name: 'Mathematics', category: 'Sciences', difficulty: 'High', universityValue: 'Very High' },
  { name: 'Further Mathematics', category: 'Sciences', difficulty: 'Very High', universityValue: 'Very High' },
  { name: 'Physics', category: 'Sciences', difficulty: 'High', universityValue: 'Very High' },
  { name: 'Chemistry', category: 'Sciences', difficulty: 'High', universityValue: 'Very High' },
  { name: 'Biology', category: 'Sciences', difficulty: 'High', universityValue: 'High' },
  { name: 'English Literature', category: 'Humanities', difficulty: 'Medium', universityValue: 'High' },
  { name: 'History', category: 'Humanities', difficulty: 'Medium', universityValue: 'High' },
  { name: 'Economics', category: 'Social Sciences', difficulty: 'Medium', universityValue: 'High' },
  { name: 'Psychology', category: 'Social Sciences', difficulty: 'Medium', universityValue: 'Medium' },
  { name: 'Business Studies', category: 'Social Sciences', difficulty: 'Medium', universityValue: 'Medium' },
  { name: 'Geography', category: 'Social Sciences', difficulty: 'Medium', universityValue: 'Medium' },
  { name: 'Computer Science', category: 'Sciences', difficulty: 'High', universityValue: 'High' }
];

// Subject Combinations
const SUBJECT_COMBINATIONS = [
  {
    pathway: 'Medicine/Dentistry',
    required: ['Chemistry', 'Biology'],
    recommended: ['Mathematics', 'Physics'],
    notes: 'Chemistry is essential for most medical schools'
  },
  {
    pathway: 'Engineering',
    required: ['Mathematics', 'Physics'],
    recommended: ['Further Mathematics', 'Chemistry'],
    notes: 'Further Maths gives significant advantage'
  },
  {
    pathway: 'Law',
    required: [],
    recommended: ['English Literature', 'History', 'Economics', 'Politics'],
    notes: 'Essay-based subjects valued; no specific requirements'
  },
  {
    pathway: 'Business/Finance',
    required: ['Mathematics'],
    recommended: ['Economics', 'Business Studies', 'Accounting'],
    notes: 'Maths essential for finance-related degrees'
  },
  {
    pathway: 'Computer Science',
    required: ['Mathematics'],
    recommended: ['Further Mathematics', 'Physics', 'Computer Science'],
    notes: 'CS A-Level helpful but not always required'
  }
];

// University Requirements
const UNIVERSITY_REQUIREMENTS = [
  { institution: 'Oxford/Cambridge', typical: 'A*A*A - A*AA', ucasPoints: '168-176', notes: 'Subject-specific requirements' },
  { institution: 'Imperial/LSE/UCL', typical: 'A*AA - AAA', ucasPoints: '152-168', notes: 'Competitive entry' },
  { institution: 'Russell Group', typical: 'AAA - ABB', ucasPoints: '128-144', notes: 'Varies by course' },
  { institution: 'Top NZ/AU Universities', typical: 'AAB - BBB', ucasPoints: '120-136', notes: 'Go8 typically BBB+' },
  { institution: 'General University Entry', typical: 'BCC - CCC', ucasPoints: '96-104', notes: 'Minimum for many courses' }
];

interface GradeEntry {
  id: string;
  subject: string;
  level: 'A-Level' | 'AS-Level';
  grade: string;
}

interface CambridgeGuideProps {
  initialTab?: 'ucas' | 'grades' | 'alevels' | 'universities';
  showCalculator?: boolean;
  targetUCASPoints?: number;
}

export const CambridgeGuide: React.FC<CambridgeGuideProps> = ({
  initialTab = 'ucas',
  showCalculator = true,
  targetUCASPoints
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [grades, setGrades] = useState<GradeEntry[]>([
    { id: '1', subject: 'Mathematics', level: 'A-Level', grade: 'A' },
    { id: '2', subject: 'Physics', level: 'A-Level', grade: 'A' },
    { id: '3', subject: 'Chemistry', level: 'A-Level', grade: 'B' }
  ]);

  const tabs = [
    { id: 'ucas', label: 'UCAS Points', icon: Calculator },
    { id: 'grades', label: 'Grades', icon: Award },
    { id: 'alevels', label: 'A-Levels', icon: BookOpen },
    { id: 'universities', label: 'Universities', icon: Building2 }
  ];

  const calculateTotalUCAS = () => {
    return grades.reduce((total, entry) => {
      const points = entry.level === 'A-Level'
        ? A_LEVEL_UCAS_POINTS[entry.grade] || 0
        : AS_LEVEL_UCAS_POINTS[entry.grade] || 0;
      return total + points;
    }, 0);
  };

  const addGrade = () => {
    setGrades([...grades, {
      id: Date.now().toString(),
      subject: '',
      level: 'A-Level',
      grade: 'C'
    }]);
  };

  const removeGrade = (id: string) => {
    setGrades(grades.filter(g => g.id !== id));
  };

  const updateGrade = (id: string, field: keyof GradeEntry, value: string) => {
    setGrades(grades.map(g =>
      g.id === id ? { ...g, [field]: value } : g
    ));
  };

  const getUCASColor = (points: number) => {
    if (points >= 144) return 'text-emerald-600 bg-emerald-50';
    if (points >= 120) return 'text-blue-600 bg-blue-50';
    if (points >= 96) return 'text-amber-600 bg-amber-50';
    return 'text-rose-600 bg-rose-50';
  };

  const renderUCASTab = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Overview */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-medium text-lg text-gray-900">UCAS Tariff System</h3>
            <p className="text-gray-600 mt-1">
              The UCAS Tariff converts qualifications into points. Universities use these to set entry requirements and compare applicants.
            </p>
          </div>
        </div>
      </div>

      {/* Points Tables */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* A-Level Points */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-500" />
            A-Level UCAS Points
          </h4>
          <div className="space-y-2">
            {Object.entries(A_LEVEL_UCAS_POINTS).filter(([g]) => g !== 'U').map(([grade, points]) => (
              <div key={grade} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                <span className={`w-10 h-10 rounded-lg flex items-center justify-center font-medium ${
                  grade === 'A*' ? 'bg-emerald-100 text-emerald-700' :
                  grade === 'A' ? 'bg-emerald-50 text-emerald-600' :
                  grade === 'B' ? 'bg-blue-50 text-blue-600' :
                  grade === 'C' ? 'bg-amber-50 text-amber-600' :
                  grade === 'D' ? 'bg-orange-50 text-orange-600' :
                  'bg-rose-50 text-rose-600'
                }`}>
                  {grade}
                </span>
                <span className="font-semibold text-gray-700">{points} points</span>
              </div>
            ))}
          </div>
        </div>

        {/* AS-Level Points */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-500" />
            AS-Level UCAS Points
          </h4>
          <div className="space-y-2">
            {Object.entries(AS_LEVEL_UCAS_POINTS).filter(([g]) => g !== 'U').map(([grade, points]) => (
              <div key={grade} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                <span className={`w-10 h-10 rounded-lg flex items-center justify-center font-medium ${
                  grade === 'A' ? 'bg-emerald-50 text-emerald-600' :
                  grade === 'B' ? 'bg-blue-50 text-blue-600' :
                  grade === 'C' ? 'bg-amber-50 text-amber-600' :
                  grade === 'D' ? 'bg-orange-50 text-orange-600' :
                  'bg-rose-50 text-rose-600'
                }`}>
                  {grade}
                </span>
                <span className="font-semibold text-gray-700">{points} points</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            AS-Level = Advanced Subsidiary (Year 1 only)
          </p>
        </div>
      </div>

      {/* Interactive Calculator */}
      {showCalculator && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-500" />
            UCAS Points Calculator
          </h4>

          {/* Grade Entries */}
          <div className="space-y-3 mb-4">
            {grades.map((entry, index) => (
              <div key={entry.id} className="flex gap-3 items-center">
                <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                <input
                  type="text"
                  value={entry.subject}
                  onChange={(e) => updateGrade(entry.id, 'subject', e.target.value)}
                  placeholder="Subject name"
                  className="flex-1 p-2 border border-gray-200 rounded-lg text-sm"
                />
                <select
                  value={entry.level}
                  onChange={(e) => updateGrade(entry.id, 'level', e.target.value)}
                  className="p-2 border border-gray-200 rounded-lg text-sm"
                >
                  <option value="A-Level">A-Level</option>
                  <option value="AS-Level">AS-Level</option>
                </select>
                <select
                  value={entry.grade}
                  onChange={(e) => updateGrade(entry.id, 'grade', e.target.value)}
                  className="p-2 border border-gray-200 rounded-lg text-sm w-11"
                >
                  {entry.level === 'A-Level'
                    ? ['A*', 'A', 'B', 'C', 'D', 'E'].map(g => <option key={g} value={g}>{g}</option>)
                    : ['A', 'B', 'C', 'D', 'E'].map(g => <option key={g} value={g}>{g}</option>)
                  }
                </select>
                <span className="w-10 text-center font-semibold text-emerald-600">
                  {entry.level === 'A-Level'
                    ? A_LEVEL_UCAS_POINTS[entry.grade]
                    : AS_LEVEL_UCAS_POINTS[entry.grade]} pts
                </span>
                <button
                  onClick={() => removeGrade(entry.id)}
                  className="p-2 text-gray-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={addGrade}
            className="flex items-center gap-2 px-4 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Subject
          </button>

          {/* Total */}
          <div className={`mt-4 rounded-xl p-4 ${getUCASColor(calculateTotalUCAS())}`}>
            <div className="flex justify-between items-center">
              <span className="font-medium">Total UCAS Points</span>
              <span className="text-xl font-medium">{calculateTotalUCAS()}</span>
            </div>
            {targetUCASPoints && (
              <div className="text-sm mt-1">
                Target: {targetUCASPoints} points
                ({calculateTotalUCAS() >= targetUCASPoints ? '✓ Met' : `${targetUCASPoints - calculateTotalUCAS()} more needed`})
              </div>
            )}
          </div>
        </div>
      )}

      {/* Common Combinations */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4">Typical A-Level Combinations</h4>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="p-3 bg-emerald-50 rounded-lg">
            <span className="font-medium text-emerald-700">A*A*A (3 A-Levels)</span>
            <span className="float-right text-emerald-600 font-medium">160 pts</span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg">
            <span className="font-medium text-emerald-700">AAA (3 A-Levels)</span>
            <span className="float-right text-emerald-600 font-medium">144 pts</span>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <span className="font-medium text-blue-700">AAB (3 A-Levels)</span>
            <span className="float-right text-blue-600 font-medium">136 pts</span>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <span className="font-medium text-blue-700">ABB (3 A-Levels)</span>
            <span className="float-right text-blue-600 font-medium">128 pts</span>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg">
            <span className="font-medium text-amber-700">BBB (3 A-Levels)</span>
            <span className="float-right text-amber-600 font-medium">120 pts</span>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg">
            <span className="font-medium text-amber-700">BBC (3 A-Levels)</span>
            <span className="float-right text-amber-600 font-medium">112 pts</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGradesTab = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Grade Boundaries */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4">A-Level Grade Boundaries</h4>
        <p className="text-gray-600 mb-4">
          Grade boundaries are set each year based on exam difficulty and cohort performance.
          Below are typical UMS (Uniform Mark Scale) boundaries.
        </p>
        <div className="space-y-3">
          {[
            { grade: 'A*', range: '90-100%', description: 'Exceptional performance', color: 'emerald' },
            { grade: 'A', range: '80-89%', description: 'Excellent understanding', color: 'emerald' },
            { grade: 'B', range: '70-79%', description: 'Good performance', color: 'blue' },
            { grade: 'C', range: '60-69%', description: 'Satisfactory', color: 'amber' },
            { grade: 'D', range: '50-59%', description: 'Below average', color: 'orange' },
            { grade: 'E', range: '40-49%', description: 'Minimum pass', color: 'rose' },
            { grade: 'U', range: '0-39%', description: 'Ungraded (Fail)', color: 'gray' }
          ].map(item => (
            <div key={item.grade} className={`flex items-center gap-4 p-3 bg-${item.color}-50 rounded-lg border border-${item.color}-100`}>
              <span className={`w-12 h-12 rounded-xl bg-${item.color}-500 text-white flex items-center justify-center font-medium text-lg`}>
                {item.grade}
              </span>
              <div className="flex-1">
                <span className="font-medium text-gray-900">{item.range}</span>
                <p className="text-sm text-gray-500">{item.description}</p>
              </div>
              <span className="font-semibold text-gray-700">
                {A_LEVEL_UCAS_POINTS[item.grade]} pts
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* A-Level vs AS-Level */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
          <h4 className="font-semibold text-emerald-800 mb-3 flex items-center gap-2">
            <Award className="w-5 h-5" />
            A-Level (Full)
          </h4>
          <ul className="space-y-2 text-sm text-emerald-700">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              2 years of study (Year 12-13)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Exams at end of Year 13
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Grades: A* to E (U = fail)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Full UCAS points (16-56)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Universities require 3-4 A-Levels
            </li>
          </ul>
        </div>
        <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
          <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
            <Award className="w-5 h-5" />
            AS-Level (Advanced Subsidiary)
          </h4>
          <ul className="space-y-2 text-sm text-blue-700">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              1 year of study (Year 12)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Exams at end of Year 12
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Grades: A to E (U = fail)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Half UCAS points (6-20)
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Can add breadth to applications
            </li>
          </ul>
        </div>
      </div>

      {/* Important Note */}
      <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
        <h4 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Important: Linear vs Modular
        </h4>
        <p className="text-sm text-amber-700">
          Since 2015, A-Levels in England are linear (all exams at end of Year 13).
          However, Cambridge International (CIE) still allows modular exams.
          Check with your school about which examination board they use.
        </p>
      </div>
    </div>
  );

  const renderALevelsTab = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Popular Subjects */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4">Popular A-Level Subjects</h4>
        <div className="grid md:grid-cols-2 gap-3">
          {POPULAR_SUBJECTS.map(subject => (
            <div key={subject.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <span className="font-medium text-gray-900">{subject.name}</span>
                <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                  subject.category === 'Sciences' ? 'bg-emerald-100 text-emerald-700' :
                  subject.category === 'Humanities' ? 'bg-purple-100 text-purple-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {subject.category}
                </span>
              </div>
              <div className="text-right">
                <span className={`text-xs ${
                  subject.difficulty === 'Very High' ? 'text-rose-600' :
                  subject.difficulty === 'High' ? 'text-amber-600' :
                  'text-emerald-600'
                }`}>
                  {subject.difficulty}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Subject Combinations */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          Recommended Subject Combinations
        </h4>
        <div className="space-y-4">
          {SUBJECT_COMBINATIONS.map(combo => (
            <div key={combo.pathway} className="border border-gray-100 rounded-xl p-4">
              <h5 className="font-semibold text-gray-900 mb-2">{combo.pathway}</h5>
              <div className="grid md:grid-cols-2 gap-3 mb-2">
                {combo.required.length > 0 && (
                  <div>
                    <span className="text-xs text-rose-600 font-medium">Required:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {combo.required.map(s => (
                        <span key={s} className="px-2 py-1 bg-rose-50 text-rose-700 rounded text-sm">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <span className="text-xs text-emerald-600 font-medium">Recommended:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {combo.recommended.map(s => (
                      <span key={s} className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded text-sm">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                <Info className="w-4 h-4 inline mr-1" />
                {combo.notes}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
        <h4 className="font-semibold text-emerald-800 mb-3 flex items-center gap-2">
          <Lightbulb className="w-5 h-5" />
          A-Level Selection Tips
        </h4>
        <ul className="space-y-2 text-sm text-emerald-700">
          <li>• Choose 3-4 subjects you enjoy and are strong in</li>
          <li>• Check university requirements for your target course early</li>
          <li>• "Facilitating subjects" (Maths, Sciences, English, History, Languages) keep options open</li>
          <li>• Avoid subject combinations that overlap too much (e.g., Business + Economics)</li>
          <li>• Consider workload balance - don't take all essay or all calculation subjects</li>
          <li>• Further Maths is highly valued for STEM degrees at top universities</li>
        </ul>
      </div>
    </div>
  );

  const renderUniversitiesTab = () => (
    <div className="space-y-4 animate-fade-in">
      {/* Overview */}
      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-6 border border-purple-100">
        <h3 className="font-medium text-lg text-gray-900 mb-2">University Entry with Cambridge A-Levels</h3>
        <p className="text-gray-600">
          Cambridge International A-Levels are recognized by universities worldwide.
          Entry requirements are typically expressed as grade combinations (e.g., AAB) or UCAS points.
        </p>
      </div>

      {/* Requirements Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Institution</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Typical Offer</th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">UCAS Points</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Notes</th>
            </tr>
          </thead>
          <tbody>
            {UNIVERSITY_REQUIREMENTS.map((req, index) => (
              <tr key={req.institution} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-4 py-3 font-medium text-gray-900">{req.institution}</td>
                <td className="px-4 py-3 text-center">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                    {req.typical}
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-gray-600">{req.ucasPoints}</td>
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
            <li>• Cambridge A-Levels fully recognized</li>
            <li>• Minimum: D in 3 A-Levels for UE</li>
            <li>• Competitive courses: typically BBB+</li>
            <li>• Medicine/Law: typically AAA+</li>
            <li>• Specific subject requirements apply</li>
          </ul>
        </div>
        <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
          <h4 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Australian Universities
          </h4>
          <ul className="space-y-2 text-sm text-amber-700">
            <li>• A-Level grades convert to ATAR</li>
            <li>• AAA ≈ 95+ ATAR</li>
            <li>• BBB ≈ 85 ATAR</li>
            <li>• CCC ≈ 70 ATAR</li>
            <li>• Go8 typically require BBB+</li>
          </ul>
        </div>
      </div>

      {/* UK Universities */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-purple-500" />
          UK University Categories
        </h4>
        <div className="space-y-3">
          <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
            <h5 className="font-semibold text-purple-800">Oxbridge (Oxford & Cambridge)</h5>
            <p className="text-sm text-purple-600 mt-1">
              Requires A*A*A to A*AA. Subject-specific interviews and admissions tests.
              Cambridge International A-Levels treated equally to UK A-Levels.
            </p>
          </div>
          <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
            <h5 className="font-semibold text-indigo-800">Russell Group (24 research universities)</h5>
            <p className="text-sm text-indigo-600 mt-1">
              Typically require AAA to ABB. Include Imperial, LSE, UCL, Manchester, Edinburgh.
              Strong preference for facilitating subjects.
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <h5 className="font-semibold text-blue-800">Other UK Universities</h5>
            <p className="text-sm text-blue-600 mt-1">
              Requirements vary from BBB to CCC. Many excellent options for specific courses.
              Consider course rankings not just university rankings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-5 mb-6 text-white">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-lg font-medium">Cambridge A-Level Guide</h1>
            <p className="text-emerald-100">Cambridge International Examinations (CIE)</p>
          </div>
        </div>
        <p className="text-emerald-50">
          Cambridge A-Levels are internationally recognized qualifications.
          Students typically take 3-4 subjects over two years (Year 12-13).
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
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-emerald-50 border border-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'ucas' && renderUCASTab()}
      {activeTab === 'grades' && renderGradesTab()}
      {activeTab === 'alevels' && renderALevelsTab()}
      {activeTab === 'universities' && renderUniversitiesTab()}
    </div>
  );
};

export default CambridgeGuide;
