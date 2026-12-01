'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const STORAGE_KEY = '@student_v1_data';
const TEACHER_STORAGE_KEY = '@teacher_v1_data';

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentId: string;
  gender: string;
  dateOfBirth: string;
  guardianPhone: string;
}


export interface TeacherAccount {
  id: string;
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinedDate: string;
  password: string;
  status: string;
}

export default function AdminSchoolDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<TeacherAccount[]>([]);
  const [finalFormat, setFinalFormat] = useState<string>('');

  useEffect(() => {
    // Format date on the client to prevent Next.js hydration mismatches
    const date = new Date();
    const formattedDate = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      weekday: 'long',
    }).format(date);

    const parts = formattedDate.split(', ');
    if (parts.length === 2) {
      setFinalFormat(`${parts[1]}, ${parts[0]}`);
    }

    // Load existing users from localStorage on component mount
    const storedStudents = localStorage.getItem(STORAGE_KEY);
    const storedTeachers = localStorage.getItem(TEACHER_STORAGE_KEY);
    if (storedStudents) {
      try {
        const parsedStudents: Student[] = JSON.parse(storedStudents);
        setStudents(parsedStudents);
      } catch (error) {
        console.error('Failed to parse students from localStorage:', error);
      }
    }
    if (storedTeachers) {
      try {
        const parsedTeachers: TeacherAccount[] = JSON.parse(storedTeachers);
        setTeachers(parsedTeachers);
      } catch (error) {
        console.error('Failed to parse teachers from localStorage:', error);
      }
    }

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="p-6 space-y-6">
          {/* Dashboard Header Bar */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">My Dashboard</h2>
              <p className="text-xs text-slate-400 min-h-[16px]">
                {finalFormat}
              </p>
            </div>
            <div className="flex gap-2" />
          </div>

          {/* ANALYTICS ROW */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Promo Card */}
            <div className="bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl p-6 text-white relative overflow-hidden shadow-xl shadow-cyan-100 flex flex-col justify-between h-44">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-1 rounded-md">
                  Welcome back
                </span>
                <p className="text-xs text-cyan-50/80 mt-1 max-w-[180px]">
                  Manage your system smoothly and efficiently.
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/admin/students"
                  className="bg-white text-cyan-600 text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-sm"
                >
                  View Students
                </Link>
                <Link
                  href="/admin/teachers"
                  className="bg-cyan-600/40 text-white border border-white/20 text-[11px] font-bold px-3 py-1.5 rounded-lg"
                >
                  View Teachers
                </Link>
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
                    {students.length}
                  </h4>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                  <Image
                    className="w-6 h-6 object-contain"
                    src="/images/graduationcap.png"
                    alt="Graduation cap icon"
                    width={24}
                    height={24}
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

            {/* Total Teachers Card */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between h-44">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Total Teachers
                  </p>
                  <h4 className="text-2xl font-bold text-slate-800 mt-1">
                    {teachers.length}
                  </h4>
                </div>
                <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center">
                  <Image
                    className="w-6 h-6 object-contain"
                    src="/images/users.png"
                    alt="Users icon"
                    width={24}
                    height={24}
                  />
                </div>
              </div>
              {/* Sparkline Placeholder */}
              <div className="h-12 w-full mt-4">
                <svg
                  viewBox="0 0 100 30"
                  className="w-full h-full text-pink-500 stroke-2 fill-none overflow-visible"
                >
                  <path
                    d="M0,20 Q20,28 40,12 T70,5 T100,18"
                    stroke="currentColor"
                    className="drop-shadow-sm"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* LOWER SECTION: TABLE & SIDEBAR WIDGETS */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* STUDENT LIST TABLE */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 xl:col-span-2">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800 text-base">
                  Student List
                </h3>
                <Link
                  href="/admin/students"
                  className="text-xs font-semibold text-cyan-600 hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-xs font-medium">
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Gender</th>
                      <th className="py-3 px-4">Date of Birth</th>
                      <th className="py-3 px-4">Parent Mobile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-slate-600">
                    {students.length > 0 ? (
                      students.slice(0, 5).map((student, idx) => (
                        <tr
                          onClick={() =>
                            router.push(`/admin/student-detail/${student.id}`)
                          }
                          key={student.id || idx}
                          className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4 font-semibold text-slate-800">
                            {student.firstName} {student.lastName}
                          </td>
                          <td className="py-3 px-4 text-slate-500">
                            {student.studentId}
                          </td>
                          <td className="py-3 px-4">{student.gender}</td>
                          <td className="py-3 px-4 text-cyan-600 font-medium">
                            {student.dateOfBirth}
                          </td>
                          <td className="py-3 px-4 text-slate-500">
                            {student.guardianPhone}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-6 px-4 text-center text-slate-400"
                        >
                          No students found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* EVENTS & CALENDAR */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-5" />
          </div>
    </div>
  );
}
