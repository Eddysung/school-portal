'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// --- TypeScript Interface matching your Student schema ---
export interface StudentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  studentId: string;
  grade: string;
  gender: 'male' | 'female' | string;
  joinedDate: string;
  password: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  status: string;
  avatar?: string;
}

const STORAGE_KEY = '@student_v1_data';
const SESSION_KEY = '@current_teacher_v1';

export default function TeacherSchoolDashboard() {
  const router = useRouter();

  const [students, setStudents] = useState<StudentUser[]>([]);
  const [teacherName, setTeacherName] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Format date safely without hydration mismatches
  const formattedDate = useMemo(() => {
    const raw = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      weekday: 'long',
    }).format(new Date());

    const parts = raw.split(', ');
    return parts.length > 1 ? `${parts[1]}, ${parts[0]}` : raw;
  }, []);

  // Load existing students and teacher session from localStorage on client mount
  useEffect(() => {
    try {
      const storedStudents = localStorage.getItem(STORAGE_KEY);
      if (storedStudents) {
        const parsedStudents: unknown = JSON.parse(storedStudents);
        if (Array.isArray(parsedStudents)) {
          setStudents(parsedStudents as StudentUser[]);
        }
      }

      const storedTeacher = localStorage.getItem(SESSION_KEY);
      if (storedTeacher) {
        const parsedTeacher = JSON.parse(storedTeacher) as {
          firstName?: string;
        };
        if (parsedTeacher?.firstName) {
          setTeacherName(parsedTeacher.firstName);
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data from localStorage:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Filter students for quick search in the recent student table
  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return students;

    return students.filter(
      (student) =>
        `${student.firstName} ${student.lastName}`
          .toLowerCase()
          .includes(query) ||
        student.studentId?.toLowerCase().includes(query) ||
        student.grade?.toLowerCase().includes(query)
    );
  }, [students, searchTerm]);

  return (
    <div className="p-6 space-y-6">
      {/* Dashboard Header Bar */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">My Dashboard</h2>
          <p className="text-xs text-slate-400">{formattedDate}</p>
        </div>

        {/* Quick Search Bar */}
        <div className="relative w-full sm:w-64">
          <Image
            src="/images/search.png"
            alt="Search"
            width={14}
            height={14}
            className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search student or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
          />
        </div>
      </div>

      {/* ANALYTICS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Promo / Welcome Card */}
        <div className="bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl p-6 text-white relative overflow-hidden shadow-xl shadow-cyan-100 flex flex-col justify-between h-44">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-1 rounded-md">
              Welcome back{teacherName ? `, ${teacherName}` : ''}
            </span>
            <p className="text-sm font-semibold mt-2 text-white/95">
              Track student records, grades, and subjects
            </p>
          </div>

          <div className="flex gap-2 z-10">
            <button
              type="button"
              onClick={() => router.push('/teacher/students')}
              className="bg-white text-cyan-600 text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 transition cursor-pointer"
            >
              View Students
            </button>
            <button
              type="button"
              onClick={() => router.push('/teacher/subjects')}
              className="bg-cyan-600/40 text-white border border-white/20 text-[11px] font-bold px-3 py-1.5 rounded-lg hover:bg-cyan-600/60 transition cursor-pointer"
            >
              View Subjects
            </button>
          </div>

          {/* Graphic Placeholder circle background */}
          <div className="absolute right-4 bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Total Students Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between h-44">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400">
                Total Students
              </p>
              <h4 className="text-2xl font-bold text-slate-800 mt-1">
                {isLoaded ? students.length : '—'}
              </h4>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
              <Image
                src="/images/graduationcap.png"
                alt="Graduation cap"
                width={18}
                height={18}
                className="w-4.5 h-4.5 object-contain"
              />
            </div>
          </div>

          {/* Sparkline Placeholder vector path */}
          <div className="h-12 w-full mt-4">
            <svg
              viewBox="0 0 100 30"
              className="w-full h-full text-emerald-500 stroke-2 fill-none overflow-visible"
            >
              <path
                d="M0,25 Q15,5 30,20 T60,10 T90,22 T100,5"
                stroke="currentColor"
                className="drop-shadow-sm"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* STUDENT LIST TABLE */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 xl:col-span-2">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-800 text-base">Student List</h3>
          <button
            type="button"
            onClick={() => router.push('/teacher/students')}
            className="text-xs font-semibold text-cyan-600 hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            <span>View All</span>
            <Image
              src="/images/forward.png"
              alt="Forward"
              width={12}
              height={12}
              className="w-3 h-3 object-contain"
            />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-xs font-medium">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4">Gender</th>
                <th className="py-3 px-4">Date of Birth</th>
                <th className="py-3 px-4">Parent Mobile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs text-slate-600">
              {!isLoaded ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-slate-400 text-xs"
                  >
                    Loading students...
                  </td>
                </tr>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.slice(0, 5).map((student, idx) => (
                  <tr
                    key={student.id || student.studentId || idx}
                    onClick={() =>
                      router.push(`/teacher/student-detail/${student.id}`)
                    }
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {student.firstName} {student.lastName}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {student.studentId}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {student.grade || '—'}
                    </td>
                    <td className="py-3 px-4 capitalize">{student.gender}</td>
                    <td className="py-3 px-4 text-cyan-600 font-medium">
                      {student.dateOfBirth || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {student.guardianPhone || '—'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-slate-400 text-xs"
                  >
                    {searchTerm
                      ? 'No matching students found.'
                      : 'No students found in storage.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
