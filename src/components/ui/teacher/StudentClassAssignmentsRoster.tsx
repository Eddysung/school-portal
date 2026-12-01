'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter, useParams, useSearchParams } from 'next/navigation';

// --- TypeScript Interfaces ---
export interface StudentRecord {
  id?: string;
  studentId?: string;
  class_id?: string;
  firstName: string;
  lastName: string;
  email: string;
  grade: string;
  homeroom?: string;
  joinedDate: string;
  status: string;
}

export interface SubjectRecord {
  id: string;
  subject_code: string;
  subject_name: string;
  description: string;
}

export interface AssignmentRecord {
  id: string;
  title: string;
  description: string;
  due_date: string;
  max_points: string | number;
  teacher_id: string;
  subject_id: string;
  class_id: string;
  created_at: string;
}

export interface AssignmentSubmissionRecord {
  submission_id: string;
  assignment_id: string;
  student_id: string;
  submission_text: string;
  file_url: string;
  due_date: string;
  points_earned: string | number;
  teacher_feedback: string;
  status: string;
  submitted_at: string;
}

type TaskFilterType = 'All' | 'Overdue';

const STUDENT_STORAGE_KEY = '@student_v1_data';
const SUBJECT_STORAGE_KEY = '@subject_v1_data';
const ASSIGNMENT_STORAGE_KEY = '@assignment_v1_data';
const SUBMISSION_STORAGE_KEY = '@submission_v1_data';

export default function StudentClassAssignmentsRoster() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const id = params?.id || '';
  const classId = searchParams.get('classId') || '';

  // Data States (with initial fallback records if localStorage is empty)
  const [students, setStudents] = useState<StudentRecord[]>([
    { class_id: 'STU-9402', firstName: 'Amina', lastName: 'Bello', email: 'a.bello@school.edu', grade: '10', homeroom: 'Biology P4', joinedDate: '2026-09-01', status: 'Active' },
    { class_id: 'STU-1104', firstName: 'Carlos', lastName: 'Vance', email: 'c.vance@school.edu', grade: '10', homeroom: 'Biology P4', joinedDate: '2026-09-02', status: 'Active' },
    { class_id: 'STU-4831', firstName: 'Sarah', lastName: 'Jenkins', email: 's.jenkins@school.edu', grade: '12', homeroom: 'English P3', joinedDate: '2025-09-04', status: 'Active' },
    { class_id: 'STU-7720', firstName: 'David', lastName: 'Kalu', email: 'd.kalu@school.edu', grade: '9', homeroom: 'English P3', joinedDate: '2026-09-05', status: 'Suspended' },
    { class_id: 'STU-3319', firstName: 'Elena', lastName: 'Rostova', email: 'e.rostova@school.edu', grade: '11', homeroom: 'Chemistry P1', joinedDate: '2025-09-01', status: 'Active' },
    { class_id: 'STU-6542', firstName: 'Marcus', lastName: 'Aurelius', email: 'm.aurelius@school.edu', grade: '12', homeroom: 'Chemistry P1', joinedDate: '2024-09-03', status: 'Inactive' },
  ]);

  const [subjects, setSubjects] = useState<SubjectRecord[]>([
    { id: 'STU-9402', subject_code: 'BIO-101', subject_name: 'Biology', description: 'Cell Biology & Genetics' },
    { id: 'STU-1104', subject_code: 'MTH-102', subject_name: 'Mathematics', description: 'Algebra & Calculus' },
    { id: 'STU-4831', subject_code: 'ENG-103', subject_name: 'English Language', description: 'Literature & Composition' },
    { id: 'STU-7720', subject_code: 'PHY-104', subject_name: 'Physics', description: 'Mechanics & Waves' },
    { id: 'STU-3319', subject_code: 'CHM-105', subject_name: 'Chemistry', description: 'Organic Chemistry' },
    { id: 'STU-6542', subject_code: 'HIS-106', subject_name: 'History', description: 'World History' },
  ]);

  const [assignments, setAssignments] = useState<AssignmentRecord[]>([
    { id: 'STU-9402', title: 'Cell Division Lab Report', description: 'Mitosis and meiosis microscopy analysis', due_date: '2026-09-01T23:59:00', max_points: '100', teacher_id: '', subject_id: 'STU-9402', class_id: '', created_at: '' },
    { id: 'STU-1104', title: 'Quadratic Equations Worksheet', description: 'Solve problems 1-20 showing full steps', due_date: '2026-12-15T23:59:00', max_points: '50', teacher_id: '', subject_id: 'STU-1104', class_id: '', created_at: '' },
  ]);

  const [assignmentSubmission, setAssignmentSubmission] = useState<AssignmentSubmissionRecord[]>([]);

  // Filtering & Search States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<TaskFilterType>('All');

  // Load persisted data from localStorage on client mount
  useEffect(() => {
    try {
      const storedStudents = localStorage.getItem(STUDENT_STORAGE_KEY);
      if (storedStudents) {
        const parsed = JSON.parse(storedStudents);
        if (Array.isArray(parsed) && parsed.length > 0) setStudents(parsed);
      }

      const storedSubjects = localStorage.getItem(SUBJECT_STORAGE_KEY);
      if (storedSubjects) {
        const parsed = JSON.parse(storedSubjects);
        if (Array.isArray(parsed) && parsed.length > 0) setSubjects(parsed);
      }

      const storedAssignments = localStorage.getItem(ASSIGNMENT_STORAGE_KEY);
      if (storedAssignments) {
        const parsed = JSON.parse(storedAssignments);
        if (Array.isArray(parsed)) setAssignments(parsed);
      }

      const storedSubmissions = localStorage.getItem(SUBMISSION_STORAGE_KEY);
      if (storedSubmissions) {
        const parsed = JSON.parse(storedSubmissions);
        if (Array.isArray(parsed)) setAssignmentSubmission(parsed);
      }
    } catch (error) {
      console.error('Failed to load assignments from localStorage:', error);
    }
  }, []);

  // Helper to check if an assignment is overdue
  const isOverdue = (dueDate: string): boolean => {
    if (!dueDate) return false;
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed < new Date();
  };

  // Scope assignments by classId if provided
  const scopedAssignments = useMemo(() => {
    if (!classId) return assignments;
    return assignments.filter(
      (a) => !a.class_id || a.class_id === classId
    );
  }, [assignments, classId]);

  // Filter Handler Processing Matrix
  const filteredAssignments = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return scopedAssignments.filter((assignment) => {
      const subject = subjects.find((s) => s.id === assignment.subject_id);

      const matchesSearch =
        !query ||
        (assignment.title || '').toLowerCase().includes(query) ||
        (assignment.description || '').toLowerCase().includes(query) ||
        (assignment.due_date || '').toLowerCase().includes(query) ||
        (subject?.subject_name || '').toLowerCase().includes(query) ||
        (subject?.subject_code || '').toLowerCase().includes(query);

      if (activeFilter === 'Overdue') {
        return matchesSearch && isOverdue(assignment.due_date);
      }
      return matchesSearch;
    });
  }, [scopedAssignments, subjects, searchTerm, activeFilter]);

  // Count summaries
  const counts = useMemo(
    () => ({
      All: scopedAssignments.length,
      Overdue: scopedAssignments.filter((a) => isOverdue(a.due_date)).length,
    }),
    [scopedAssignments]
  );

  // Resolve current student name for header context
  const currentStudent = useMemo(
    () =>
      students.find(
        (s) => s.id === id || s.studentId === id || s.class_id === id
      ) || null,
    [students, id]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-slate-500 font-medium">
              Single Student Assignments
            </span>
          </div>
          {currentStudent && (
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              {currentStudent.firstName} {currentStudent.lastName}
            </h1>
          )}
        </div>
      </div>

      {/* FILTER & CONTROL PANEL TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input Field Layout */}
        <div className="relative w-full md:w-80">
          <Image
            src="/images/search.png"
            alt="Search"
            width={16}
            height={16}
            className="w-4 h-4 absolute left-3 top-2.5 opacity-60 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search assignment title or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition font-medium"
          />
        </div>

        {/* Status Metrics Cards */}
        <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
          {(
            [
              {
                label: 'All Tasks',
                count: counts.All,
                color: 'border-gray-200 bg-white text-gray-700',
                type: 'All' as TaskFilterType,
              },
              {
                label: 'Overdue',
                count: counts.Overdue,
                color: 'border-red-100 bg-red-50/50 text-red-700',
                type: 'Overdue' as TaskFilterType,
              },
            ] as const
          ).map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={() => setActiveFilter(card.type)}
              className={`px-4 py-2 border rounded-2xl text-left transition-all duration-200 cursor-pointer ${
                card.color
              } ${
                activeFilter === card.type
                  ? 'ring-2 ring-offset-2 ring-blue-600 scale-[1.02]'
                  : 'hover:shadow-md'
              }`}
            >
              <span className="text-xs font-medium block opacity-80">
                {card.label}
              </span>
              <span className="text-lg font-bold mt-0.5 block">
                {card.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* CORE ASSIGNMENT CARD LIST CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        {filteredAssignments.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {filteredAssignments.map((assignment) => {
              const overdue = isOverdue(assignment.due_date);

              // Look up actual subject code and name from subjects state
              const matchedSubject = subjects.find(
                (s) => s.id === assignment.subject_id
              );
              const subjectCode =
                matchedSubject?.subject_code || assignment.subject_id || 'SUBJ';
              const subjectName =
                matchedSubject?.subject_name || 'General Course';

              // Check if student already has a submission
              const existingSubmission = assignmentSubmission.find(
                (sub) =>
                  sub.assignment_id === assignment.id &&
                  (!id || sub.student_id === id)
              );

              const assignmentDetailUrl = `/teacher/teacher-student-assignment?assignment=${encodeURIComponent(
                assignment.id
              )}&class=${encodeURIComponent(classId)}&student=${encodeURIComponent(
                id
              )}`;

              const formattedDueDate = assignment.due_date
                ? new Date(assignment.due_date).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'No due date';

              return (
                <div
                  key={assignment.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-gray-50/60 transition gap-4"
                >
                  <div className="flex items-start gap-4">
                    {/* Subject Icon Anchor */}
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl hidden sm:block shrink-0">
                      <Image
                        src="/images/bookopen.png"
                        alt="Subject icon"
                        width={24}
                        height={24}
                        className="w-6 h-6 object-contain"
                      />
                    </div>

                    {/* Assignment Context */}
                    <button
                      type="button"
                      onClick={() => router.push(assignmentDetailUrl)}
                      className="text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {subjectCode}
                        </span>
                        <span className="text-sm text-gray-900">•</span>
                        <span className="text-xs text-gray-900 font-medium">
                          {subjectName}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 mt-1 hover:text-blue-600 transition">
                        {assignment.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Image
                            src="/images/calendar.png"
                            alt="Calendar"
                            width={16}
                            height={16}
                            className="w-4 h-4 opacity-70 object-contain"
                          />
                          Due: {formattedDueDate}
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Status Actions / Grade Values */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
                    <div className="text-right hidden sm:block">
                      <span className="text-xs text-gray-400 block">Weight</span>
                      <span className="text-sm font-semibold text-gray-700">
                        {assignment.max_points || 0} Points
                      </span>
                    </div>

                    {/* Pill Badge Elements */}
                    <div>
                      {existingSubmission?.status ? (
                        <button
                          type="button"
                          onClick={() => router.push(assignmentDetailUrl)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 cursor-pointer hover:bg-emerald-200 transition"
                        >
                          {existingSubmission.status}
                        </button>
                      ) : overdue ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                          <Image
                            src="/images/calendar.png"
                            alt="Overdue"
                            width={14}
                            height={14}
                            className="w-3.5 h-3.5 object-contain"
                          />
                          Overdue
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => router.push(assignmentDetailUrl)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition shadow-sm hover:shadow cursor-pointer"
                        >
                          Submit Task
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 px-4 text-center text-slate-400 font-medium bg-slate-50/10">
            <Image
              src="/images/user.png"
              alt="No assignments"
              width={56}
              height={56}
              className="w-14 h-14 mx-auto opacity-40 mb-2 object-contain"
            />
            No registered assignments matching active filter criteria found.
          </div>
        )}

        {/* PAGINATION GRID FOOTER */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-slate-500 bg-slate-50/50">
          <span className="text-[11px] font-medium">
            Showing{' '}
            <strong className="text-slate-800">
              {filteredAssignments.length}
            </strong>{' '}
            of{' '}
            <strong className="text-slate-800">
              {scopedAssignments.length}
            </strong>{' '}
            registered Assignments
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                src="/images/back.png"
                alt="Previous page"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
              />
            </button>
            <button
              type="button"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                src="/images/forward.png"
                alt="Next page"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
