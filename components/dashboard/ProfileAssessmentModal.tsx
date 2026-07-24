import React, { useState } from 'react';
import AssessmentWizard from '../AssessmentWizard';
import { AssessmentProfile, StudentProfile } from '../../types';
import { db } from '../../services/mockDb';
import { profileHistoryService } from '../../services/profileHistoryService';
import { useAuth } from '../../context/AuthContext';
import { X, Sparkles } from 'lucide-react';

interface ProfileAssessmentModalProps {
  profile: StudentProfile;
  onClose: () => void;
}

export const ProfileAssessmentModal: React.FC<ProfileAssessmentModalProps> = ({
  profile,
  onClose
}) => {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);

  const handleComplete = (assessment: AssessmentProfile) => {
    const original = db.getStudentById(profile.id);
    const updated: StudentProfile = {
      ...profile,
      assessmentProfile: assessment,
      assessmentCompleted: true,
      assessmentDate: new Date().toISOString(),
      interests: assessment.aiRecommendations?.suggestedMajors?.length
        ? assessment.aiRecommendations.suggestedMajors.slice(0, 5)
        : profile.interests,
      updatedAt: new Date().toISOString()
    };

    if (original && user) {
      profileHistoryService.createRevision(original.id, original, updated, user.id);
    }

    db.saveStudent(updated);
    setSaved(true);
  };

  if (saved) {
    return (
      <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-lg w-full p-8 text-center shadow-2xl">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-950 mb-2">Assessment saved</h2>
          <p className="text-slate-500 mb-6">
            {profile.name}'s RIASEC / Tahatū results have been linked to their profile and used to update interests.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-indigo-950 text-white rounded-xl font-semibold hover:bg-indigo-900 transition-all"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[100] flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Complete assessment for {profile.name}</h2>
            <p className="text-sm text-slate-500">Take RIASEC and Tahatū to make the profile more realistic.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-50 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          <AssessmentWizard
            onComplete={handleComplete}
            onSkip={onClose}
            profileId={profile.id}
          />
        </div>
      </div>
    </div>
  );
};

export default ProfileAssessmentModal;
