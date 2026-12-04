'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

// --- TypeScript Interfaces (Matching StudentAcademicProgressReport) ---
interface AcademicRow {
  id?: number;
  subject: string;
  currentGrade: string;
  previousGrade: string;
  comments: string;
}

interface SkillRow {
  id?: number;
  skillArea: string;
  rating: string;
  remarks: string;
}

interface ProgressReportFormData {
  studentName: string;
  studentId: string;
  gradeClass: string;
  section: string;
  academicYear: string;
  reportDate: string;
  workingDays: string;
  daysPresent: string;
  daysAbsent: string;
  attendancePercentage: string;
  subjects: AcademicRow[];
  skills: SkillRow[];
  teacherComments: string;
  parentComments: string;
  classTeacher: string;
  parentGuardian: string;
  signatureDate: string;
}

const REPORT_STORAGE_KEY_PREFIX = 'student_academic_progress_report_v1';
const LOGIN_ROUTE = '/auth/login';

// --- Grade & GPA Presets (Matching Teacher Form) ---
const GRADE_POINTS: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  F: 0.0,
};

const getLetterFromGpa = (gpa: number): string => {
  if (gpa >= 3.85) return 'A';
  if (gpa >= 3.5) return 'A-';
  if (gpa >= 3.15) return 'B+';
  if (gpa >= 2.85) return 'B';
  if (gpa >= 2.5) return 'B-';
  if (gpa >= 2.15) return 'C+';
  if (gpa >= 1.85) return 'C';
  if (gpa >= 1.5) return 'C-';
  if (gpa >= 1.15) return 'D+';
  if (gpa >= 0.7) return 'D';
  return 'F';
};

export default function StudentAcademicProgressReportView(): React.JSX.Element {
  const router = useRouter();
  const { users, authInitialized } = useAuth();

  const isStudent = users?.type === 'student';

  const [reportData, setReportData] = useState<ProgressReportFormData | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Redirect unauthorized users to the login page once auth state is initialized
  useEffect(() => {
    if (authInitialized && !isStudent) {
      router.replace(LOGIN_ROUTE);
    }
  }, [authInitialized, isStudent, router]);

  // Load saved report for the logged-in student from localStorage
  useEffect(() => {
    if (!authInitialized) return;

    if (!isStudent) {
      setReportData(null);
      setIsLoaded(true);
      return;
    }

    try {
      const candidateKeys = [
        users.id !== undefined && users.id !== null
          ? `${REPORT_STORAGE_KEY_PREFIX}_${String(users.id)}`
          : null,
        users.studentId
          ? `${REPORT_STORAGE_KEY_PREFIX}_${users.studentId}`
          : null,
      ].filter((key): key is string => Boolean(key));

      let savedReportRaw: string | null = null;
      for (const key of candidateKeys) {
        const item = localStorage.getItem(key);
        if (item) {
          savedReportRaw = item;
          break;
        }
      }

      if (!savedReportRaw) {
        setReportData(null);
      } else {
        const parsed = JSON.parse(savedReportRaw) as ProgressReportFormData;
        setReportData({
          ...parsed,
          subjects: Array.isArray(parsed.subjects) ? parsed.subjects : [],
          skills: Array.isArray(parsed.skills) ? parsed.skills : [],
        });
      }
    } catch (error) {
      console.error('Failed to load student report from localStorage:', error);
      setReportData(null);
    } finally {
      setIsLoaded(true);
    }
  }, [authInitialized, isStudent, users]);

  // --- Automatic GPA & Average Grade Summary (Matching Teacher Form) ---
  const academicSummary = useMemo(() => {
    const subjects = reportData?.subjects ?? [];

    const validCurrentGrades = subjects
      .map((s) => GRADE_POINTS[s.currentGrade?.trim().toUpperCase()])
      .filter((pts): pts is number => pts !== undefined);

    const validPreviousGrades = subjects
      .map((s) => GRADE_POINTS[s.previousGrade?.trim().toUpperCase()])
      .filter((pts): pts is number => pts !== undefined);

    const currentGpa =
      validCurrentGrades.length > 0
        ? validCurrentGrades.reduce((sum, val) => sum + val, 0) /
          validCurrentGrades.length
        : null;

    const previousGpa =
      validPreviousGrades.length > 0
        ? validPreviousGrades.reduce((sum, val) => sum + val, 0) /
          validPreviousGrades.length
        : null;

    return {
      gradedCount: validCurrentGrades.length,
      totalSubjects: subjects.length,
      currentGpa: currentGpa !== null ? currentGpa.toFixed(2) : '—',
      averageLetter: currentGpa !== null ? getLetterFromGpa(currentGpa) : '—',
      previousGpa: previousGpa !== null ? previousGpa.toFixed(2) : '—',
    };
  }, [reportData?.subjects]);

  const handlePrint = (): void => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (!authInitialized || !isLoaded) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center font-sans">
        <p className="text-sm font-semibold text-slate-600">Loading report...</p>
      </div>
    );
  }

  // Fallback screen while redirecting unauthorized users to login
  if (!isStudent) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col justify-center items-center font-sans">
        <div className="w-full max-w-lg bg-white border border-cyan-200 rounded-md shadow-lg overflow-hidden text-center">
          <div className="h-2 bg-gradient-to-r from-[#004466] via-[#006699] to-[#33A2CC]" />
          <div className="p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-[#004466]">
              Redirecting to Login...
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Only logged-in students can view this academic progress report.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => router.push(LOGIN_ROUTE)}
                className="px-4 py-2 bg-[#006699] hover:bg-[#004466] text-white rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Empty State: Report has not been submitted yet for this student
  if (!reportData) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col justify-center items-center font-sans">
        <div className="w-full max-w-lg bg-white border border-cyan-200 rounded-md shadow-lg overflow-hidden text-center">
          <div className="h-2 bg-gradient-to-r from-[#004466] via-[#006699] to-[#33A2CC]" />
          <div className="p-8 space-y-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#E6F4F8] text-[#006699] flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>

            <h2 className="text-xl font-extrabold text-[#004466]">
              Report Not Submitted Yet
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hi{' '}
              <span className="font-semibold text-slate-800">
                {users.firstName} {users.lastName}
              </span>
              , your academic progress report has not been submitted yet. Please check back once your class teacher publishes it.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-bold transition cursor-pointer"
              >
                &larr; Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col justify-center items-center font-sans print:bg-white print:p-0">
      {/* Action Bar (hidden when printing) */}
      <div className="flex flex-wrap items-center gap-2 mb-3 print:hidden">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-3.5 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
        >
          &larr; Back
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
        >
          <Image
            className="w-8 h-8 object-contain"
            src="/images/download.png"
            alt="Download or print report"
            width={32}
            height={32}
          />
          <span>Download/Print Report</span>
        </button>
      </div>

      {/* Main Report Container */}
      <div className="w-full max-w-4xl bg-[#E6F4F8] shadow-2xl rounded-sm overflow-hidden border border-cyan-200 relative pb-12 print:shadow-none print:border-none">
        {/* Top Decorative Bars */}
        <div className="absolute top-0 right-0 left-0 h-4 flex justify-between pointer-events-none">
          <div className="w-1/3 bg-[#006699] transform -skew-x-12 -translate-y-1"></div>
          <div className="w-1/4 bg-[#004466] transform -skew-x-12 -translate-y-1"></div>
        </div>

        {/* Header Section */}
        <div className="px-6 pt-10 pb-6 flex items-center space-x-4">
          <div className="flex flex-col items-center bg-[#006699] p-3 rounded-tr-xl rounded-bl-xl text-white shadow-md">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 14l9-5-9-5-9 5 9 5z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
              />
            </svg>
            <div className="flex items-end space-x-0.5 mt-1">
              <div className="w-1 h-3 bg-white"></div>
              <div className="w-1 h-5 bg-white"></div>
              <div className="w-1 h-4 bg-white"></div>
            </div>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#004466]">
              ACADEMIC
            </h1>
            <h2 className="text-3xl sm:text-4xl font-black tracking-wider text-[#33A2CC] -mt-1">
              PROGRESS REPORT
            </h2>
          </div>
        </div>

        {/* Read-Only Report Body */}
        <div className="px-6 space-y-6">
          {/* 1. Student Information */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Student Information
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Student Name:
                </span>
                <p className="px-3 py-2 text-sm font-semibold text-slate-800 min-h-[36px]">
                  {reportData.studentName || '—'}
                </p>
              </div>
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Student ID / Roll No.:
                </span>
                <p className="px-3 py-2 text-sm font-semibold text-slate-800 min-h-[36px]">
                  {reportData.studentId || '—'}
                </p>
              </div>
              <div>
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Grade / Class / Program:
                </span>
                <p className="px-3 py-2 text-sm font-semibold text-slate-800 min-h-[36px]">
                  {reportData.gradeClass || '—'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-cyan-200">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Section:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.section || '—'}
                </p>
              </div>
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Academic Year / Term:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.academicYear || '—'}
                </p>
              </div>
              <div>
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Report Date:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.reportDate || '—'}
                </p>
              </div>
            </div>
          </section>

          {/* 2. Attendance Summary */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Attendance Summary
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Total Working Days:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.workingDays || '—'}
                </p>
              </div>
              <div>
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Days Present:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.daysPresent || '—'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-cyan-200">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Days Absent:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.daysAbsent || '—'}
                </p>
              </div>
              <div>
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Attendance Percentage:
                </span>
                <p className="px-3 py-2 text-sm font-bold text-[#006699] min-h-[36px]">
                  {reportData.attendancePercentage || '—'}
                </p>
              </div>
            </div>
          </section>

          {/* 3. Academic Performance Overview Table */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Academic Performance Overview
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#33A2CC] text-white text-xs font-semibold">
                    <th className="p-2 border-r border-cyan-200 w-1/3">
                      Subject / Course
                    </th>
                    <th className="p-2 border-r border-cyan-200 text-center w-24">
                      Current Grade
                    </th>
                    <th className="p-2 border-r border-cyan-200 text-center w-24">
                      Previous Grade
                    </th>
                    <th className="p-2">Teacher Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100 text-sm">
                  {reportData.subjects.map((row, index) => (
                    <tr key={row.id ?? index}>
                      <td className="px-3 py-2 border-r border-cyan-200 text-slate-800">
                        {row.subject || '—'}
                      </td>
                      <td className="px-3 py-2 border-r border-cyan-200 text-center font-bold text-slate-800">
                        {row.currentGrade || '—'}
                      </td>
                      <td className="px-3 py-2 border-r border-cyan-200 text-center text-slate-700">
                        {row.previousGrade || '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {row.comments || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Automatic GPA & Average Summary Footer (Matching Teacher Form) */}
            <div className="p-3 bg-cyan-50/60 border-t border-cyan-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="bg-[#E6F4F8] px-3 py-2 rounded border border-cyan-200">
                <span className="block text-[11px] font-semibold text-slate-600">
                  Graded Subjects
                </span>
                <span className="text-sm font-extrabold text-[#004466]">
                  {academicSummary.gradedCount} / {academicSummary.totalSubjects}
                </span>
              </div>
              <div className="bg-[#E6F4F8] px-3 py-2 rounded border border-cyan-200">
                <span className="block text-[11px] font-semibold text-slate-600">
                  Current GPA (4.0 Scale)
                </span>
                <span className="text-sm font-extrabold text-[#006699]">
                  {academicSummary.currentGpa}
                </span>
              </div>
              <div className="bg-[#E6F4F8] px-3 py-2 rounded border border-cyan-200">
                <span className="block text-[11px] font-semibold text-slate-600">
                  Average Letter Grade
                </span>
                <span className="text-sm font-extrabold text-[#006699]">
                  {academicSummary.averageLetter}
                </span>
              </div>
              <div className="bg-white px-3 py-2 rounded border border-slate-200">
                <span className="block text-[11px] font-semibold text-slate-600">
                  Previous Term GPA
                </span>
                <span className="text-sm font-bold text-slate-700">
                  {academicSummary.previousGpa}
                </span>
              </div>
            </div>
          </section>

          {/* 4. Skills & Competencies Assessment Table */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Skills &amp; Competencies Assessment
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#33A2CC] text-white text-xs font-semibold">
                    <th className="p-2 border-r border-cyan-200 w-1/3">
                      Skill Area
                    </th>
                    <th className="p-2 border-r border-cyan-200 text-center w-36">
                      Rating
                    </th>
                    <th className="p-2">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100 text-sm">
                  {reportData.skills.map((row, index) => (
                    <tr key={row.id ?? index}>
                      <td className="px-3 py-2 border-r border-cyan-200 text-slate-800">
                        {row.skillArea || '—'}
                      </td>
                      <td className="px-3 py-2 border-r border-cyan-200 text-center font-medium text-slate-800">
                        {row.rating || '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-700">
                        {row.remarks || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 5. Remarks/Comments Split Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
              <div className="bg-[#004466] text-white text-center py-1 font-bold text-xs tracking-wider">
                Teacher&apos;s Comments
              </div>
              <p className="p-3 text-sm text-slate-800 whitespace-pre-line min-h-[96px] leading-relaxed">
                {reportData.teacherComments || 'No comments recorded.'}
              </p>
            </div>

            <div className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
              <div className="bg-[#004466] text-white text-center py-1 font-bold text-xs tracking-wider">
                Parent / Guardian Comments
              </div>
              <p className="p-3 text-sm text-slate-800 whitespace-pre-line min-h-[96px] leading-relaxed">
                {reportData.parentComments || 'No comments recorded.'}
              </p>
            </div>
          </div>

          {/* 6. Footer Signatures Section */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-cyan-200">
              <div>
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Class Teacher:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.classTeacher || '—'}
                </p>
              </div>
              <div>
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Parent / Guardian:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.parentGuardian || '—'}
                </p>
              </div>
              <div>
                <span className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Date:
                </span>
                <p className="px-3 py-2 text-sm text-slate-800 min-h-[36px]">
                  {reportData.signatureDate || '—'}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Decorative Bars */}
        <div className="absolute bottom-0 right-0 left-0 h-4 flex justify-between pointer-events-none">
          <div className="w-1/4 bg-[#004466] transform skew-x-12 translate-y-1"></div>
          <div className="w-1/3 bg-[#006699] transform skew-x-12 translate-y-1"></div>
        </div>
      </div>
    </div>
  );
}
