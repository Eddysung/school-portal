'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';

// --- TypeScript Interfaces ---
interface PortalUser {
  id?: string | number;
  studentId?: string;
  firstName?: string;
  lastName?: string;
  [key: string]: unknown;
}

interface AssignmentItem {
  id: string;
  subject_id?: string;
  title: string;
  instructions?: string;
  due_date: string;
  points?: number | string;
  status?: 'Pending' | 'Submitted' | 'Graded' | string;
  [key: string]: unknown;
}

interface SubmissionRecord {
  id: string;
  assignment_id: string;
  student_id: string;
  point_earned: number;
  status: 'pending' | 'submitted' | 'graded' | string;
  submitted_at?: string;
  points?: number;
}

interface SubjectItem {
  id: string;
  subject_name: string;
  subject_code: string;
  description?: string;
}

const STORAGE_KEY = '@teacher_assignment_v1_data';
const SUBJECT_STORAGE_KEY = '@subject_v1_data';
const SUBMISSION_STORAGE_KEY = '@student_submission_v1_data';
const PORTAL_USER_KEY = 'portal_user';

export default function StudentAssignmentsRoster(): React.JSX.Element {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Filtering / Search States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filter, setFilter] = useState<'All' | 'Overdue' | 'Submitted' | 'Graded' | string>('All');

  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [user, setUser] = useState<PortalUser | null>(null);

  // Subject Header State
  const [formData, setFormData] = useState<SubjectItem>({
    id: '',
    subject_name: '',
    subject_code: '',
    description: '',
  });

  // Load existing data from localStorage on component mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const savedUserRaw = localStorage.getItem(PORTAL_USER_KEY);
      if (savedUserRaw) {
        setUser(JSON.parse(savedUserRaw));
      }

      const storedAssignment = localStorage.getItem(STORAGE_KEY);
      if (storedAssignment) {
        const parsedAssignment: AssignmentItem[] = JSON.parse(storedAssignment);
        setAssignments(Array.isArray(parsedAssignment) ? parsedAssignment : []);
      }

      const storedSubmissions = localStorage.getItem(SUBMISSION_STORAGE_KEY);
      if (storedSubmissions) {
        const parsedSubmissions: SubmissionRecord[] = JSON.parse(storedSubmissions);
        setSubmissions(Array.isArray(parsedSubmissions) ? parsedSubmissions : []);
      }

      const storedSubjects = localStorage.getItem(SUBJECT_STORAGE_KEY);
      if (storedSubjects) {
        const parsedSubjects: SubjectItem[] = JSON.parse(storedSubjects);
        const targetSubject = parsedSubjects.find((u) => u?.id === id);

        if (targetSubject) {
          setFormData({
            id: targetSubject.id ?? '',
            subject_name: targetSubject.subject_name ?? '',
            subject_code: targetSubject.subject_code ?? '',
            description: targetSubject.description ?? '',
          });
        }
      }
    } catch (error) {
      console.error('Failed to load assignments roster:', error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Match the logged-in student's submission for a given assignment
  const getStudentSubmission = (assignmentId: string): SubmissionRecord | undefined => {
    if (!user) return undefined;
    const studentIdentifiers = [
      user.id !== undefined ? String(user.id) : '',
      user.studentId ? String(user.studentId) : '',
    ].filter(Boolean);

    return submissions.find(
      (s) =>
        s.assignment_id === assignmentId &&
        studentIdentifiers.includes(String(s.student_id))
    );
  };

  // Helper to check if an unsubmitted assignment is overdue
  const isOverdue = (dueDate: string): boolean => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  // Assignments scoped to the current subject
  const subjectAssignments = assignments.filter(
    (a) => a?.subject_id?.toLowerCase() === id.toLowerCase()
  );

  // Filter Handler Processing Matrix
  const filteredAssignments = subjectAssignments.filter((assignment) => {
    const matchesSearch =
      (assignment?.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assignment?.instructions || '').toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    const submission = getStudentSubmission(assignment.id);

    if (filter === 'Overdue') {
      return !submission && isOverdue(assignment?.due_date);
    }
    if (filter === 'Submitted') {
      return Boolean(submission);
    }
    if (filter === 'Graded') {
      return submission?.status === 'graded';
    }

    return true;
  });

  // Count summaries scoped to the current subject
  const counts = {
    All: subjectAssignments.length,
    Overdue: subjectAssignments.filter(
      (a) => !getStudentSubmission(a.id) && isOverdue(a.due_date)
    ).length,
    Submitted: subjectAssignments.filter((a) => Boolean(getStudentSubmission(a.id))).length,
    Graded: subjectAssignments.filter(
      (a) => getStudentSubmission(a.id)?.status === 'graded'
    ).length,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex flex-row items-center gap-2 mb-1">
            <span className="text-xs text-slate-500 font-medium">
              Single Subject Assignments
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                {formData?.subject_name}
              </span>
              <span className="text-xs text-gray-900">•</span>
              <span className="text-xs text-gray-900 font-medium">
                {formData?.subject_code}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FILTER & CONTROL PANEL TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input Field Layout */}
        <div className="relative w-full md:w-80">
          <Image
            className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
            src="/images/search.png"
            alt="Search icon"
            width={16}
            height={16}
          />
          <input
            type="text"
            placeholder="Search name..."
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearchTerm(e.target.value)
            }
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition font-medium"
          />
        </div>

        {/* Status Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          {[
            {
              label: 'All Tasks',
              count: counts.All,
              color: 'border-gray-200 bg-white text-gray-700',
              type: 'All',
            },
            {
              label: 'Submitted',
              count: counts.Submitted,
              color: 'border-indigo-100 bg-indigo-50/50 text-indigo-700',
              type: 'Submitted',
            },
            {
              label: 'Graded',
              count: counts.Graded,
              color: 'border-emerald-100 bg-emerald-50/50 text-emerald-700',
              type: 'Graded',
            },
            {
              label: 'Overdue',
              count: counts.Overdue,
              color: 'border-red-100 bg-red-50/50 text-red-700',
              type: 'Overdue',
            },
          ].map((card) => (
            <button
              type="button"
              key={card.label}
              onClick={() => setFilter(card.type)}
              className={`px-3 py-2 border rounded-2xl text-left transition-all duration-200 cursor-pointer ${
                card.color
              } ${
                filter === card.type
                  ? 'ring-2 ring-offset-2 ring-blue-600 scale-[1.02]'
                  : 'hover:shadow-md'
              }`}
            >
              <span className="text-xs font-medium block opacity-80">
                {card.label}
              </span>
              <span className="text-lg font-bold mt-0.5 block">{card.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CORE ASSIGNMENT LIST CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-xs font-medium">
            Loading assignments...
          </div>
        ) : filteredAssignments.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {filteredAssignments.map((assignment) => {
              const submission = getStudentSubmission(assignment.id);
              const isGraded = submission?.status === 'graded';
              const isSubmitted = Boolean(submission);
              const overdue = !isSubmitted && isOverdue(assignment.due_date);

              const targetRoute = isSubmitted
                ? `/student/view-assignment/${assignment.id}`
                : `/student/submit-assignment/${assignment.id}`;

              return (
                <div
                  key={assignment.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-gray-50/60 transition gap-4"
                >
                  <div className="flex items-start gap-4">
                    {/* Subject Icon Anchor */}
                    <div
                      className={`p-3 rounded-xl hidden sm:block shrink-0 ${
                        isGraded
                          ? 'bg-emerald-50 text-emerald-600'
                          : isSubmitted
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      <Image
                        className="w-6 h-6"
                        src="/images/bookopen.png"
                        alt="Assignment icon"
                        width={24}
                        height={24}
                      />
                    </div>

                    {/* Assignment Context */}
                    <button
                      type="button"
                      onClick={() => router.push(targetRoute)}
                      className="text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900 mt-1 hover:text-blue-600 transition cursor-pointer">
                          {assignment.title}
                        </h3>
                        {isGraded && (
                          <span className="mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                            Graded • {submission?.point_earned}/{assignment.points} pts
                          </span>
                        )}
                        {isSubmitted && !isGraded && (
                          <span className="mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700">
                            Submitted
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Image
                            className="w-4 h-4 text-gray-400"
                            src="/images/calendar.png"
                            alt="Calendar icon"
                            width={16}
                            height={16}
                          />
                          Due:{' '}
                          {assignment.due_date
                            ? new Date(assignment.due_date).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'No due date'}
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Status Actions / Grade Values */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
                    <div className="text-right hidden sm:block">
                      <span className="text-xs text-gray-400 block">
                        {isGraded ? 'Score' : 'Points'}
                      </span>
                      <span className="text-sm font-semibold text-gray-700">
                        {isGraded
                          ? `${submission?.point_earned} / ${assignment.points} pts`
                          : `${assignment.points} Points`}
                      </span>
                    </div>

                    {/* Conditional Action Buttons */}
                    <div>
                      {isGraded ? (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/student/view-assignment/${assignment.id}`)
                          }
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl transition shadow-sm hover:shadow cursor-pointer"
                        >
                          View Results
                        </button>
                      ) : isSubmitted ? (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/student/view-assignment/${assignment.id}`)
                          }
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition shadow-sm hover:shadow cursor-pointer"
                        >
                          View Submission
                        </button>
                      ) : overdue ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                          <Image
                            className="w-3.5 h-3.5"
                            src="/images/calendar.png"
                            alt="Overdue icon"
                            width={14}
                            height={14}
                          />{' '}
                          Overdue
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/student/submit-assignment/${assignment.id}`)
                          }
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
          <div className="p-6 flex flex-col items-center justify-center hover:bg-gray-50/60 transition gap-4 py-12 text-center text-slate-400 font-medium bg-slate-50/10">
            <Image
              className="w-14 h-14 mx-auto text-slate-300 mb-2"
              src="/images/bookopen.png"
              alt="No assignments"
              width={56}
              height={56}
            />
            <span>No Assignments found.</span>
          </div>
        )}

        {/* PAGINATION GRID FOOTER */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-slate-500 bg-slate-50/50">
          <span className="text-[11px] font-medium">
            Showing <strong className="text-slate-800">{filteredAssignments.length}</strong> of{' '}
            <strong className="text-slate-800">{subjectAssignments.length}</strong> registered Assignments
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                className="w-8 h-8"
                src="/images/back.png"
                alt="Previous page"
                width={32}
                height={32}
              />
            </button>

            <button
              type="button"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                className="w-8 h-8"
                src="/images/forward.png"
                alt="Next page"
                width={32}
                height={32}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
