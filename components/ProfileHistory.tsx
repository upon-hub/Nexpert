import React, { useEffect, useState } from 'react';
import { ProfileRevision, StudentProfile } from '../types';
import { profilesApi } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { Clock, User, ArrowLeft, GitCompare, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

interface ProfileHistoryProps {
  studentId: string;
  onBack: () => void;
  onRestore?: (profileId: string) => void;
}

const FIELDS_TO_COMPARE: (keyof StudentProfile)[] = [
  'name', 'age', 'school', 'curriculum', 'currentYearLevel', 'targetYearLevel',
  'sports', 'interests', 'degreeTarget', 'majorTarget', 'acceleratedSubjects',
  'profileColor', 'schoolReportSummary', 'targetUniversities',
];

function diffSnapshots(rev1: ProfileRevision, rev2: ProfileRevision): ProfileRevision['changes'] {
  const differences: ProfileRevision['changes'] = [];
  FIELDS_TO_COMPARE.forEach(field => {
    const v1 = (rev1.snapshot as any)?.[field];
    const v2 = (rev2.snapshot as any)?.[field];
    if (Array.isArray(v1) && Array.isArray(v2)) {
      if (JSON.stringify(v1) !== JSON.stringify(v2)) differences.push({ field, oldValue: v1, newValue: v2 });
    } else if (v1 !== v2) {
      differences.push({ field, oldValue: v1, newValue: v2 });
    }
  });
  return differences;
}

const ProfileHistory: React.FC<ProfileHistoryProps> = ({ studentId, onBack, onRestore }) => {
  const { user } = useAuth();
  const [revisions, setRevisions] = useState<ProfileRevision[]>([]);
  const [selectedRevisions, setSelectedRevisions] = useState<[string | null, string | null]>([null, null]);
  const [expandedRevision, setExpandedRevision] = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const loadRevisions = () => {
    profilesApi.getHistory(studentId).then(setRevisions).catch(err => {
      console.error('Failed to load profile history:', err);
    });
  };

  useEffect(() => {
    loadRevisions();
  }, [studentId]);

  const handleCompare = (revisionId1: string, revisionId2: string) => {
    setSelectedRevisions([revisionId1, revisionId2]);
  };

  const handleRestore = async (revisionId: string) => {
    if (!user) return;

    if (window.confirm('Are you sure you want to restore this profile version? This will create a new revision.')) {
      setRestoreError(null);
      try {
        await profilesApi.restore(studentId, revisionId);
        loadRevisions();
        if (onRestore) {
          onRestore(studentId);
        }
        alert('Profile restored successfully!');
      } catch (error: any) {
        setRestoreError(error?.message || 'Failed to restore profile');
      }
    }
  };

  const rev1 = revisions.find(r => r.id === selectedRevisions[0]) || null;
  const rev2 = revisions.find(r => r.id === selectedRevisions[1]) || null;
  const comparison = rev1 && rev2
    ? { revision1: rev1, revision2: rev2, differences: diffSnapshots(rev1, rev2) }
    : null;

  const formatDate = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-NZ', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getChangedBy = (revision: ProfileRevision): string => {
    const changedByName = (revision as any).changedByName;
    if (changedByName) return changedByName;
    if (user && user.id === revision.changedBy) {
      return user.name || 'Unknown User';
    }
    return 'Unknown User';
  };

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
            <h1 className="text-lg font-serif font-semibold text-indigo-950">Profile History</h1>
            <p className="text-slate-400 font-medium mt-1">
              {revisions.length} revision{revisions.length !== 1 ? 's' : ''} tracked
            </p>
          </div>
        </div>
      </div>

      {restoreError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm">
          {restoreError}
        </div>
      )}

      {/* Comparison View */}
      {comparison && (
        <div className="bg-white rounded-xl p-5 border border-indigo-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-indigo-950 flex items-center gap-3">
              <GitCompare className="w-6 h-6" />
              Comparison
            </h2>
            <button
              onClick={() => setSelectedRevisions([null, null])}
              className="px-4 py-2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">
                Revision {comparison.revision1.revisionNumber}
              </p>
              <p className="text-sm text-slate-600">{formatDate(comparison.revision1.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-2">
                Revision {comparison.revision2.revisionNumber}
              </p>
              <p className="text-sm text-slate-600">{formatDate(comparison.revision2.createdAt)}</p>
            </div>
          </div>
          <div className="space-y-3">
            {comparison.differences.length > 0 ? (
              comparison.differences.map((diff, i) => (
                <div key={i} className="p-4 bg-slate-50 rounded-2xl">
                  <p className="font-medium text-slate-700 mb-2 capitalize">{diff.field}</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-red-600 font-semibold mb-1">Old Value</p>
                      <p className="text-slate-600">
                        {Array.isArray(diff.oldValue) 
                          ? diff.oldValue.join(', ') 
                          : String(diff.oldValue || 'N/A')}
                      </p>
                    </div>
                    <div>
                      <p className="text-emerald-600 font-semibold mb-1">New Value</p>
                      <p className="text-slate-600">
                        {Array.isArray(diff.newValue) 
                          ? diff.newValue.join(', ') 
                          : String(diff.newValue || 'N/A')}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-4">No differences found</p>
            )}
          </div>
        </div>
      )}

      {/* Revision Timeline */}
      {revisions.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-100 text-center">
          <div className="w-24 h-24 bg-indigo-50 rounded-xl flex items-center justify-center mx-auto mb-6">
            <Clock className="w-12 h-12 text-indigo-600" />
          </div>
          <h3 className="text-lg font-medium text-indigo-950 mb-2">No History Yet</h3>
          <p className="text-slate-500">
            Profile revisions will appear here as you make changes.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {revisions.map((revision, index) => {
            const isExpanded = expandedRevision === revision.id;
            const isSelected = selectedRevisions.includes(revision.id);
            const isLatest = index === 0;

            return (
              <div
                key={revision.id}
                className={`bg-white rounded-xl p-6 border ${
                  isLatest ? 'border-indigo-200 shadow-sm' : 'border-slate-100'
                } transition-all`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {isLatest && (
                        <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-medium rounded-full uppercase tracking-widest">
                          Current
                        </span>
                      )}
                      <h3 className="text-xl font-medium text-indigo-950">
                        Revision {revision.revisionNumber}
                      </h3>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {formatDate(revision.createdAt)}
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {getChangedBy(revision)}
                      </div>
                      <div className="text-slate-400">
                        {revision.changes.length} change{revision.changes.length !== 1 ? 's' : ''}
                      </div>
                    </div>

                    {isExpanded && revision.changes.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {revision.changes.map((change, i) => (
                          <div key={i} className="p-3 bg-slate-50 rounded-xl">
                            <p className="font-semibold text-slate-700 capitalize mb-1">{change.field}</p>
                            <div className="text-sm text-slate-600">
                              <span className="text-red-600">Old: </span>
                              {Array.isArray(change.oldValue) 
                                ? change.oldValue.join(', ') 
                                : String(change.oldValue || 'N/A')}
                              {' → '}
                              <span className="text-emerald-600">New: </span>
                              {Array.isArray(change.newValue) 
                                ? change.newValue.join(', ') 
                                : String(change.newValue || 'N/A')}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    {!isLatest && (
                      <button
                        onClick={() => handleRestore(revision.id)}
                        className="p-3 hover:bg-emerald-50 rounded-xl transition-colors"
                        title="Restore this version"
                      >
                        <RotateCcw className="w-5 h-5 text-emerald-600" />
                      </button>
                    )}
                    {revisions.length > 1 && (
                      <button
                        onClick={() => {
                          if (selectedRevisions[0] === null) {
                            setSelectedRevisions([revision.id, null]);
                          } else if (selectedRevisions[1] === null && selectedRevisions[0] !== revision.id) {
                            handleCompare(selectedRevisions[0], revision.id);
                          } else {
                            setSelectedRevisions([revision.id, null]);
                          }
                        }}
                        className={`p-3 rounded-xl transition-colors ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'hover:bg-indigo-50 text-indigo-600'
                        }`}
                        title="Compare revisions"
                      >
                        <GitCompare className="w-5 h-5" />
                      </button>
                    )}
                    {revision.changes.length > 0 && (
                      <button
                        onClick={() => setExpandedRevision(isExpanded ? null : revision.id)}
                        className="p-3 hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProfileHistory;
