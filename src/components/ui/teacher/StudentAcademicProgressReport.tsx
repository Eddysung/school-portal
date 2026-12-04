'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

// --- TypeScript Interfaces ---
export interface AcademicSubjectRow {
  id: number;
  subject: string;
  currentGrade: string;
  previousGrade: string;
  comments: string;
}

export interface SkillAssessmentRow {
  id: number;
  skillArea: string;
  rating: string;
  remarks: string;
}

export interface StudentProgressReportFormData {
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
  subjects: AcademicSubjectRow[];
  skills: SkillAssessmentRow[];
  teacherComments: string;
  parentComments: string;
  classTeacher: string;
  parentGuardian: string;
  signatureDate: string;
}

interface StoredStudentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  studentId: string;
  grade: string;
  gender: string;
  joinedDate: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  status: string;
}

interface StoredSchoolClass {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

// --- Storage Keys matching TeacherStudentRoster ---
const REPORT_STORAGE_KEY_PREFIX = 'student_academic_progress_report_v1';
const STUDENT_STORAGE_KEY = '@student_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';

// --- Grade & Rating Presets ---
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

const GRADE_OPTIONS = Object.keys(GRADE_POINTS);

const SKILL_RATING_OPTIONS = [
  'Excellent',
  'Very Good',
  'Good',
  'Satisfactory',
  'Needs Improvement',
];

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

const createInitialReportState = (
  studentName = '',
  studentId = '',
  gradeClass = '',
  section = '',
  academicYear = '',
  parentGuardian = ''
): StudentProgressReportFormData => ({
  studentName,
  studentId,
  gradeClass,
  section,
  academicYear,
  reportDate: '',
  workingDays: '',
  daysPresent: '',
  daysAbsent: '',
  attendancePercentage: '',
  subjects: [
    { id: 1, subject: '', currentGrade: '', previousGrade: '', comments: '' },
    { id: 2, subject: '', currentGrade: '', previousGrade: '', comments: '' },
    { id: 3, subject: '', currentGrade: '', previousGrade: '', comments: '' },
    { id: 4, subject: '', currentGrade: '', previousGrade: '', comments: '' },
  ],
  skills: [
    { id: 1, skillArea: '', rating: '', remarks: '' },
    { id: 2, skillArea: '', rating: '', remarks: '' },
    { id: 3, skillArea: '', rating: '', remarks: '' },
    { id: 4, skillArea: '', rating: '', remarks: '' },
  ],
  teacherComments: '',
  parentComments: '',
  classTeacher: '',
  parentGuardian,
  signatureDate: '',
});

export default function StudentAcademicProgressReport() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { users, authInitialized } = useAuth();

  // Extract [id] from dynamic route /[id]
  const urlId = Array.isArray(params?.id)
    ? decodeURIComponent(params.id[0])
    : params?.id
    ? decodeURIComponent(params.id)
    : '';

  const isStudent = users?.type === 'student';
  const isReadOnly = isStudent;
  const lookupId = urlId || (isStudent ? String(users.id ?? users.studentId) : '');
  const reportStorageKey = `${REPORT_STORAGE_KEY_PREFIX}_${lookupId}`;

  const [formData, setFormData] = useState<StudentProgressReportFormData>(() =>
    createInitialReportState('', lookupId)
  );
  const [isHydrated, setIsHydrated] = useState(false);
  const [studentNotFound, setStudentNotFound] = useState(false);

  // 1. Query @student_v1_data & @class_v1_data from localStorage and populate form
  useEffect(() => {
    if (!authInitialized || !lookupId) return;

    setIsHydrated(false);

    try {
      const storedStudentsRaw = localStorage.getItem(STUDENT_STORAGE_KEY);
      const parsedStudents: StoredStudentUser[] = storedStudentsRaw
        ? JSON.parse(storedStudentsRaw)
        : [];
      const studentList = Array.isArray(parsedStudents) ? parsedStudents : [];

      const matchedStudent = studentList.find(
        (s) => s.id === lookupId || s.studentId === lookupId
      );

      const storedClassesRaw = localStorage.getItem(CLASS_STORAGE_KEY);
      const parsedClasses: StoredSchoolClass[] = storedClassesRaw
        ? JSON.parse(storedClassesRaw)
        : [];
      const classList = Array.isArray(parsedClasses) ? parsedClasses : [];

      const matchedClass = matchedStudent
        ? classList.find((c) => c.id === matchedStudent.grade)
        : undefined;

      setStudentNotFound(!matchedStudent);

      const resolvedName = matchedStudent
        ? `${matchedStudent.firstName} ${matchedStudent.lastName}`.trim()
        : '';
      const resolvedDisplayId =
        matchedStudent?.studentId || matchedStudent?.id || lookupId;
      const resolvedGrade =
        matchedClass?.class_name || matchedStudent?.grade || '';
      const resolvedSection = matchedClass?.section || '';
      const resolvedAcademicYear = matchedClass?.academic_year || '';
      const resolvedGuardian = matchedStudent?.guardianName || '';

      const baseState = createInitialReportState(
        resolvedName,
        resolvedDisplayId,
        resolvedGrade,
        resolvedSection,
        resolvedAcademicYear,
        resolvedGuardian
      );

      const savedReportRaw = localStorage.getItem(reportStorageKey);
      if (savedReportRaw) {
        const savedReport: Partial<StudentProgressReportFormData> =
          JSON.parse(savedReportRaw);

        setFormData({
          ...baseState,
          ...savedReport,
          studentName: resolvedName || savedReport.studentName || '',
          studentId: resolvedDisplayId,
          gradeClass: resolvedGrade || savedReport.gradeClass || '',
          section: savedReport.section || resolvedSection,
          academicYear: savedReport.academicYear || resolvedAcademicYear,
          parentGuardian: savedReport.parentGuardian || resolvedGuardian,
        });
      } else {
        setFormData(baseState);
      }
    } catch (error) {
      console.error('Failed to load student details from localStorage:', error);
      setFormData(createInitialReportState('', lookupId));
    } finally {
      setIsHydrated(true);
    }
  }, [authInitialized, lookupId, reportStorageKey]);

  // 2. Auto-save report changes to localStorage
  useEffect(() => {
    if (!isHydrated || isReadOnly || !lookupId) return;
    try {
      localStorage.setItem(reportStorageKey, JSON.stringify(formData));
    } catch (error) {
      console.error('Failed to save report to localStorage:', error);
    }
  }, [formData, isHydrated, isReadOnly, lookupId, reportStorageKey]);

  // 3. Auto-fill Class Teacher signature from logged-in teacher in AuthContext
  useEffect(() => {
    if (
      authInitialized &&
      users?.type === 'teacher' &&
      isHydrated &&
      !formData.classTeacher
    ) {
      setFormData((prev) => ({
        ...prev,
        classTeacher: `${users.firstName} ${users.lastName}`,
      }));
    }
  }, [authInitialized, users, isHydrated, formData.classTeacher]);

  // --- Automatic GPA & Average Grade Calculation ---
  const academicSummary = useMemo(() => {
    const validCurrentGrades = formData.subjects
      .map((s) => GRADE_POINTS[s.currentGrade])
      .filter((pts): pts is number => pts !== undefined);

    const validPreviousGrades = formData.subjects
      .map((s) => GRADE_POINTS[s.previousGrade])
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
      currentGpa: currentGpa !== null ? currentGpa.toFixed(2) : '—',
      averageLetter: currentGpa !== null ? getLetterFromGpa(currentGpa) : '—',
      previousGpa: previousGpa !== null ? previousGpa.toFixed(2) : '—',
    };
  }, [formData.subjects]);

  const handleSaveAndBack = () => {
    if (!lookupId) return;

    try {
      localStorage.setItem(reportStorageKey, JSON.stringify(formData));
    } catch (error) {
      console.error('Failed to save report to localStorage:', error);
      alert('Unable to save the report. Please check your browser storage settings.');
      return;
    }

    router.push('/teacher/students');
  };

  const handleResetForm = () => {
    if (
      window.confirm(
        `Are you sure you want to clear all fields and reset the report for ${
          formData.studentName || lookupId
        }?`
      )
    ) {
      try {
        localStorage.removeItem(reportStorageKey);
      } catch (error) {
        console.error('Failed to remove report from localStorage:', error);
      }
      setFormData((prev) =>
        createInitialReportState(
          prev.studentName,
          prev.studentId,
          prev.gradeClass,
          prev.section,
          prev.academicYear,
          prev.parentGuardian
        )
      );
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'workingDays' || name === 'daysPresent') {
        const total = parseFloat(updated.workingDays);
        const present = parseFloat(updated.daysPresent);
        if (!isNaN(total) && total > 0 && !isNaN(present) && present >= 0) {
          const clampedPresent = Math.min(present, total);
          const absent = Math.max(0, total - clampedPresent);
          const percentage = ((clampedPresent / total) * 100).toFixed(1);
          updated.daysAbsent = String(absent);
          updated.attendancePercentage = `${percentage}%`;
        } else if (!updated.workingDays || !updated.daysPresent) {
          updated.attendancePercentage = '';
        }
      }
      return updated;
    });
  };

  const handleSubjectChange = (
    id: number,
    field: keyof Omit<AcademicSubjectRow, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleAddSubject = () => {
    setFormData((prev) => {
      const nextId =
        prev.subjects.length > 0
          ? Math.max(...prev.subjects.map((s) => s.id)) + 1
          : 1;
      return {
        ...prev,
        subjects: [
          ...prev.subjects,
          { id: nextId, subject: '', currentGrade: '', previousGrade: '', comments: '' },
        ],
      };
    });
  };

  const handleRemoveSubject = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((row) => row.id !== id),
    }));
  };

  const handleSkillChange = (
    id: number,
    field: keyof Omit<SkillAssessmentRow, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleAddSkill = () => {
    setFormData((prev) => {
      const nextId =
        prev.skills.length > 0
          ? Math.max(...prev.skills.map((s) => s.id)) + 1
          : 1;
      return {
        ...prev,
        skills: [
          ...prev.skills,
          { id: nextId, skillArea: '', rating: '', remarks: '' },
        ],
      };
    });
  };

  const handleRemoveSkill = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((row) => row.id !== id),
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  if (!authInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-sm font-semibold text-slate-600">Loading report...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 p-4 sm:p-8 justify-center items-center font-sans print:bg-white print:p-0">
      {isHydrated && studentNotFound && (
        <div className="w-full max-w-4xl mb-3 px-4 py-2 bg-amber-50 border border-amber-300 text-amber-800 rounded text-xs font-medium print:hidden">
          Student with ID &ldquo;{lookupId}&rdquo; was not found in{' '}
          <code>@student_v1_data</code>. You can still enter details manually below.
        </div>
      )}

      {/* Top Action Bar (Hidden when printing) */}
      <div className="flex flex-wrap items-center gap-2 mb-3 print:hidden">
        {!isReadOnly && (
          <button
            type="button"
            onClick={handleSaveAndBack}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#006699] hover:bg-[#004466] text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <span>Save &amp; Back to Directory</span>
          </button>
        )}

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
        >
          <Image
            src="/images/download.png"
            alt="Download or print report"
            width={32}
            height={32}
            className="w-8 h-8 object-contain"
          />
          <span>Download/Print Report</span>
        </button>

        {!isReadOnly && (
          <button
            type="button"
            onClick={handleResetForm}
            className="flex items-center gap-1.5 px-3 py-2.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <span>Reset Form</span>
          </button>
        )}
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
          {/* Logo Icon */}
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

          {/* Title Text */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#004466]">
              ACADEMIC
            </h1>
            <h2 className="text-3xl sm:text-4xl font-black tracking-wider text-[#33A2CC] -mt-1">
              PROGRESS REPORT
            </h2>
          </div>
        </div>

        {/* Form Body Wrap */}
        <fieldset disabled={isReadOnly} className="px-6 space-y-6">
          {/* 1. Student Information */}
          <section className="bg-white rounded-md p-4 shadow-xs border border-cyan-100">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#004466] border-b border-cyan-100 pb-1.5 mb-3">
              Student Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div>
                <label
                  htmlFor="studentName"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Student Name:
                </label>
                <input
                  id="studentName"
                  type="text"
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleInputChange}
                  readOnly={!studentNotFound}
                  className={`w-full px-2.5 py-1.5 border rounded font-bold text-slate-800 ${
                    !studentNotFound
                      ? 'bg-slate-50 border-slate-200'
                      : 'border-slate-300 focus:outline-none focus:border-[#006699]'
                  }`}
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Student ID / Roll No.:
                </label>
                <div className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded font-bold text-slate-800">
                  {formData.studentId || '—'}
                </div>
              </div>
              <div>
                <label
                  htmlFor="gradeClass"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Grade / Class / Program:
                </label>
                <input
                  id="gradeClass"
                  type="text"
                  name="gradeClass"
                  value={formData.gradeClass}
                  onChange={handleInputChange}
                  readOnly={!studentNotFound}
                  className={`w-full px-2.5 py-1.5 border rounded font-bold text-slate-800 ${
                    !studentNotFound
                      ? 'bg-slate-50 border-slate-200'
                      : 'border-slate-300 focus:outline-none focus:border-[#006699]'
                  }`}
                />
              </div>
              <div>
                <label
                  htmlFor="section"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Section:
                </label>
                <input
                  id="section"
                  type="text"
                  name="section"
                  value={formData.section}
                  onChange={handleInputChange}
                  placeholder="e.g. Science A"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-[#006699]"
                />
              </div>
              <div>
                <label
                  htmlFor="academicYear"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Academic Year / Term:
                </label>
                <input
                  id="academicYear"
                  type="text"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleInputChange}
                  placeholder="e.g. 2026/2027 - Term 1"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-[#006699]"
                />
              </div>
              <div>
                <label
                  htmlFor="reportDate"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Report Date:
                </label>
                <input
                  id="reportDate"
                  type="date"
                  name="reportDate"
                  value={formData.reportDate}
                  onChange={handleInputChange}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-[#006699]"
                />
              </div>
            </div>
          </section>

          {/* 2. Attendance Summary */}
          <section className="bg-white rounded-md p-4 shadow-xs border border-cyan-100">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#004466] border-b border-cyan-100 pb-1.5 mb-3">
              Attendance Summary
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label
                  htmlFor="workingDays"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Total Working Days:
                </label>
                <input
                  id="workingDays"
                  type="number"
                  min="0"
                  name="workingDays"
                  value={formData.workingDays}
                  onChange={handleInputChange}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-[#006699]"
                />
              </div>
              <div>
                <label
                  htmlFor="daysPresent"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Days Present:
                </label>
                <input
                  id="daysPresent"
                  type="number"
                  min="0"
                  name="daysPresent"
                  value={formData.daysPresent}
                  onChange={handleInputChange}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-[#006699]"
                />
              </div>
              <div>
                <label
                  htmlFor="daysAbsent"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Days Absent:
                </label>
                <input
                  id="daysAbsent"
                  type="text"
                  name="daysAbsent"
                  value={formData.daysAbsent}
                  readOnly
                  placeholder="Auto"
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-slate-700"
                />
              </div>
              <div>
                <label
                  htmlFor="attendancePercentage"
                  className="block font-semibold text-slate-600 mb-1"
                >
                  Attendance Percentage:
                </label>
                <input
                  id="attendancePercentage"
                  type="text"
                  name="attendancePercentage"
                  value={formData.attendancePercentage}
                  readOnly
                  placeholder="Auto"
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded font-bold text-[#006699]"
                />
              </div>
            </div>
          </section>

          {/* 3. Academic Performance Overview Table */}
          <section className="bg-white rounded-md p-4 shadow-xs border border-cyan-100">
            <div className="flex items-center justify-between border-b border-cyan-100 pb-1.5 mb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#004466]">
                Academic Performance Overview
              </h3>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={handleAddSubject}
                  className="px-2.5 py-1 bg-[#006699] hover:bg-[#004466] text-white text-xs font-semibold rounded transition cursor-pointer print:hidden"
                >
                  + Add Row
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-[#006699] text-white">
                    <th className="p-2 border border-cyan-700 w-1/3">
                      Subject / Course
                    </th>
                    <th className="p-2 border border-cyan-700 w-1/6">
                      Current Grade
                    </th>
                    <th className="p-2 border border-cyan-700 w-1/6">
                      Previous Grade
                    </th>
                    <th className="p-2 border border-cyan-700">
                      Teacher Comments
                    </th>
                    {!isReadOnly && (
                      <th className="p-2 border border-cyan-700 w-8 print:hidden"></th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {formData.subjects.map((row) => (
                    <tr key={row.id} className="even:bg-slate-50">
                      <td className="p-1.5 border border-slate-200">
                        <input
                          type="text"
                          value={row.subject}
                          onChange={(e) =>
                            handleSubjectChange(row.id, 'subject', e.target.value)
                          }
                          placeholder="Subject name"
                          className="w-full px-2 py-1 border border-transparent focus:border-slate-300 rounded focus:outline-none bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <select
                          aria-label="Current Grade"
                          value={row.currentGrade}
                          onChange={(e) =>
                            handleSubjectChange(
                              row.id,
                              'currentGrade',
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-transparent focus:border-slate-300 rounded focus:outline-none bg-transparent font-semibold text-slate-800 cursor-pointer"
                        >
                          <option value="">Select...</option>
                          {GRADE_OPTIONS.map((grade) => (
                            <option key={grade} value={grade}>
                              {grade} ({GRADE_POINTS[grade].toFixed(1)})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <select
                          aria-label="Previous Grade"
                          value={row.previousGrade}
                          onChange={(e) =>
                            handleSubjectChange(
                              row.id,
                              'previousGrade',
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-transparent focus:border-slate-300 rounded focus:outline-none bg-transparent text-slate-700 cursor-pointer"
                        >
                          <option value="">Select...</option>
                          {GRADE_OPTIONS.map((grade) => (
                            <option key={grade} value={grade}>
                              {grade} ({GRADE_POINTS[grade].toFixed(1)})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <input
                          type="text"
                          value={row.comments}
                          onChange={(e) =>
                            handleSubjectChange(row.id, 'comments', e.target.value)
                          }
                          placeholder="Subject remarks"
                          className="w-full px-2 py-1 border border-transparent focus:border-slate-300 rounded focus:outline-none bg-transparent"
                        />
                      </td>
                      {!isReadOnly && (
                        <td className="p-1.5 border border-slate-200 text-center print:hidden">
                          {formData.subjects.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSubject(row.id)}
                              aria-label="Remove subject row"
                              className="text-red-500 hover:text-red-700 font-bold px-1.5 py-0.5 rounded cursor-pointer"
                            >
                              &times;
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Automatic GPA & Average Summary Footer */}
            <div className="mt-3 pt-3 border-t border-cyan-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="bg-[#E6F4F8] px-3 py-2 rounded border border-cyan-200">
                <span className="block text-[11px] font-semibold text-slate-600">
                  Graded Subjects
                </span>
                <span className="text-sm font-extrabold text-[#004466]">
                  {academicSummary.gradedCount} / {formData.subjects.length}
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
              <div className="bg-slate-50 px-3 py-2 rounded border border-slate-200">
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
          <section className="bg-white rounded-md p-4 shadow-xs border border-cyan-100">
            <div className="flex items-center justify-between border-b border-cyan-100 pb-1.5 mb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#004466]">
                Skills &amp; Competencies Assessment
              </h3>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-2.5 py-1 bg-[#006699] hover:bg-[#004466] text-white text-xs font-semibold rounded transition cursor-pointer print:hidden"
                >
                  + Add Row
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-[#006699] text-white">
                    <th className="p-2 border border-cyan-700 w-1/3">
                      Skill Area
                    </th>
                    <th className="p-2 border border-cyan-700 w-1/4">Rating</th>
                    <th className="p-2 border border-cyan-700">Remarks</th>
                    {!isReadOnly && (
                      <th className="p-2 border border-cyan-700 w-8 print:hidden"></th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {formData.skills.map((row) => (
                    <tr key={row.id} className="even:bg-slate-50">
                      <td className="p-1.5 border border-slate-200">
                        <input
                          type="text"
                          value={row.skillArea}
                          onChange={(e) =>
                            handleSkillChange(row.id, 'skillArea', e.target.value)
                          }
                          placeholder="e.g. Teamwork, Punctuality"
                          className="w-full px-2 py-1 border border-transparent focus:border-slate-300 rounded focus:outline-none bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <select
                          aria-label="Skill Rating"
                          value={row.rating}
                          onChange={(e) =>
                            handleSkillChange(row.id, 'rating', e.target.value)
                          }
                          className="w-full px-2 py-1 border border-transparent focus:border-slate-300 rounded focus:outline-none bg-transparent font-medium text-slate-800 cursor-pointer"
                        >
                          <option value="">Select rating...</option>
                          {SKILL_RATING_OPTIONS.map((rating) => (
                            <option key={rating} value={rating}>
                              {rating}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <input
                          type="text"
                          value={row.remarks}
                          onChange={(e) =>
                            handleSkillChange(row.id, 'remarks', e.target.value)
                          }
                          placeholder="Observations"
                          className="w-full px-2 py-1 border border-transparent focus:border-slate-300 rounded focus:outline-none bg-transparent"
                        />
                      </td>
                      {!isReadOnly && (
                        <td className="p-1.5 border border-slate-200 text-center print:hidden">
                          {formData.skills.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(row.id)}
                              aria-label="Remove skill row"
                              className="text-red-500 hover:text-red-700 font-bold px-1.5 py-0.5 rounded cursor-pointer"
                            >
                              &times;
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 5. Remarks/Comments Split Sections */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Teacher's Comments */}
            <div className="bg-white rounded-md p-4 shadow-xs border border-cyan-100">
              <label
                htmlFor="teacherComments"
                className="block text-sm font-bold uppercase tracking-wider text-[#004466] border-b border-cyan-100 pb-1.5 mb-2"
              >
                Teacher&apos;s Comments
              </label>
              <textarea
                id="teacherComments"
                name="teacherComments"
                rows={3}
                value={formData.teacherComments}
                onChange={handleInputChange}
                placeholder="Enter overall academic and behavioral feedback..."
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-[#006699] resize-none"
              />
            </div>

            {/* Parent / Guardian Comments */}
            <div className="bg-white rounded-md p-4 shadow-xs border border-cyan-100">
              <label
                htmlFor="parentComments"
                className="block text-sm font-bold uppercase tracking-wider text-[#004466] border-b border-cyan-100 pb-1.5 mb-2"
              >
                Parent / Guardian Comments
              </label>
              <textarea
                id="parentComments"
                name="parentComments"
                rows={3}
                value={formData.parentComments}
                onChange={handleInputChange}
                placeholder="Enter parent or guardian feedback..."
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-[#006699] resize-none"
              />
            </div>
          </section>

          {/* 6. Footer Signatures Section */}
          <section className="bg-white rounded-md p-4 shadow-xs border border-cyan-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-6">
            <div>
              <input
                id="classTeacher"
                type="text"
                name="classTeacher"
                value={formData.classTeacher}
                onChange={handleInputChange}
                placeholder="Sign / Name"
                className="w-full px-2 py-1 border-b border-slate-400 focus:outline-none focus:border-[#006699] mb-1"
              />
              <label
                htmlFor="classTeacher"
                className="block font-bold text-[#004466]"
              >
                Class Teacher:
              </label>
            </div>
            <div>
              <input
                id="parentGuardian"
                type="text"
                name="parentGuardian"
                value={formData.parentGuardian}
                onChange={handleInputChange}
                placeholder="Sign / Name"
                className="w-full px-2 py-1 border-b border-slate-400 focus:outline-none focus:border-[#006699] mb-1"
              />
              <label
                htmlFor="parentGuardian"
                className="block font-bold text-[#004466]"
              >
                Parent / Guardian:
              </label>
            </div>
            <div>
              <input
                id="signatureDate"
                type="date"
                name="signatureDate"
                value={formData.signatureDate}
                onChange={handleInputChange}
                className="w-full px-2 py-1 border-b border-slate-400 focus:outline-none focus:border-[#006699] mb-1"
              />
              <label
                htmlFor="signatureDate"
                className="block font-bold text-[#004466]"
              >
                Date:
              </label>
            </div>
          </section>
        </fieldset>

        {/* Bottom Decorative Bars */}
        <div className="absolute bottom-0 right-0 left-0 h-4 flex justify-between pointer-events-none">
          <div className="w-1/4 bg-[#004466] transform skew-x-12 translate-y-1"></div>
          <div className="w-1/3 bg-[#006699] transform skew-x-12 translate-y-1"></div>
        </div>
      </div>
    </div>
  );
}
