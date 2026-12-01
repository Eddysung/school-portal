'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
export interface SubjectRecord {
  id: string;
  subject_name: string;
  subject_code: string;
  description?: string;
}

export interface TeacherAssignmentRecord {
  id: string;
  title: string;
  instructions?: string;
  description?: string;
  due_date: string;
  points?: string | number;
  max_points?: string | number;
  teacher_id?: string;
  subject_id: string;
  class_id?: string;
  created_at?: string;
}

interface PortalUser {
  id?: string;
  teacherId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

type TaskFilterType = 'All' | 'Overdue';

const STORAGE_KEY = '@teacher_assignment_v1_data';
const SUBJECT_STORAGE_KEY = '@subject_v1_data';
const PORTAL_USER_KEY = 'portal_user';

export default function TeacherAssignmentsRoster() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<TaskFilterType>('All');

  const [assignments, setAssignments] = useState<TeacherAssignmentRecord[]>([]);
  const [subjects, setSubjects] = useState<SubjectRecord[]>([]);
  const [portalUser, setPortalUser] = useState<PortalUser | null>(null);

  // Load portal user, subjects, and assignments safely on client mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(PORTAL_USER_KEY);
      if (savedUser) {
        setPortalUser(JSON.parse(savedUser) as PortalUser);
      }

      const storedSubjects = localStorage.getItem(SUBJECT_STORAGE_KEY);
      if (storedSubjects) {
        const parsedSubjects: unknown = JSON.parse(storedSubjects);
        if (Array.isArray(parsedSubjects)) {
          setSubjects(parsedSubjects as SubjectRecord[]);
        }
      }

      const storedAssignment = localStorage.getItem(STORAGE_KEY);
      if (storedAssignment) {
        const parsedAssignment: unknown = JSON.parse(storedAssignment);
        if (Array.isArray(parsedAssignment)) {
          setAssignments(parsedAssignment as TeacherAssignmentRecord[]);
        }
      }
    } catch (error) {
      console.error('Failed to load teacher assignments from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Helper to check if an assignment is overdue
  const isOverdue = (dueDate: string): boolean => {
    if (!dueDate) return false;
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed < new Date();
  };

  // Scope assignments to the logged-in teacher
  const teacherAssignments = useMemo(() => {
    const currentTeacherId = portalUser?.teacherId?.toLowerCase();
    if (!currentTeacherId) return assignments;

    return assignments.filter(
      (assignment) =>
        !assignment?.teacher_id ||
        assignment.teacher_id.toLowerCase() === currentTeacherId
    );
  }, [assignments, portalUser]);

  // Apply search and overdue filters
  const filteredAssignments = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return teacherAssignments.filter((assignment) => {
      const targetSubject = subjects.find(
        (u) => u?.id === assignment?.subject_id
      );

      const matchesSearch =
        !query ||
        (assignment?.title || '').toLowerCase().includes(query) ||
        (assignment?.instructions || assignment?.description || '')
          .toLowerCase()
          .includes(query) ||
        (targetSubject?.subject_name || '').toLowerCase().includes(query) ||
        (targetSubject?.subject_code || '').toLowerCase().includes(query);

      if (activeFilter === 'Overdue') {
        return matchesSearch && isOverdue(assignment?.due_date);
      }

      return matchesSearch;
    });
  }, [teacherAssignments, subjects, searchTerm, activeFilter]);

  // Count summaries scoped to this teacher's assignments
  const counts = useMemo(
    () => ({
      All: teacherAssignments.length,
      Overdue: teacherAssignments.filter((a) => isOverdue(a?.due_date)).length,
    }),
    [teacherAssignments]
  );

  // Helper to save current state to localStorage
  const saveToStorage = (updatedAssignments: TeacherAssignmentRecord[]) => {
    setAssignments(updatedAssignments);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAssignments));
  };

  const handleDeleteAssignment = (id: string) => {
    if (window.confirm('Are you sure you want to delete this Assignment?')) {
      const updatedAssignments = assignments.filter((add) => add.id !== id);
      saveToStorage(updatedAssignments);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-600 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              Registry Core
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Assignments
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Assignment Directory
          </h1>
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
            placeholder="Search name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition font-medium"
          />
        </div>

        {/* Status Metrics Cards */}
        <div className="grid grid-cols-2 gap-4">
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
              className={`p-2 border rounded-2xl text-left transition-all duration-200 cursor-pointer ${
                card.color
              } ${
                activeFilter === card.type
                  ? 'ring-2 ring-offset-2 ring-blue-600 scale-[1.02]'
                  : 'hover:shadow-md'
              }`}
            >
              <span className="text-sm font-medium block opacity-80">
                {card.label}
              </span>
              <span className="text-lg font-bold mt-1 block">{card.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CORE ASSIGNMENT LIST CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="py-12 text-center text-slate-400 text-xs font-medium">
            Loading assignments...
          </div>
        ) : filteredAssignments.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {filteredAssignments.map((assignment) => {
              const overdue = isOverdue(assignment.due_date);
              const targetSubject = subjects.find(
                (u) => u?.id === assignment?.subject_id
              );
              const subjectCode =
                targetSubject?.subject_code || assignment.subject_id || 'SUBJ';
              const subjectName =
                targetSubject?.subject_name || 'General Subject';

              const formattedDueDate = assignment?.due_date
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
                        alt="Assignment icon"
                        width={24}
                        height={24}
                        className="w-6 h-6 object-contain"
                      />
                    </div>

                    {/* Assignment Context */}
                    <button
                      type="button"
                      onClick={() => {
                        router.push(
                          `/teacher/teacher-assignments?assignment=${encodeURIComponent(
                            assignment.id
                          )}&class=${encodeURIComponent(
                            assignment.class_id || ''
                          )}&subject=${encodeURIComponent(
                            assignment.subject_id || ''
                          )}`
                        );
                      }}
                      className="text-left cursor-pointer"
                    >
                      <div className="flex flex-row items-center">
                        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          {subjectName} • {subjectCode}
                        </span>
                      </div>

                      <h3 className="text-xs font-semibold text-gray-900 mt-1 hover:text-blue-600 transition cursor-pointer">
                        {assignment.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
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
                  <div className="flex items-center justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 w-full sm:w-auto">
                    <div className="text-right hidden sm:block">
                      <span className="text-xs text-gray-400 block">
                        Max Point
                      </span>
                      <span className="text-sm font-semibold text-gray-700">
                        {assignment.points ?? assignment.max_points ?? 0}
                      </span>
                    </div>

                    {/* Pill Badge Elements */}
                    {overdue && (
                      <div className="flex flex-col ml-3">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                          Overdue
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col ml-3">
                      <button
                        type="button"
                        onClick={() => {
                          router.push(
                            `/teacher/create-assignment/${encodeURIComponent(
                              targetSubject?.id || assignment.subject_id || ''
                            )}?teacherId=${encodeURIComponent(
                              portalUser?.teacherId || ''
                            )}&editId=${encodeURIComponent(assignment.id)}`
                          );
                        }}
                        className="px-4 py-2 mb-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-xl transition shadow-sm hover:shadow cursor-pointer"
                      >
                        Edit Assignment
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteAssignment(assignment.id)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-xl transition shadow-sm hover:shadow cursor-pointer"
                      >
                        Delete Assignment
                      </button>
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
            No registered assignments matching active layout criteria parameters found.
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
              {teacherAssignments.length}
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
