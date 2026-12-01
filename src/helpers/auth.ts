// src/helpers/auth.ts
import { PortalUser } from '@/context/AuthContext';

// Interfaces for the raw data stored in localStorage
export interface StoredStudent {
  id: string | number;
  grade: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  studentId: string;
  gender: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  joinedDate: string;
  status: string;
  [key: string]: unknown;
}

export interface StoredTeacher {
  id: string | number;
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinedDate: string;
  status: string;
  [key: string]: unknown;
}

export interface StoredAdmin {
  id: string | number;
  managementId: string;
  firstName: string;
  lastName: string;
  email: string;  
  role: string;
  joinedDate: string;
  status: string;
  [key: string]: unknown;
}

export const AdminLogin = (email: string, password: string): PortalUser => {
  try {
    const mockRole = 'admin';
    
    const storedAdmins = localStorage.getItem('@admin_v1_data');

    if (!storedAdmins) {
      throw new Error('No records found.');
    }

    const parsedAdmins: StoredAdmin[] = JSON.parse(storedAdmins);
    const targetAdmin = parsedAdmins.find((u) => u.email === email);

    if (!targetAdmin) {
      throw new Error('Admin not found!');
    }


    const authenticatedUser: PortalUser = {
      id: targetAdmin.id,
      managementId: targetAdmin.managementId,
      firstName: targetAdmin.firstName,
      lastName: targetAdmin.lastName,
      email: targetAdmin.email,
      joinedDate: targetAdmin.joinedDate,
      role: targetAdmin.role,
      type: mockRole,
      status: targetAdmin.status,
      token: 'mock-secure-jwt-token',
    };

    return authenticatedUser;
  } catch (error) {
    console.error('Login failed:', error);
    throw new Error('Invalid email or password');
  }
};

export const StudentAuth = (email: string, password: string): PortalUser => {
  if (typeof window === 'undefined') {
    throw new Error('Authentication can only run in the browser.');
  }

  try {
    const mockRole = 'student';
    const storedStudents = localStorage.getItem('@student_v1_data');

    if (!storedStudents) {
      throw new Error('No student records found.');
    }

    const parsedStudents: StoredStudent[] = JSON.parse(storedStudents);
    const targetStudent = parsedStudents.find((u) => u.email === email);

    if (!targetStudent) {
      throw new Error('Student not found!');
    }

    const authenticatedUser: PortalUser = {
      id: targetStudent.id,
      grade: targetStudent.grade,
      firstName: targetStudent.firstName,
      lastName: targetStudent.lastName,
      email: targetStudent.email,
      dateOfBirth: targetStudent.dateOfBirth,
      studentId: targetStudent.studentId,
      gender: targetStudent.gender,
      guardianName: targetStudent.guardianName,
      guardianEmail: targetStudent.guardianEmail,
      guardianPhone: targetStudent.guardianPhone,
      joinedDate: targetStudent.joinedDate,
      type: mockRole,
      status: targetStudent.status,
      token: 'mock-secure-jwt-token',
    };

    return authenticatedUser;
  } catch (error: unknown) {
    console.error('Login failed:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Invalid email or password');
  }
};

export const TeacherLogin = (email: string, password: string): PortalUser => {
  if (typeof window === 'undefined') {
    throw new Error('Authentication can only run in the browser.');
  }

  try {
    const mockRole = 'teacher';
    const storedTeachers = localStorage.getItem('@teacher_v1_data');

    if (!storedTeachers) {
      throw new Error('No teacher records found.');
    }

    const parsedTeachers: StoredTeacher[] = JSON.parse(storedTeachers);
    const targetTeacher = parsedTeachers.find((u) => u.email === email);

    if (!targetTeacher) {
      throw new Error('Teacher not found!');
    }

    const authenticatedUser: PortalUser = {
      id: targetTeacher.id,
      teacherId: targetTeacher.teacherId,
      firstName: targetTeacher.firstName,
      lastName: targetTeacher.lastName,
      email: targetTeacher.email,
      phone: targetTeacher.phone,
      joinedDate: targetTeacher.joinedDate,
      type: mockRole,
      status: targetTeacher.status,
      token: 'mock-secure-jwt-token',
    };
    return authenticatedUser;
  } catch (error: unknown) {
    console.error('Login failed:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Invalid email or password');
  }
};

export const logout = (
  setUser?: React.Dispatch<React.SetStateAction<PortalUser | null>>
): void => {
  if (setUser) {
    setUser(null);
  }
  if (typeof window !== 'undefined') {
    localStorage.removeItem('portal_user');
  }
};

/**
 * Shuffle an array. Places elements in random order
 */
export const shuffle = <T,>(array: T[]): T[] => {
  const arrayCopy = [...array];
  for (let i = arrayCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arrayCopy[i];
    arrayCopy[i] = arrayCopy[j];
    arrayCopy[j] = temp;
  }
  return arrayCopy;
};
