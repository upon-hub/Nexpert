
import { ParentProfile, StudentProfile } from '../types';

// ============================================================================
// DATABASE CONFIGURATION
// ============================================================================

// Storage keys for LocalStorage
const STORAGE_KEYS = {
  PARENTS: 'sfp_parents',
  STUDENTS: 'sfp_students'
};

// ============================================================================
// INITIAL DATA STRUCTURES (Empty for production)
// ============================================================================

// No mock data - users will create their own profiles
const INITIAL_PARENTS: ParentProfile[] = [];

const INITIAL_STUDENTS: StudentProfile[] = [];

// ============================================================================
// SAMPLE DATA (Optional - for development/demo purposes only)
// Can be loaded via db.loadSampleData() if needed
// ============================================================================

const SAMPLE_PARENTS: ParentProfile[] = [
  { id: "p_demo_1", name: "Demo Family", email: "demo@nexpert.co.nz" }
];

const SAMPLE_STUDENTS: StudentProfile[] = [
  {
    id: "s_demo_1",
    parentId: "p_demo_1",
    name: "Demo Student",
    age: 16,
    school: "Demo School",
    curriculum: "NCEA",
    currentYearLevel: 12,
    targetYearLevel: 13,
    interests: ["Engineering", "Technology"],
    sports: ["Sports"],
    acceleratedSubjects: [],
    profileColor: "blue",
    schoolReportSummary: "This is a demo profile for testing.",
    targetUniversities: ["University of Auckland"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const db = {
  // ============================================================================
  // PARENT OPERATIONS
  // ============================================================================

  getParents: (): ParentProfile[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.PARENTS);
    return saved ? JSON.parse(saved) : INITIAL_PARENTS;
  },

  getParentById: (id: string): ParentProfile | undefined => {
    const parents = db.getParents();
    return parents.find(p => p.id === id);
  },

  saveParent: (parent: ParentProfile): void => {
    const parents = db.getParents();
    const exists = parents.findIndex(p => p.id === parent.id);
    if (exists > -1) parents[exists] = parent;
    else parents.push(parent);
    localStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(parents));
  },

  deleteParent: (id: string): void => {
    // Also delete all associated students
    const students = db.getStudents().filter(s => s.parentId !== id);
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));

    // Delete parent
    const parents = db.getParents().filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(parents));
  },

  // ============================================================================
  // STUDENT OPERATIONS
  // ============================================================================

  getStudents: (parentId?: string): StudentProfile[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    const all: StudentProfile[] = saved ? JSON.parse(saved) : INITIAL_STUDENTS;
    if (!parentId) return all;
    return all.filter(s => s.parentId === parentId);
  },

  getStudentById: (id: string): StudentProfile | undefined => {
    const students = db.getStudents();
    return students.find(s => s.id === id);
  },

  saveStudent: (student: StudentProfile): void => {
    const students = db.getStudents();
    const exists = students.findIndex(s => s.id === student.id);

    // Ensure timestamps
    if (!student.createdAt) {
      student.createdAt = new Date().toISOString();
    }
    student.updatedAt = new Date().toISOString();

    if (exists > -1) students[exists] = student;
    else students.push(student);
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  },

  deleteStudent: (id: string): void => {
    const students = db.getStudents().filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  },

  // ============================================================================
  // UTILITY OPERATIONS
  // ============================================================================

  // Count operations
  getStudentCount: (parentId?: string): number => {
    return db.getStudents(parentId).length;
  },

  getParentCount: (): number => {
    return db.getParents().length;
  },

  // Load sample data for development/demo
  loadSampleData: (): void => {
    localStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(SAMPLE_PARENTS));
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(SAMPLE_STUDENTS));
  },

  // Clear all data
  clearAllData: (): void => {
    localStorage.removeItem(STORAGE_KEYS.PARENTS);
    localStorage.removeItem(STORAGE_KEYS.STUDENTS);
  },

  // Check if database is empty
  isEmpty: (): boolean => {
    return db.getParentCount() === 0 && db.getStudentCount() === 0;
  },

  // Export data (for backup)
  exportData: (): { parents: ParentProfile[], students: StudentProfile[] } => {
    return {
      parents: db.getParents(),
      students: db.getStudents()
    };
  },

  // Import data (from backup)
  importData: (data: { parents: ParentProfile[], students: StudentProfile[] }): void => {
    localStorage.setItem(STORAGE_KEYS.PARENTS, JSON.stringify(data.parents));
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(data.students));
  },

  // Create a new parent profile
  createParent: (name: string, email: string): ParentProfile => {
    const parent: ParentProfile = {
      id: `p_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      email
    };
    db.saveParent(parent);
    return parent;
  },

  // Create a new student profile with defaults
  createStudent: (parentId: string, name: string, curriculum: 'NCEA' | 'IB' | 'Cambridge' = 'NCEA'): StudentProfile => {
    const student: StudentProfile = {
      id: `s_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      parentId,
      name,
      age: 15,
      school: '',
      curriculum,
      currentYearLevel: 11,
      targetYearLevel: 13,
      interests: [],
      sports: [],
      acceleratedSubjects: [],
      profileColor: 'blue',
      targetUniversities: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.saveStudent(student);
    return student;
  }
};
