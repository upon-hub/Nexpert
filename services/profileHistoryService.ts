import { StudentProfile, ProfileRevision } from '../types';
import { db } from './mockDb';

export const profileHistoryService = {
  // Create a new revision when profile is updated
  createRevision: (
    studentId: string,
    oldProfile: StudentProfile,
    newProfile: StudentProfile,
    changedBy: string
  ): ProfileRevision => {
    const revisions = profileHistoryService.getRevisions(studentId);
    const revisionNumber = revisions.length + 1;

    // Calculate changes
    const changes: ProfileRevision['changes'] = [];
    const fieldsToTrack: (keyof StudentProfile)[] = [
      'name', 'age', 'school', 'curriculum', 'currentYearLevel', 'targetYearLevel',
      'sports', 'interests', 'degreeTarget', 'majorTarget', 'acceleratedSubjects',
      'profileColor', 'schoolReportSummary', 'targetUniversities'
    ];

    fieldsToTrack.forEach(field => {
      const oldValue = oldProfile[field];
      const newValue = newProfile[field];
      
      // Deep comparison for arrays
      if (Array.isArray(oldValue) && Array.isArray(newValue)) {
        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          changes.push({ field, oldValue, newValue });
        }
      } else if (oldValue !== newValue) {
        changes.push({ field, oldValue, newValue });
      }
    });

    const revision: ProfileRevision = {
      id: `rev_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      studentId,
      revisionNumber,
      createdAt: new Date().toISOString(),
      changedBy,
      changes,
      snapshot: { ...newProfile }
    };

    const allRevisions = profileHistoryService.getAllRevisions();
    allRevisions.push(revision);
    localStorage.setItem('nexpert_profile_revisions', JSON.stringify(allRevisions));

    return revision;
  },

  // Get all revisions for a student
  getRevisions: (studentId: string): ProfileRevision[] => {
    const allRevisions = profileHistoryService.getAllRevisions();
    return allRevisions
      .filter(r => r.studentId === studentId)
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateB - dateA; // Most recent first
      });
  },

  // Get all revisions (internal)
  getAllRevisions: (): ProfileRevision[] => {
    const saved = localStorage.getItem('nexpert_profile_revisions');
    return saved ? JSON.parse(saved) : [];
  },

  // Get a specific revision
  getRevision: (revisionId: string): ProfileRevision | null => {
    const allRevisions = profileHistoryService.getAllRevisions();
    return allRevisions.find(r => r.id === revisionId) || null;
  },

  // Compare two revisions
  compareRevisions: (revisionId1: string, revisionId2: string): {
    revision1: ProfileRevision;
    revision2: ProfileRevision;
    differences: ProfileRevision['changes'];
  } | null => {
    const rev1 = profileHistoryService.getRevision(revisionId1);
    const rev2 = profileHistoryService.getRevision(revisionId2);

    if (!rev1 || !rev2) return null;

    const differences: ProfileRevision['changes'] = [];
    const profile1 = rev1.snapshot;
    const profile2 = rev2.snapshot;

    const fieldsToCompare: (keyof StudentProfile)[] = [
      'name', 'age', 'school', 'curriculum', 'currentYearLevel', 'targetYearLevel',
      'sports', 'interests', 'degreeTarget', 'majorTarget', 'acceleratedSubjects',
      'profileColor', 'schoolReportSummary', 'targetUniversities'
    ];

    fieldsToCompare.forEach(field => {
      const value1 = profile1[field];
      const value2 = profile2[field];

      if (Array.isArray(value1) && Array.isArray(value2)) {
        if (JSON.stringify(value1) !== JSON.stringify(value2)) {
          differences.push({ field, oldValue: value1, newValue: value2 });
        }
      } else if (value1 !== value2) {
        differences.push({ field, oldValue: value1, newValue: value2 });
      }
    });

    return {
      revision1: rev1,
      revision2: rev2,
      differences
    };
  },

  // Restore a profile to a previous revision
  restoreRevision: (revisionId: string, changedBy: string): StudentProfile => {
    const revision = profileHistoryService.getRevision(revisionId);
    if (!revision) {
      throw new Error('Revision not found');
    }

    const currentProfile = db.getStudents().find(s => s.id === revision.studentId);
    if (!currentProfile) {
      throw new Error('Student profile not found');
    }

    // Create new revision for the restore action
    const restoredProfile: StudentProfile = {
      ...revision.snapshot,
      updatedAt: new Date().toISOString()
    };

    profileHistoryService.createRevision(
      revision.studentId,
      currentProfile,
      restoredProfile,
      changedBy
    );

    // Save the restored profile
    db.saveStudent(restoredProfile);

    return restoredProfile;
  },

  // Get revision timeline for a student
  getTimeline: (studentId: string): ProfileRevision[] => {
    return profileHistoryService.getRevisions(studentId);
  },

  // Get latest revision for a student
  getLatestRevision: (studentId: string): ProfileRevision | null => {
    const revisions = profileHistoryService.getRevisions(studentId);
    return revisions.length > 0 ? revisions[0] : null;
  },

  // Delete revisions for a student (cleanup)
  deleteRevisions: (studentId: string): void => {
    const allRevisions = profileHistoryService.getAllRevisions();
    const filtered = allRevisions.filter(r => r.studentId !== studentId);
    localStorage.setItem('nexpert_profile_revisions', JSON.stringify(filtered));
  }
};
