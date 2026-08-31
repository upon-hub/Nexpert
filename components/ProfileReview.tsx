import React, { useState, useEffect } from 'react';
import { StudentProfile, CurriculumType } from '../types';
import { profilesApi } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { UNIVERSITY_DB } from '../services/universityData';
import CurriculumFitCard from './CurriculumFitCard';
import {
  Save, Edit2, X, User, Calendar, BookOpen, Target, MapPin, 
  Award, GraduationCap, Clock, CheckCircle, ArrowLeft, History
} from 'lucide-react';

interface ProfileReviewProps {
  profileId: string;
  onBack: () => void;
  onSave: () => void;
}

const ProfileReview: React.FC<ProfileReviewProps> = ({ profileId, onBack, onSave }) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<StudentProfile>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<any[]>([]);

  useEffect(() => {
    profilesApi.getById(profileId).then(found => {
      setProfile(found);
      setEditForm({ ...found });
    }).catch(err => {
      console.error('Failed to load profile:', err);
    });
    profilesApi.getHistory(profileId).then(setRevisions).catch(err => {
      console.error('Failed to load profile history:', err);
    });
  }, [profileId]);

  const handleSave = async () => {
    if (!profile || !user) return;

    setSaving(true);
    setSaveError(null);
    try {
      // The backend computes the diff and records a revision automatically.
      const updatedProfile = await profilesApi.update(profile.id, editForm);
      setProfile(updatedProfile);
      setEditForm({ ...updatedProfile });
      setIsEditing(false);
      onSave();
    } catch (error: any) {
      console.error('Error saving profile:', error);
      setSaveError(error?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date?: Date | string): string => {
    if (!date) return 'Never';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-NZ', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-slate-400 font-medium">Loading profile...</div>
      </div>
    );
  }

  const selectedUniObj = UNIVERSITY_DB.find(u => u.name === editForm.targetUniversities?.[0] || profile.targetUniversities[0]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-3 hover:bg-slate-50 rounded-2xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </button>
          <div>
            <h1 className="text-lg font-serif font-semibold text-indigo-950">
              {isEditing ? 'Edit Profile' : 'Profile Review'}
            </h1>
            <p className="text-slate-400 font-medium mt-1">
              {isEditing ? 'Update profile information' : 'Review and manage profile details'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isEditing ? (
            <>
              {saveError && (
                <p className="text-sm text-red-600 mr-2">{saveError}</p>
              )}
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditForm({ ...profile });
                  setSaveError(null);
                }}
                className="px-6 py-3 border border-slate-200 text-slate-600 rounded-2xl font-medium hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-3 bg-indigo-600 text-white rounded-2xl font-medium shadow-sm flex items-center gap-2 hover:scale-105 transition-all disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-3 bg-indigo-600 text-white rounded-2xl font-medium shadow-sm flex items-center gap-2 hover:scale-105 transition-all"
            >
              <Edit2 className="w-5 h-5" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Basic Information */}
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
              <User className="w-6 h-6 text-indigo-600" />
            </div>
            <h2 className="text-lg font-medium text-indigo-950">Basic Information</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.name || ''}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                />
              ) : (
                <p className="text-lg font-medium text-indigo-950 mt-1">{profile.name}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Age</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={editForm.age || ''}
                    onChange={(e) => setEditForm({ ...editForm, age: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                  />
                ) : (
                  <p className="text-lg font-medium text-indigo-950 mt-1">{profile.age}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">School</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.school || ''}
                    onChange={(e) => setEditForm({ ...editForm, school: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                  />
                ) : (
                  <p className="text-lg font-medium text-indigo-950 mt-1">{profile.school}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Academic Information */}
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-indigo-600" />
            </div>
            <h2 className="text-lg font-medium text-indigo-950">Academic Details</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Curriculum</label>
              {isEditing ? (
                <select
                  value={editForm.curriculum || 'NCEA'}
                  onChange={(e) => setEditForm({ ...editForm, curriculum: e.target.value as CurriculumType })}
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                >
                  <option value="NCEA">NCEA</option>
                  <option value="IB">IB</option>
                  <option value="Cambridge">Cambridge</option>
                </select>
              ) : (
                <p className="text-lg font-medium text-indigo-950 mt-1">{profile.curriculum}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Current Year</label>
                {isEditing ? (
                  <input
                    type="number"
                    min="9"
                    max="13"
                    value={editForm.currentYearLevel || ''}
                    onChange={(e) => setEditForm({ ...editForm, currentYearLevel: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                  />
                ) : (
                  <p className="text-lg font-medium text-indigo-950 mt-1">Year {profile.currentYearLevel}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Target Year</label>
                {isEditing ? (
                  <input
                    type="number"
                    min="9"
                    max="13"
                    value={editForm.targetYearLevel || ''}
                    onChange={(e) => setEditForm({ ...editForm, targetYearLevel: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                  />
                ) : (
                  <p className="text-lg font-medium text-indigo-950 mt-1">Year {profile.targetYearLevel}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Goals & Targets */}
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
              <Target className="w-6 h-6 text-indigo-600" />
            </div>
            <h2 className="text-lg font-medium text-indigo-950">Goals & Targets</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Target University</label>
              {isEditing ? (
                <select
                  value={editForm.targetUniversities?.[0] || ''}
                  onChange={(e) => setEditForm({ ...editForm, targetUniversities: e.target.value ? [e.target.value] : [] })}
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                >
                  <option value="">Select University</option>
                  {UNIVERSITY_DB.map(u => (
                    <option key={u.id} value={u.name}>{u.name}</option>
                  ))}
                </select>
              ) : (
                <p className="text-lg font-medium text-indigo-950 mt-1">
                  {profile.targetUniversities[0] || 'Not set'}
                </p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Degree Target</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.degreeTarget || ''}
                  onChange={(e) => setEditForm({ ...editForm, degreeTarget: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                />
              ) : (
                <p className="text-lg font-medium text-indigo-950 mt-1">{profile.degreeTarget || 'Not set'}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Major Target</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.majorTarget || ''}
                  onChange={(e) => setEditForm({ ...editForm, majorTarget: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1"
                />
              ) : (
                <p className="text-lg font-medium text-indigo-950 mt-1">{profile.majorTarget || 'Not set'}</p>
              )}
            </div>
          </div>
        </div>

        {/* Interests & Activities */}
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
              <Award className="w-6 h-6 text-indigo-600" />
            </div>
            <h2 className="text-lg font-medium text-indigo-950">Interests & Activities</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Interests</label>
              {isEditing ? (
                <textarea
                  value={editForm.interests?.join(', ') || ''}
                  onChange={(e) => setEditForm({ ...editForm, interests: e.target.value.split(',').map(i => i.trim()).filter(i => i) })}
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1 h-24 resize-none"
                  placeholder="Separate interests with commas"
                />
              ) : (
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.interests.length > 0 ? (
                    profile.interests.map((interest, i) => (
                      <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-semibold">
                        {interest}
                      </span>
                    ))
                  ) : (
                    <p className="text-slate-400">No interests listed</p>
                  )}
                </div>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Sports</label>
              {isEditing ? (
                <textarea
                  value={editForm.sports?.join(', ') || ''}
                  onChange={(e) => setEditForm({ ...editForm, sports: e.target.value.split(',').map(s => s.trim()).filter(s => s) })}
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 font-medium mt-1 h-24 resize-none"
                  placeholder="Separate sports with commas"
                />
              ) : (
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.sports.length > 0 ? (
                    profile.sports.map((sport, i) => (
                      <span key={i} className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-sm font-semibold">
                        {sport}
                      </span>
                    ))
                  ) : (
                    <p className="text-slate-400">No sports listed</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <CurriculumFitCard profileId={profile.id} />

      {/* Metadata */}
      <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-indigo-600" />
          </div>
          <h2 className="text-lg font-medium text-indigo-950">Profile History</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-1">Created</p>
            <p className="text-lg font-medium text-indigo-950">{formatDate(profile.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-1">Last Updated</p>
            <p className="text-lg font-medium text-indigo-950">{formatDate(profile.updatedAt)}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-1">Revisions</p>
            <p className="text-lg font-medium text-indigo-950">{revisions.length} revision{revisions.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileReview;
