'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
// import StudentDashboradAssignmentsRoster from './StudentDashboradAssignmentsRoster';

// --- TypeScript Interfaces ---
interface PortalUser {
  id?: string;
  grade?: string;
  [key: string]: unknown;
}

interface ClassItem {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

interface StudentItem {
  id?: string;
  grade?: string;
  [key: string]: unknown;
}

interface ClassSubjectItem {
  class_id?: string | number;
  subject_id?: string | number;
}

interface AssignmentItem {
  id?: string;
  subject_id?: string | number;
  [key: string]: unknown;
}

// --- Storage Keys ---
const TEACHER_STORAGE_KEY = '@teacher_v1_data';
const STORAGE_KEY = '@subject_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';
const CLASS_SUBJECT_STORAGE_KEY = '@class_subject_v1_data';
const STUDENT_STORAGE_KEY = '@student_v1_data';
const ASSIGNMENT_STORAGE_KEY = '@teacher_assignment_v1_data';

export default function StudentSchoolDashboard(): React.JSX.Element {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [user, setUser] = useState<PortalUser | null>(null);

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [classSubject, setClassSubject] = useState<ClassSubjectItem[]>([]);
  const [teachers, setTeachers] = useState<unknown[]>([]);
  const [subjects, setSubjects] = useState<unknown[]>([]);
  const [assignments, setAssignment] = useState<AssignmentItem[]>([]);

  // Filtering / Search States
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  const [formData, setFormData] = useState<ClassItem>({
    id: '',
    class_name: '',
    section: '',
    academic_year: '',
    class_teacher: '',
  });

  // Load existing data safely on client mount
  useEffect(() => {
    setIsLoading(true);

    const savedUserRaw = localStorage.getItem('portal_user');
    const parsedUser: PortalUser | null = savedUserRaw ? JSON.parse(savedUserRaw) : null;
    setUser(parsedUser);

    const storedTeachers = localStorage.getItem(TEACHER_STORAGE_KEY);
    const storedSubjects = localStorage.getItem(STORAGE_KEY);
    const storedClasses = localStorage.getItem(CLASS_STORAGE_KEY);
    const storedSubjectClasses = localStorage.getItem(CLASS_SUBJECT_STORAGE_KEY);
    const storedStudents = localStorage.getItem(STUDENT_STORAGE_KEY);
    const storedAssignment = localStorage.getItem(ASSIGNMENT_STORAGE_KEY);

    if (storedTeachers) {
      setTeachers(JSON.parse(storedTeachers));
    }

    if (storedAssignment) {
      setAssignment(JSON.parse(storedAssignment));
    }

    if (storedClasses) {
      const parsedClasses: ClassItem[] = JSON.parse(storedClasses);
      setClasses(parsedClasses);

      if (parsedUser) {
        const targetClass = parsedClasses.find((u) => u.id === parsedUser.grade);

        if (targetClass) {
          setFormData({
            id: targetClass.id,
            class_name: targetClass.class_name,
            section: targetClass.section,
            academic_year: targetClass.academic_year,
            class_teacher: targetClass.class_teacher,
          });
          setSelectedGrade(targetClass.id);
        } else {
          alert('Class not found!');
        }
      }
    }

    if (storedSubjects) {
      setSubjects(JSON.parse(storedSubjects));
    }

    if (storedSubjectClasses) {
      setClassSubject(JSON.parse(storedSubjectClasses));
    }

    if (storedStudents) {
      setStudents(JSON.parse(storedStudents));
    }

    setIsLoading(false);
  }, []);

  // Filter Handler Processing Matrix
  const filteredClassStudent = students.filter((cl) => {
    const classId = cl?.grade?.toLowerCase() || '';
    const searchId = formData?.id?.toLowerCase() || '';
    return classId.includes(searchId);
  });

  const filteredClassSubjects = (classSubject || []).filter((cl) => {
    const classId = String(cl?.class_id || '').toLowerCase();
    const searchId = String(formData?.id || '').toLowerCase();
    return classId.includes(searchId);
  });

  // Extract unique subject IDs
  const filteredSubjectIds = new Set(
    filteredClassSubjects
      .map((cl) => String(cl?.subject_id || '').trim())
      .filter(Boolean)
  );

  // Count matching assignments
  const matchingAssignmentCount = (assignments || []).filter((assign) => {
    const assignmentSubjectId = String(assign?.subject_id || '').trim();
    return filteredSubjectIds.has(assignmentSubjectId);
  }).length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-12">
      <main className="max-w-7xl mx-auto px-8 pt-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
            <button
              type="button"
              className="flex items-center space-x-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 shadow-sm"
            >
              <span>
                {formData?.class_name}
                {formData?.section}
              </span>
              <Image
                className="w-5 h-5"
                src="/images/bookopen.png"
                alt="Class icon"
                width={20}
                height={20}
              />
            </button>
          </div>

          <div className="flex items-center space-x-4"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 mb-8">
          {/* Card 1: Overall Assignment Score */}
          <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Overall Assignment Score
              </span>
              <div className="text-4xl font-extrabold text-slate-900 mt-2">68%</div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400">Class Average</span>
                <div className="text-sm font-semibold text-slate-700">72%</div>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-500">
                <Image
                  className="w-10 h-10"
                  src="/images/excel.png"
                  alt="Trophy icon"
                  width={40}
                  height={40}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Total Assignment Assigned */}
          <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total Assignment Assigned
              </span>
              <div className="text-4xl font-extrabold text-slate-900 mt-2">
                {matchingAssignmentCount}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400">Task Average</span>
                <div className="text-sm font-semibold text-slate-700">28%</div>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-500">
                <Image
                  className="w-10 h-10"
                  src="/images/bookopen.png"
                  alt="Assignments icon"
                  width={40}
                  height={40}
                />
              </div>
            </div>
          </div>

          {/* Card 3: Total Subjects Taking */}
          <div className="lg:col-span-2 bg-emerald-500 text-white p-6 rounded-2xl flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start">
              <div className="text-5xl font-bold">{filteredClassSubjects?.length ?? 0}</div>
              <Image
                className="h-6 w-6 rounded-full object-cover ring-2 ring-emerald-300"
                src="/images/layout.png"
                alt="Subjects grid icon"
                width={24}
                height={24}
              />
            </div>
            <div>
              <div className="text-xs opacity-80 uppercase tracking-wider font-semibold">
                On Track
              </div>
              <div className="text-lg opacity-70">Total Subject taking</div>
            </div>
          </div>

          {/* Card 4: Classmates */}
          <div className="lg:col-span-2 bg-amber-400 text-white p-6 rounded-2xl flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-start">
              <div className="text-5xl font-bold">{filteredClassStudent?.length ?? 0}</div>
              <Image
                className="h-6 w-6 rounded-full object-cover ring-2 ring-amber-200"
                src="/images/users.png"
                alt="Classmates icon"
                width={24}
                height={24}
              />
            </div>
            <div>
              <div className="text-lg">Classmates</div>
            </div>
          </div>
        </div>

        {/* <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <StudentDashboradAssignmentsRoster />
        </div> */}
      </main>
    </div>
  );
}
