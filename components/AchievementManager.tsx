import React, { useState, useEffect } from 'react';
import { Achievement, AchievementCategory, AchievementLevel } from '../types';
import { 
  Plus, X, Award, Music, Trophy, GraduationCap, Users, Globe, 
  MessageSquare, Heart, Star, Edit2, Trash2, CheckCircle, Search,
  Sparkles
} from 'lucide-react';
import { validateAchievement } from '../services/achievementService';
import { getQuickAddTemplates, createAchievementFromTemplate, searchTemplates } from '../data/achievements/achievementTemplates';

interface AchievementManagerProps {
  achievements: Achievement[];
  onUpdate: (achievements: Achievement[]) => void;
  currentYear?: number;
}

const AchievementManager: React.FC<AchievementManagerProps> = ({ 
  achievements, 
  onUpdate,
  currentYear = new Date().getFullYear()
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | 'all'>('all');
  const [showTemplates, setShowTemplates] = useState(false);

  const [formData, setFormData] = useState<Partial<Achievement>>({
    category: 'award',
    title: '',
    description: '',
    level: undefined,
    year: currentYear,
    organization: '',
    verification: ''
  });

  const categories: Array<{ value: AchievementCategory | 'all'; label: string; icon: React.ReactNode }> = [
    { value: 'all', label: 'All', icon: <Star className="w-5 h-5" /> },
    { value: 'award', label: 'Awards', icon: <Award className="w-5 h-5" /> },
    { value: 'music', label: 'Music', icon: <Music className="w-5 h-5" /> },
    { value: 'sports', label: 'Sports', icon: <Trophy className="w-5 h-5" /> },
    { value: 'academy', label: 'Academy', icon: <GraduationCap className="w-5 h-5" /> },
    { value: 'debate', label: 'Debate', icon: <MessageSquare className="w-5 h-5" /> },
    { value: 'leadership', label: 'Leadership', icon: <Users className="w-5 h-5" /> },
    { value: 'culture', label: 'Culture', icon: <Globe className="w-5 h-5" /> },
    { value: 'communication', label: 'Communication', icon: <MessageSquare className="w-5 h-5" /> },
    { value: 'volunteer', label: 'Volunteer', icon: <Heart className="w-5 h-5" /> },
    { value: 'other', label: 'Other', icon: <Star className="w-5 h-5" /> }
  ];

  const commonLevels: AchievementLevel[] = [
    'bronze', 'silver', 'gold', 'platinum',
    'local', 'regional', 'national', 'international',
    'participant', 'finalist', 'winner', 'champion',
    'beginner', 'intermediate', 'advanced', 'expert'
  ];

  // Filter achievements
  const filteredAchievements = achievements.filter(a => {
    const matchesCategory = selectedCategory === 'all' || a.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAdd = () => {
    setIsAdding(true);
    setFormData({
      category: 'award',
      title: '',
      description: '',
      level: undefined,
      year: currentYear,
      organization: '',
      verification: ''
    });
  };

  const handleEdit = (achievement: Achievement) => {
    setEditingId(achievement.id);
    setFormData(achievement);
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this achievement?')) {
      onUpdate(achievements.filter(a => a.id !== id));
    }
  };

  const handleSave = () => {
    const achievementToSave: Partial<Achievement> = {
      ...formData,
      id: editingId || `ach_${Date.now()}`
    };

    const validation = validateAchievement(achievementToSave as Achievement);
    if (!validation.valid) {
      alert(`Please fix errors:\n${validation.errors.join('\n')}`);
      return;
    }

    if (editingId) {
      // Update existing
      onUpdate(achievements.map(a => a.id === editingId ? achievementToSave as Achievement : a));
      setEditingId(null);
    } else {
      // Add new
      onUpdate([...achievements, achievementToSave as Achievement]);
      setIsAdding(false);
    }

    // Reset form
    setFormData({
      category: 'award',
      title: '',
      description: '',
      level: undefined,
      year: currentYear,
      organization: '',
      verification: ''
    });
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({
      category: 'award',
      title: '',
      description: '',
      level: undefined,
      year: currentYear,
      organization: '',
      verification: ''
    });
  };

  const handleUseTemplate = (template: any) => {
    const achievement = createAchievementFromTemplate(template, currentYear);
    setFormData({
      ...achievement,
      id: undefined
    });
    setShowTemplates(false);
    setIsAdding(true);
  };

  const quickAddTemplates = getQuickAddTemplates();
  const searchResults = searchQuery ? searchTemplates(searchQuery) : [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-indigo-950">Achievements & Competencies</h3>
          <p className="text-sm text-slate-600 mt-1">
            Track your out-of-school achievements, awards, and skills
          </p>
        </div>
        <button
          onClick={handleAdd}
          className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Achievement
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search achievements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
              selectedCategory === cat.value
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat.icon}
            {cat.label}
          </button>
        ))}
      </div>

      {/* Quick Add Templates */}
      {isAdding && !editingId && (
        <div className="bg-indigo-50 rounded-2xl p-6 border-2 border-indigo-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-indigo-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Quick Add Common Achievements
            </h4>
            <button
              onClick={() => setShowTemplates(!showTemplates)}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              {showTemplates ? 'Hide' : 'Show'} Templates
            </button>
          </div>
          
          {showTemplates && (
            <div className="space-y-4">
              {quickAddTemplates.map((group, idx) => (
                <div key={idx}>
                  <h5 className="text-sm font-medium text-slate-600 mb-2">{group.category}</h5>
                  <div className="flex flex-wrap gap-2">
                    {group.templates.map((template, tIdx) => (
                      <button
                        key={tIdx}
                        onClick={() => handleUseTemplate(template)}
                        className="px-3 py-1.5 bg-white border border-indigo-200 rounded-lg text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition-all"
                      >
                        {template.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search Results */}
      {searchQuery && searchResults.length > 0 && (
        <div className="bg-emerald-50 rounded-2xl p-6 border-2 border-emerald-200">
          <h4 className="font-medium text-emerald-950 mb-3">Template Matches</h4>
          <div className="flex flex-wrap gap-2">
            {searchResults.slice(0, 5).map((template, idx) => (
              <button
                key={idx}
                onClick={() => handleUseTemplate(template)}
                className="px-3 py-1.5 bg-white border border-emerald-200 rounded-lg text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition-all"
              >
                {template.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {(isAdding || editingId) && (
        <div className="bg-white rounded-2xl p-6 border-2 border-indigo-200">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-xl font-medium text-indigo-950">
              {editingId ? 'Edit Achievement' : 'Add Achievement'}
            </h4>
            <button
              onClick={handleCancel}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as AchievementCategory })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 font-semibold"
              >
                {categories.filter(c => c.value !== 'all').map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Duke of Edinburgh Gold Award"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 font-semibold"
              />
            </div>

            {/* Level */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Level</label>
              <div className="flex gap-2 flex-wrap">
                {commonLevels.map(level => (
                  <button
                    key={level}
                    onClick={() => setFormData({ ...formData, level: formData.level === level ? undefined : level })}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      formData.level === level
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={typeof formData.level === 'string' && !commonLevels.includes(formData.level) ? formData.level : ''}
                onChange={(e) => setFormData({ ...formData, level: e.target.value as AchievementLevel })}
                placeholder="Or enter custom level (e.g., Grade 8)"
                className="w-full mt-2 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 font-semibold"
              />
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Year *</label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                min="2000"
                max={currentYear + 1}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 font-semibold"
              />
            </div>

            {/* Organization */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Organization</label>
              <input
                type="text"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                placeholder="e.g., Duke of Edinburgh International Award"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 font-semibold"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Additional details about this achievement..."
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 font-semibold resize-none"
              />
            </div>

            {/* Verification */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Verification (Optional)</label>
              <input
                type="text"
                value={formData.verification}
                onChange={(e) => setFormData({ ...formData, verification: e.target.value })}
                placeholder="Certificate number, reference, etc."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600 font-semibold"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSave}
                className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                {editingId ? 'Update' : 'Add'} Achievement
              </button>
              <button
                onClick={handleCancel}
                className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Achievements List */}
      <div className="space-y-4">
        {filteredAchievements.length === 0 ? (
          <div className="text-center py-3 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <Award className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-semibold">
              {searchQuery || selectedCategory !== 'all' 
                ? 'No achievements match your filters'
                : 'No achievements yet. Add your first achievement!'}
            </p>
          </div>
        ) : (
          filteredAchievements.map(achievement => {
            const categoryIcon = categories.find(c => c.value === achievement.category)?.icon || <Star className="w-5 h-5" />;
            return (
              <div
                key={achievement.id}
                className="bg-white rounded-2xl p-6 border-2 border-slate-200 hover:border-indigo-300 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        {categoryIcon}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-medium text-indigo-950">{achievement.title}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs font-medium text-slate-400 uppercase">
                            {achievement.category}
                          </span>
                          {achievement.level && (
                            <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">
                              {typeof achievement.level === 'string' 
                                ? achievement.level.charAt(0).toUpperCase() + achievement.level.slice(1)
                                : achievement.level}
                            </span>
                          )}
                          <span className="text-xs text-slate-500">
                            {achievement.year}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {achievement.description && (
                      <p className="text-sm text-slate-600 mt-2">{achievement.description}</p>
                    )}
                    
                    {achievement.organization && (
                      <p className="text-xs text-slate-500 mt-2">
                        Awarded by: {achievement.organization}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(achievement)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-5 h-5 text-slate-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(achievement.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Summary */}
      {achievements.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border-2 border-indigo-200">
          <h4 className="font-medium text-indigo-950 mb-3">Achievement Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-lg font-medium text-indigo-950">{achievements.length}</div>
              <div className="text-xs text-slate-600">Total Achievements</div>
            </div>
            <div>
              <div className="text-lg font-medium text-indigo-950">
                {new Set(achievements.map(a => a.category)).size}
              </div>
              <div className="text-xs text-slate-600">Categories</div>
            </div>
            <div>
              <div className="text-lg font-medium text-indigo-950">
                {achievements.filter(a => a.category === 'award').length}
              </div>
              <div className="text-xs text-slate-600">Awards</div>
            </div>
            <div>
              <div className="text-lg font-medium text-indigo-950">
                {achievements.filter(a => a.category === 'leadership').length}
              </div>
              <div className="text-xs text-slate-600">Leadership Roles</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AchievementManager;
