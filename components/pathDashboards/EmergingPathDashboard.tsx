import React, { useState } from 'react';
import { StudentProfile, AIResponse } from '../../types';
import { Zap, Code, Briefcase, TrendingUp, Target, Sparkles, Users, Award, Music, Trophy, MessageSquare } from 'lucide-react';
import { filterByCategory } from '../../services/achievementService';
import { calculatePortfolioScore } from '../../services/achievementValuationService';

interface EmergingPathDashboardProps {
  student: StudentProfile;
  plan: AIResponse | null;
}

const EmergingPathDashboard: React.FC<EmergingPathDashboardProps> = ({ student, plan }) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'skills' | 'scaling'>('projects');

  // Mock data - in production, this would come from student profile
  const mockProjects = [
    {
      id: '1',
      name: 'AI-Powered Study Assistant',
      status: 'In Progress',
      progress: 65,
      description: 'Building an AI tool to help students with personalized study plans',
      techStack: ['Python', 'OpenAI API', 'React'],
      deadline: '2026-04-15'
    },
    {
      id: '2',
      name: 'Personal Brand Website',
      status: 'Planning',
      progress: 20,
      description: 'Creating a portfolio website showcasing my Specific Knowledge',
      techStack: ['Next.js', 'Tailwind CSS'],
      deadline: '2026-05-01'
    }
  ];

  const mockSkills = [
    { name: 'AI Iteration', level: 75, category: 'Technical' },
    { name: 'Python Programming', level: 80, category: 'Technical' },
    { name: 'Content Creation', level: 60, category: 'Creative' },
    { name: 'Project Management', level: 70, category: 'Business' }
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-emerald-100 rounded-2xl flex items-center justify-center">
          <Zap className="w-8 h-8 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-lg font-medium tracking-tight text-indigo-950">
            Emerging Skills Path
          </h2>
          <p className="text-slate-600 mt-1">
            Build your competitive edge through projects, skills, and knowledge scaling
          </p>
        </div>
      </div>

      {/* Specific Knowledge Highlight */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 border-2 border-emerald-200">
        <div className="flex items-center gap-4 mb-4">
          <Sparkles className="w-6 h-6 text-emerald-600" />
          <h3 className="text-lg font-medium text-indigo-950">Your Specific Knowledge</h3>
        </div>
        <p className="text-emerald-900 leading-relaxed mb-4">
          {student.interests && student.interests.length > 0
            ? `Your unique combination of interests: ${student.interests.join(', ')}`
            : 'Complete your profile to discover your Specific Knowledge'}
        </p>
        <div className="flex gap-2 flex-wrap mb-4">
          {student.interests?.slice(0, 5).map((interest, idx) => (
            <span
              key={idx}
              className="px-4 py-2 bg-white border-2 border-emerald-200 rounded-full text-sm font-semibold text-emerald-700"
            >
              {interest}
            </span>
          ))}
        </div>

        {/* Achievements as Specific Knowledge Evidence */}
        {student.achievements && student.achievements.length > 0 && (
          <div className="mt-6 pt-6 border-t border-emerald-200">
            <h4 className="font-medium text-emerald-950 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Achievements Demonstrating Specific Knowledge
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {student.achievements.slice(0, 4).map((ach, idx) => (
                <div key={idx} className="p-3 bg-white rounded-lg border border-emerald-200">
                  <div className="text-xs font-medium text-emerald-700 uppercase mb-1">{ach.category}</div>
                  <div className="text-sm font-semibold text-indigo-950 truncate">{ach.title}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {[
          { id: 'projects', label: 'Projects', icon: Code },
          { id: 'skills', label: 'Skills', icon: Award },
          { id: 'scaling', label: 'Knowledge Scaling', icon: TrendingUp }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-all border-b-2 ${
                activeTab === tab.id
                  ? 'border-emerald-600 text-emerald-600'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <Icon className="w-5 h-5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Projects Tab */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-indigo-950">Active Projects</h3>
            <button className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-all">
              + New Project
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-2xl p-6 border-2 border-slate-200 hover:border-emerald-300 transition-all shadow-sm"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-medium text-indigo-950 mb-1">{project.name}</h4>
                    <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                      {project.status}
                    </span>
                  </div>
                  <Code className="w-6 h-6 text-emerald-600" />
                </div>
                
                <p className="text-sm text-slate-600 mb-4">{project.description}</p>
                
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-400 uppercase">Progress</span>
                    <span className="text-xs font-medium text-emerald-600">{project.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-emerald-600 h-2 rounded-full transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {project.techStack.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-semibold text-slate-600"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="text-xs text-slate-500">
                  Deadline: {new Date(project.deadline).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills Tab */}
      {activeTab === 'skills' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-indigo-950">Skill Development</h3>
            <button className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-all">
              + Add Skill
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockSkills.map((skill, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border-2 border-slate-200 hover:border-emerald-300 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-medium text-indigo-950">{skill.name}</h4>
                    <span className="text-xs text-slate-500">{skill.category}</span>
                  </div>
                  <Award className="w-6 h-6 text-emerald-600" />
                </div>
                
                <div className="mb-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-400 uppercase">Proficiency</span>
                    <span className="text-xs font-medium text-emerald-600">{skill.level}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3">
                    <div
                      className="bg-emerald-600 h-3 rounded-full transition-all"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Knowledge Scaling Tab */}
      {activeTab === 'scaling' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-indigo-950">Knowledge Scaling</h3>
            <div className="flex gap-2">
              <button className="px-6 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-all">
                Personal Brand
              </button>
              <button className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all">
                Software Tool
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border-2 border-purple-200">
            <div className="flex items-center gap-4 mb-4">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              <h3 className="text-xl font-medium text-indigo-950">Scaling Strategy</h3>
            </div>
            <p className="text-purple-900 leading-relaxed mb-6">
              Scale your Specific Knowledge into a visible personal brand or functional software tool.
            </p>
            
            {/* Achievement Portfolio Score */}
            {student.achievements && student.achievements.length > 0 && (
              <div className="mb-6 p-4 bg-white/60 rounded-xl">
                <h4 className="font-medium text-indigo-950 mb-2">Your Achievement Portfolio</h4>
                {(() => {
                  const portfolioScore = calculatePortfolioScore(student.achievements, {
                    targetDegree: student.degreeTarget,
                    targetMajor: student.majorTarget
                  });
                  return (
                    <div className="space-y-2 text-sm text-slate-700">
                      <div className="flex justify-between">
                        <span>Portfolio Score:</span>
                        <span className="font-medium text-purple-600">{Math.round(portfolioScore.averageWeight)}/100</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Achievements:</span>
                        <span className="font-medium">{student.achievements.length}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-2">
                        Your achievements demonstrate Specific Knowledge that can be scaled into a personal brand or software tool.
                      </p>
                    </div>
                  );
                })()}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/60 rounded-xl p-6">
                <h4 className="font-medium text-indigo-950 mb-2">Personal Brand</h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li>• Content creation strategy</li>
                  <li>• Social media optimization</li>
                  <li>• Thought leadership positioning</li>
                  <li>• Audience building roadmap</li>
                </ul>
              </div>
              <div className="bg-white/60 rounded-xl p-6">
                <h4 className="font-medium text-indigo-950 mb-2">Software Tool</h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li>• MVP development with AI</li>
                  <li>• Product-market fit analysis</li>
                  <li>• Launch strategy</li>
                  <li>• Iteration roadmap</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergingPathDashboard;
