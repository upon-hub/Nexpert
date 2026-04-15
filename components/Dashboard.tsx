
import React from 'react';
import { StudentProfile, AIResponse } from '../types';
import TraditionalPathDashboard from './pathDashboards/TraditionalPathDashboard';
import EmergingPathDashboard from './pathDashboards/EmergingPathDashboard';
import HybridPathDashboard from './pathDashboards/HybridPathDashboard';
import ExploringPathDashboard from './pathDashboards/ExploringPathDashboard';

interface DashboardProps {
  student: StudentProfile;
  plan: AIResponse | null;
}

const Dashboard: React.FC<DashboardProps> = ({ student, plan }) => {
  const learningPath = student.learningPath || 'traditional';

  switch (learningPath) {
    case 'traditional':
      return <TraditionalPathDashboard student={student} plan={plan} />;
    case 'emerging':
      return <EmergingPathDashboard student={student} plan={plan} />;
    case 'hybrid':
      return <HybridPathDashboard student={student} plan={plan} />;
    case 'exploring':
      return <ExploringPathDashboard student={student} plan={plan} />;
    default:
      return <TraditionalPathDashboard student={student} plan={plan} />;
  }
};

export default Dashboard;
