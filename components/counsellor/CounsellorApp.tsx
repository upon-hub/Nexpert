import React, { useEffect, useState } from 'react';
import { counsellorApi, CounsellorMe } from '../../services/counsellorApi';
import CounsellorLogin from './CounsellorLogin';
import CohortDashboard from './CohortDashboard';
import StudentDetailView from './StudentDetailView';

export default function CounsellorApp() {
  const [me, setMe] = useState<CounsellorMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  async function loadMe() {
    setLoading(true);
    try {
      // No client-readable session to check up front — /me itself 401s when
      // there's no valid cookie, which the catch below treats as "logged out"
      // rather than surfacing an error banner.
      const data = await counsellorApi.me();
      setMe(data);
    } catch {
      setMe(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadMe(); }, []);

  async function handleLogout() {
    await counsellorApi.logout();
    setMe(null);
    setSelectedStudentId(null);
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading…</div>;
  }

  if (!me) {
    return <CounsellorLogin onLoggedIn={loadMe} />;
  }

  if (me.schools.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md text-center">
          <h2 className="text-lg font-semibold text-slate-800">No schools assigned</h2>
          <p className="text-sm text-slate-600 mt-2">
            Your counsellor account has no school assignments yet. Contact support.
          </p>
          <button onClick={handleLogout} className="mt-4 text-sm text-indigo-600 hover:underline">Sign out</button>
        </div>
      </div>
    );
  }

  // For the MVP demo we go straight into the first assigned school.
  const school = me.schools[0];

  if (selectedStudentId) {
    return (
      <StudentDetailView
        studentId={selectedStudentId}
        onBack={() => setSelectedStudentId(null)}
      />
    );
  }

  return (
    <CohortDashboard
      school={school}
      onSelectStudent={setSelectedStudentId}
      onLogout={handleLogout}
      counsellorName={me.counsellor.name + (me.counsellor.title ? ` · ${me.counsellor.title}` : '')}
    />
  );
}
