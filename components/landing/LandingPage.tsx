import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  GraduationCap,
  Target,
  Users,
  BarChart3,
  ChevronRight,
  ArrowRight,
  Check,
  Star,
  Play,
  Award,
  BookOpen,
  Brain,
  Globe,
  Shield,
  Zap,
  TrendingUp,
  Clock,
  Quote,
  ChevronDown,
  Lock,
  CreditCard,
  FileText,
  Compass,
  MapPin,
  Calendar,
  CheckCircle,
  Leaf,
  Heart,
  Briefcase,
  HardHat,
  Cpu,
  Palette,
  Calculator,
} from 'lucide-react';
import { RankScoreCalculator } from './RankScoreCalculator';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onTakeAssessment: () => void;
  onViewPricing: () => void;
}

const UNIVERSITIES = [
  { name: 'University of Auckland', logo: 'UoA', color: 'bg-blue-600', ranking: 'QS #68' },
  { name: 'University of Otago', logo: 'UoO', color: 'bg-blue-800', ranking: 'QS #206' },
  { name: 'Victoria University', logo: 'VUW', color: 'bg-green-700', ranking: 'QS #241' },
  { name: 'University of Melbourne', logo: 'UoM', color: 'bg-blue-900', ranking: 'QS #14' },
  { name: 'University of Sydney', logo: 'USyd', color: 'bg-amber-600', ranking: 'QS #19' },
  { name: 'ANU', logo: 'ANU', color: 'bg-yellow-600', ranking: 'QS #34' },
  { name: 'University of Queensland', logo: 'UQ', color: 'bg-purple-700', ranking: 'QS #43' },
  { name: 'UNSW Sydney', logo: 'UNSW', color: 'bg-yellow-500', ranking: 'QS #19' },
];

const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    role: 'Year 13 Student, Auckland Grammar',
    image: 'SC',
    quote: 'The RIASEC assessment revealed I was an "Investigative-Social" type - perfect for medicine! Nexpert mapped out exactly what I needed.',
    rating: 5,
    outcome: 'Accepted to UoA Medicine',
  },
  {
    name: 'Michael Thompson',
    role: 'Parent of 2 Students',
    image: 'MT',
    quote: 'Managing two different pathways for my kids was overwhelming. The family dashboard and Tahatu assessments made it simple.',
    rating: 5,
    outcome: 'Both children accepted to Go8 universities',
  },
  {
    name: 'Emma Wilson',
    role: 'IB Student, Kristin School',
    image: 'EW',
    quote: 'I love how it shows real QS and THE rankings for each university. The 10-year career projections helped me choose Data Science.',
    rating: 5,
    outcome: 'Scholarship to University of Melbourne',
  },
];

const STATS = [
  { value: '94%', label: 'University Acceptance Rate' },
  { value: '16', label: 'Top Universities (QS/THE Ranked)' },
  { value: '72', label: 'Assessment Questions' },
  { value: '2,500+', label: 'Students Helped' },
];

const ASSESSMENT_TYPES = [
  {
    name: 'RIASEC / Holland Code',
    description: 'Discover your career personality type across 6 dimensions',
    questions: 42,
    duration: '5-7 min',
    types: ['Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional'],
    color: 'indigo',
    icon: Brain,
  },
  {
    name: 'Tahatu NZ Framework',
    description: 'NZ-specific vocational pathways aligned with labor market',
    questions: 30,
    duration: '5 min',
    types: ['Construction', 'Technology', 'Primary Industries', 'Services', 'Social', 'Creative'],
    color: 'emerald',
    icon: Compass,
  },
];

const VOCATIONAL_PATHWAYS = [
  { name: 'Construction & Infrastructure', icon: HardHat, growth: '+15%', color: 'amber' },
  { name: 'Manufacturing & Technology', icon: Cpu, growth: '+25%', color: 'indigo' },
  { name: 'Primary Industries', icon: Leaf, growth: '+8%', color: 'green' },
  { name: 'Services Industries', icon: Users, growth: '+12%', color: 'pink' },
  { name: 'Social & Community', icon: Heart, growth: '+20%', color: 'purple' },
  { name: 'Creative Industries', icon: Palette, growth: '+18%', color: 'rose' },
];

export function LandingPage({ onGetStarted, onLogin, onTakeAssessment, onViewPricing }: LandingPageProps) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
                N
              </div>
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                Nexpert<span className="text-indigo-600">.app</span>
              </span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
                Features
              </a>
              <a href="#assessments" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
                Assessments
              </a>
              <a href="#universities" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
                Universities
              </a>
              <a href="#testimonials" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors">
                Success Stories
              </a>
              <button
                onClick={onViewPricing}
                className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
              >
                Pricing
              </button>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={onLogin}
                className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={onGetStarted}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 hover:-translate-y-0.5 transition-all"
              >
                Start Strategy
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/50" />
        <div className="absolute top-40 right-0 w-[600px] h-[600px] bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full blur-3xl opacity-40" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-blue-100 to-indigo-100 rounded-full blur-3xl opacity-40" />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Content */}
            <div className={`space-y-8 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-full">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-semibold text-indigo-700">
                  RIASEC & Tahatu Assessments Included
                </span>
              </div>

              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold text-slate-900 leading-[1.1]">
                Your Path to
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                  University Success
                </span>
              </h1>

              <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
                AI-powered academic planning with official career assessments. Real university rankings
                (QS, THE, ARWU) and 10-year career projections for NZ & Australian students.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={onTakeAssessment}
                >
                  <Brain className="w-5 h-5" />
                  Start Strategic Diagnostic
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={onGetStarted}
                  className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-900 text-lg font-semibold rounded-2xl hover:border-indigo-300 hover:bg-indigo-50 transition-all flex items-center justify-center gap-3"
                >
                  <Play className="w-5 h-5" />
                  Watch Demo
                </button>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-6 pt-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">GDPR Compliant</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">AES-256 Encrypted</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-full">
                  <CreditCard className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">Stripe & PayPal</span>
                </div>
              </div>
            </div>

            {/* Right Content - Dashboard Preview */}
            <div className={`relative ${isVisible ? 'animate-fade-in-up animation-delay-200' : 'opacity-0'}`}>
              <div className="relative">
                {/* Main Dashboard Card */}
                <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100 p-6 transform rotate-1 hover:rotate-0 transition-transform duration-500">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold">
                        S
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">Sarah Chen</h4>
                        <p className="text-xs text-slate-500">Year 13 NCEA Investigative-Social</p>
                      </div>
                    </div>
                    <div className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                      On Track
                    </div>
                  </div>

                  {/* University Match */}
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-5 mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                          UoA
                        </div>
                        <div>
                          <h5 className="font-semibold text-slate-900">Medicine - UoA</h5>
                          <p className="text-xs text-slate-500">QS Rank #68 THE Rank #123</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-indigo-600">94%</div>
                        <p className="text-xs text-slate-500">Match Score</p>
                      </div>
                    </div>
                    <div className="h-2 bg-white rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: '94%' }} />
                    </div>
                  </div>

                  {/* Assessment Results */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-indigo-50 rounded-xl p-3">
                      <p className="text-xs text-indigo-600 font-medium">RIASEC Type</p>
                      <p className="text-sm font-bold text-indigo-900">ISA</p>
                    </div>
                    <div className="bg-emerald-50 rounded-xl p-3">
                      <p className="text-xs text-emerald-600 font-medium">Tahatu Pathway</p>
                      <p className="text-sm font-bold text-emerald-900">Social & Community</p>
                    </div>
                  </div>

                  {/* Requirements */}
                  <div className="space-y-2">
                    {[
                      { label: 'NCEA Level 3 Credits', status: 'complete', value: '72/60' },
                      { label: 'Biology Excellence', status: 'complete', value: '18 credits' },
                      { label: 'Chemistry Excellence', status: 'progress', value: '14/18 credits' },
                    ].map((req, i) => (
                      <div key={i} className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center ${req.status === 'complete' ? 'bg-green-500' : 'bg-amber-500'
                            }`}>
                            <Check className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-sm text-slate-700">{req.label}</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-900">{req.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Cards */}
                <div className="absolute -top-8 -right-8 bg-white rounded-2xl shadow-xl p-4 transform rotate-3 animate-float">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-500 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Career Growth</p>
                      <p className="text-lg font-bold text-slate-900">+20%</p>
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 transform -rotate-3 animate-float-delayed">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-500 rounded-xl flex items-center justify-center">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Assessments</p>
                      <p className="text-lg font-bold text-slate-900">2 Complete</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-white mb-2">{stat.value}</div>
                <p className="text-indigo-200 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Assessment Section */}
      <section id="assessments" className="py-24 bg-gradient-to-br from-slate-900 to-indigo-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOCAxOC04LjA1OSAxOC0xOC04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjAyIi8+PC9nPjwvc3ZnPg==')] opacity-30" />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full mb-6">
              <Brain className="w-4 h-4 text-indigo-300" />
              <span className="text-sm font-semibold text-indigo-200">Official Career Assessments</span>
            </div>

            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
              Discover Your Perfect Career Path
            </h2>
            <p className="text-xl text-indigo-200 max-w-2xl mx-auto">
              Two scientifically validated assessments to uncover your ideal university pathway and career direction.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {ASSESSMENT_TYPES.map((assessment, i) => (
              <div
                key={i}
                className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20 hover:bg-white/15 transition-all"
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className={`w-14 h-14 rounded-2xl bg-${assessment.color}-500/20 flex items-center justify-center`}>
                    <assessment.icon className={`w-7 h-7 text-${assessment.color}-400`} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-1">{assessment.name}</h3>
                    <p className="text-indigo-200">{assessment.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 mb-6 text-sm">
                  <div className="flex items-center gap-2 text-indigo-300">
                    <FileText className="w-4 h-4" />
                    <span>{assessment.questions} questions</span>
                  </div>
                  <div className="flex items-center gap-2 text-indigo-300">
                    <Clock className="w-4 h-4" />
                    <span>{assessment.duration}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {assessment.types.map((type, j) => (
                    <span
                      key={j}
                      className={`px-3 py-1 bg-${assessment.color}-500/20 text-${assessment.color}-300 text-sm rounded-full`}
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={onTakeAssessment}
              className="group px-10 py-5 bg-white text-indigo-600 text-lg font-bold rounded-2xl hover:shadow-2xl hover:shadow-indigo-500/30 hover:-translate-y-1 transition-all inline-flex items-center gap-3"
            >
              <Brain className="w-6 h-6" />
              Start Free Assessment
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <p className="mt-6 text-indigo-300 text-sm">
              No sign-up required to start Get results instantly
            </p>
          </div>
        </div>
      </section>

      {/* Tahatu Pathways Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-full mb-4">
              <Compass className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-700">Tahatu NZ Framework</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
              NZ Vocational Pathways
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Aligned with New Zealand's labor market needs. Includes 10-year career growth projections.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {VOCATIONAL_PATHWAYS.map((pathway, i) => (
              <div
                key={i}
                className="group p-6 bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-xl transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-${pathway.color}-100 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <pathway.icon className={`w-6 h-6 text-${pathway.color}-600`} />
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full">
                    {pathway.growth} by 2034
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{pathway.name}</h3>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-900">Real NZ Labor Market Data</h4>
                  <p className="text-emerald-700">Salary ranges, skill shortages, and emerging roles included</p>
                </div>
              </div>
              <button
                onClick={onTakeAssessment}
                className="px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
              >
                Take Tahatu Assessment
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full mb-4">
              <Zap className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-700">Powerful Features</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              From career assessments to AI-powered planning, with real data and GDPR compliance.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: 'RIASEC & Tahatu Assessments',
                description: '72 questions across two validated frameworks. Discover your Holland Code and NZ career pathway.',
                color: 'purple',
              },
              {
                icon: Target,
                title: 'Real University Rankings',
                description: 'QS 2024, THE 2024, and ARWU 2023 rankings for all 16 NZ8 and Go8 universities.',
                color: 'blue',
              },
              {
                icon: TrendingUp,
                title: '10-Year Career Projections',
                description: 'Labor market outlook 2024-2034 with salary projections and emerging fields.',
                color: 'green',
              },
              {
                icon: BookOpen,
                title: 'NCEA/IB/Cambridge Support',
                description: 'Complete entry requirements for all three curriculum systems with subject mapping.',
                color: 'amber',
              },
              {
                icon: Shield,
                title: 'GDPR Compliant & Secure',
                description: 'AES-256 encryption, consent management, data export, and deletion rights.',
                color: 'indigo',
              },
              {
                icon: Users,
                title: 'Family Management',
                description: 'Manage multiple student profiles under one account with parent dashboard.',
                color: 'rose',
              },
              {
                icon: Sparkles,
                title: 'AI Counselor',
                description: '24/7 AI-powered guidance using Google Gemini for academic and career questions.',
                color: 'violet',
              },
              {
                icon: CreditCard,
                title: 'Flexible Payments',
                description: 'Stripe and PayPal supported. Tiered referral rewards up to free subscription.',
                color: 'pink',
              },
              {
                icon: BarChart3,
                title: 'Progress Tracking',
                description: 'Visual dashboards tracking your progress towards university requirements.',
                color: 'cyan',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group p-8 bg-white rounded-3xl border border-slate-100 hover:border-slate-200 hover:shadow-xl hover:shadow-slate-100 transition-all duration-300"
              >
                <div className={`w-14 h-14 rounded-2xl bg-${feature.color}-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-7 h-7 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Universities Section */}
      <section id="universities" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full mb-4">
              <Globe className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-700">University Network</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
              16 Top Universities with Real Rankings
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              NZ Top 8 and Australian Group of Eight. QS 2024, THE 2024, and ARWU 2023 rankings.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {UNIVERSITIES.map((uni, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-3 p-6 bg-white rounded-2xl border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer"
              >
                <div className={`w-14 h-14 ${uni.color} rounded-xl flex items-center justify-center text-white text-sm font-bold`}>
                  {uni.logo}
                </div>
                <span className="font-semibold text-slate-900 text-center text-sm">{uni.name}</span>
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
                  {uni.ranking}
                </span>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 bg-blue-50 rounded-2xl">
              <h4 className="font-bold text-blue-900 mb-2">QS World Rankings 2024</h4>
              <p className="text-blue-700 text-sm">Latest global university rankings by subject and overall</p>
            </div>
            <div className="p-6 bg-purple-50 rounded-2xl">
              <h4 className="font-bold text-purple-900 mb-2">THE Rankings 2024</h4>
              <p className="text-purple-700 text-sm">Times Higher Education rankings for teaching & research</p>
            </div>
            <div className="p-6 bg-amber-50 rounded-2xl">
              <h4 className="font-bold text-amber-900 mb-2">ARWU Rankings 2023</h4>
              <p className="text-amber-700 text-sm">Academic Ranking of World Universities (Shanghai)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-full mb-4">
              <Star className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-semibold text-amber-700">Success Stories</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
              Loved by Students & Parents
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((testimonial, i) => (
              <div
                key={i}
                className={`p-8 rounded-3xl transition-all duration-500 ${i === activeTestimonial
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white scale-105 shadow-2xl shadow-indigo-200'
                  : 'bg-white border border-slate-200'
                  }`}
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${i === activeTestimonial
                        ? 'fill-amber-300 text-amber-300'
                        : 'fill-amber-400 text-amber-400'
                        }`}
                    />
                  ))}
                </div>

                <Quote className={`w-8 h-8 mb-4 ${i === activeTestimonial ? 'text-indigo-300' : 'text-slate-200'}`} />

                <p className={`text-lg mb-6 leading-relaxed ${i === activeTestimonial ? 'text-white' : 'text-slate-700'}`}>
                  "{testimonial.quote}"
                </p>

                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${i === activeTestimonial
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-100 text-indigo-600'
                    }`}>
                    {testimonial.image}
                  </div>
                  <div>
                    <p className={`font-semibold ${i === activeTestimonial ? 'text-white' : 'text-slate-900'}`}>
                      {testimonial.name}
                    </p>
                    <p className={`text-sm ${i === activeTestimonial ? 'text-indigo-200' : 'text-slate-500'}`}>
                      {testimonial.role}
                    </p>
                  </div>
                </div>

                <div className={`mt-4 pt-4 border-t ${i === activeTestimonial ? 'border-white/20' : 'border-slate-100'}`}>
                  <p className={`text-sm font-semibold ${i === activeTestimonial ? 'text-green-300' : 'text-green-600'}`}>
                    {testimonial.outcome}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rank Score Calculator Section */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full mb-4">
              <Calculator className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-700">Interactive Tools</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
              Calculate Your Rank Score
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              See where you stand for University Entrance with our real-time NCEA calculator.
            </p>
          </div>
          <RankScoreCalculator />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Ready to Architect Your Future?
          </h2>
          <p className="text-xl text-indigo-100 mb-10 max-w-2xl mx-auto">
            Join thousands of students who've mapped their path to success with real data and validated assessments.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onGetStarted}
              className="px-10 py-5 bg-white text-indigo-600 text-lg font-bold rounded-2xl hover:shadow-2xl hover:-translate-y-1 transition-all inline-flex items-center justify-center gap-3"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onTakeAssessment}
              className="px-10 py-5 bg-white/10 text-white border border-white/30 text-lg font-bold rounded-2xl hover:bg-white/20 transition-all inline-flex items-center justify-center gap-3"
            >
              <Brain className="w-5 h-5" />
              Take Assessment First
            </button>
          </div>

          <p className="mt-8 text-indigo-200 flex flex-wrap items-center justify-center gap-4 text-sm">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4" /> No credit card required
            </span>
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4" /> GDPR compliant
            </span>
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4" /> Real university data
            </span>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                  N
                </div>
                <span className="text-xl font-bold text-white">Nexpert.app</span>
              </div>
              <p className="text-slate-400 mb-6">
                AI-powered academic planning with RIASEC, Tahatu, and real university rankings.
              </p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="ml-2 text-sm text-slate-400">4.9/5 rating</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-3 text-slate-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#assessments" className="hover:text-white transition-colors">Assessments</a></li>
                <li><a href="#universities" className="hover:text-white transition-colors">Universities</a></li>
                <li><button onClick={onViewPricing} className="hover:text-white transition-colors">Pricing</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Resources</h4>
              <ul className="space-y-3 text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">RIASEC Guide</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Tahatu Framework</a></li>
                <li><a href="#" className="hover:text-white transition-colors">NCEA Guide</a></li>
                <li><a href="#" className="hover:text-white transition-colors">IB Guide</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-3 text-slate-400">
                <li><a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">GDPR Rights</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-500 text-sm">
              2025 Nexpert.app. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="text-sm text-slate-400">GDPR Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-slate-400">AES-256 Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* CSS for animations */}
      <style>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(3deg); }
          50% { transform: translateY(-10px) rotate(3deg); }
        }

        @keyframes float-delayed {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-10px) rotate(-3deg); }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 3s ease-in-out infinite;
          animation-delay: 1.5s;
        }
      `}</style>
    </div>
  );
}
