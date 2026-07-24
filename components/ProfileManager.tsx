import React, { useState, useEffect } from 'react';
import { StudentProfile } from '../types';
import { db } from '../services/mockDb';
import { useAuth } from '../context/AuthContext';
import { profileHistoryService } from '../services/profileHistoryService';
import { 
  PlusCircle, Edit2, Trash2, Eye, Copy, Calendar, CheckCircle, 
  Clock, Target, MapPin, ChevronRight, User, Users, GraduationCap
} from 'lucide-react';
import ProfileCompletionChecklist from './dashboard/ProfileCompletionChecklist';

interface ProfileManagerProps {
  onSelectProfile: (profileId: string) => void;
  onEditProfile: (profileId: string) => void;
  onAddNew: () => void;
  onRunAssessment?: (profileId: string) => void;
}

const ProfileManager: React.FC<ProfileManagerProps> = ({ onSelectProfile, onEditProfile, onAddNew, onRunAssessment }) => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = () => {
    if (!user) return;

    let userProfiles: StudentProfile[] = [];
    
    if (user.accountType === 'parent') {
      // Get all profiles for this parent
      userProfiles = db.getStudents(user.id);
    } else {
      // Get standalone profiles for student
      userProfiles = db.getStudents('standalone_user').filter(
        p => p.parentId === 'standalone_user'
      );
    }

    // Sort by updatedAt (most recent first)
    userProfiles.sort((a, b) => {
      const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return dateB - dateA;
    });

    setProfiles(userProfiles);
    setLoading(false);
  };

  const handleDelete = (profileId: string) => {
    if (window.confirm('Are you sure you want to delete this profile? This action cannot be undone.')) {
      db.deleteStudent(profileId);
      profileHistoryService.deleteRevisions(profileId);
      loadProfiles();
    }
  };

  const handleDuplicate = (profile: StudentProfile) => {
    const duplicated: StudentProfile = {
      ...profile,
      id: `s${Date.now()}`,
      name: `${profile.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.saveStudent(duplicated);
    loadProfiles();
  };

  const getProfileCompletion = (profile: StudentProfile): number => {
    let completed = 0;
    let total = 0;

    const checkField = (value: any) => {
      total++;
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          if (value.length > 0) completed++;
        } else {
          completed++;
        }
      }
    };

    checkField(profile.name);
    checkField(profile.age);
    checkField(profile.school);
    checkField(profile.curriculum);
    checkField(profile.currentYearLevel);
    checkField(profile.interests);
    checkField(profile.degreeTarget);
    checkField(profile.majorTarget);
    checkField(profile.targetUniversities);

    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const formatDate = (date?: Date | string): string => {
    if (!date) return 'Never';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-NZ', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-slate-400 font-medium">Loading profiles...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-950">
            {user?.accountType === 'parent' ? 'Student Profiles' : 'My Profile'}
          </h1>
          <p className="text-slate-400 font-medium mt-2">
            {profiles.length === 0 
              ? 'No profiles yet. Create your first profile to get started.'
              : `${profiles.length} profile${profiles.length !== 1 ? 's' : ''} found`
            }
          </p>
        </div>
        <button
          onClick={onAddNew}
          className="w-full sm:w-auto px-5 py-3 bg-blue-700 text-white rounded-xl font-medium shadow-sm flex items-center justify-center gap-2 hover:bg-blue-800 transition-all"
        >
          <PlusCircle className="w-5 h-5" /> Add {user?.accountType === 'parent' ? 'Student' : 'Profile'}
        </button>
      </div>

      {profiles.length === 0 ? (
        <div className="bg-white rounded-2xl p-5 sm:p-5 border border-slate-100 text-center">
          <div className="w-24 h-24 bg-indigo-50 rounded-xl flex items-center justify-center mx-auto mb-6">
            <User className="w-12 h-12 text-indigo-600" />
          </div>
          <h3 className="text-lg font-medium text-indigo-950 mb-2">No Profiles Yet</h3>
          <p className="text-slate-500 mb-4 max-w-md mx-auto">
            Create your first student profile to start architecting their academic journey.
          </p>
          <button
            onClick={onAddNew}
            className="w-full sm:w-auto px-4 sm:px-5 py-4 sm:py-5 bg-indigo-600 text-white rounded-2xl font-medium shadow-sm hover:scale-105 transition-all"
          >
            Create First Profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {profiles.map(profile => {
            const completion = getProfileCompletion(profile);
            const latestRevision = profileHistoryService.getLatestRevision(profile.id);
            const revisions = profileHistoryService.getRevisions(profile.id);

            return (
              <div
                key={profile.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-sm transition-all flex flex-col group relative overflow-hidden"
              >
                {/* Profile Color Indicator */}
                <div className={`absolute top-0 left-0 right-0 h-2 bg-${profile.profileColor}-600`}></div>

                <div className="flex items-start justify-between mb-6">
                  <div className={`w-10 h-10 rounded-2xl bg-${profile.profileColor}-600 text-white flex items-center justify-center text-lg font-serif font-medium shadow-sm`}>
                    {profile.name[0]}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEditProfile(profile.id)}
                      className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
                      title="Edit Profile"
                    >
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                      onClick={() => handleDuplicate(profile)}
                      className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
                      title="Duplicate Profile"
                    >
                      <Copy className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(profile.id)}
                      className="p-2 hover:bg-red-50 rounded-xl transition-colors"
                      title="Delete Profile"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 space-y-4 mb-6">
                  <div>
                    <h3 className="text-xl font-semibold text-slate-950 leading-tight group-hover:text-blue-700 transition-colors">
                      {profile.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mt-1">
                      Year {profile.currentYearLevel} — {profile.curriculum}
                    </p>
                  </div>

                  {/* Completion Progress */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium uppercase tracking-widest">Profile Complete</span>
                      <span className={`font-semibold ${completion === 100 ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {completion}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${completion === 100 ? 'bg-emerald-600' : 'bg-indigo-600'}`}
                        style={{ width: `${completion}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Profile Details */}
                  <div className="space-y-2 text-sm">
                    {profile.degreeTarget && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Target className="w-4 h-4 text-slate-300" />
                        <span className="truncate">{profile.degreeTarget}</span>
                      </div>
                    )}
                    {profile.targetUniversities.length > 0 && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin className="w-4 h-4 text-slate-300" />
                        <span className="truncate">{profile.targetUniversities[0]}</span>
                      </div>
                    )}
                  </div>

                  {/* Completion Checklist */}
                  {(completion < 100 || !profile.assessmentProfile) && (
                    <div className="pt-2">
                      <ProfileCompletionChecklist
                        profile={profile}
                        onEdit={() => onEditProfile(profile.id)}
                        onAssess={() => onRunAssessment && onRunAssessment(profile.id)}
                      />
                    </div>
                  )}

                  {/* Revision Info */}
                  {latestRevision && (
                    <div className="pt-4 border-t border-slate-50">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span>Last updated {formatDate(latestRevision.createdAt)}</span>
                      </div>
                      {revisions.length > 1 && (
                        <div className="text-xs text-slate-400 mt-1">
                          {revisions.length} revision{revisions.length !== 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => onSelectProfile(profile.id)}
                    className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-black transition-all flex items-center justify-center gap-2"
                  >
                    <Eye className="w-5 h-5" />
                    View
                  </button>
                  <button
                    onClick={() => onEditProfile(profile.id)}
                    className="px-4 sm:px-6 py-4 bg-slate-50 text-slate-700 rounded-xl font-medium hover:bg-slate-100 transition-all"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProfileManager;
