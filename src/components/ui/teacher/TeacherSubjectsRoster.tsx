'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
export interface SubjectItem {
  id: string;
  subject_name: string;
  subject_code: string;
  description?: string;
  teacher?: string;
}

export interface PortalUser {
  teacherId?: string;
  [key: string]: unknown;
}

const STORAGE_KEY = '@subject_v1_data';
const ITEMS_PER_PAGE = 10;

export default function TeacherSubjectsRoster() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [user, setUser] = useState<PortalUser | null>(null);

  // Filtering, Menu & Pagination States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Load user & subjects safely on the client (avoids Next.js SSR hydration mismatch)
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('portal_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser) as PortalUser);
      }

      const storedSubjects = localStorage.getItem(STORAGE_KEY);
      if (storedSubjects) {
        setSubjects(JSON.parse(storedSubjects) as SubjectItem[]);
      }
    } catch (error) {
      console.error('Failed to load portal data from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Reset to page 1 when search term updates
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Filter subjects assigned to the active teacher
  const filteredSubjects = useMemo(() => {
    const normalizedTeacherId = user?.teacherId?.toLowerCase();
    const normalizedQuery = searchTerm.trim().toLowerCase();

    return subjects.filter((subject) => {
      const matchesTeacher =
        Boolean(normalizedTeacherId) &&
        subject.teacher?.toLowerCase() === normalizedTeacherId;

      if (!matchesTeacher) return false;
      if (!normalizedQuery) return true;

      return (
        subject.subject_code?.toLowerCase().includes(normalizedQuery) ||
        subject.subject_name?.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [subjects, user?.teacherId, searchTerm]);

  // Pagination Calculations
  const totalPages = Math.max(1, Math.ceil(filteredSubjects.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedSubjects = filteredSubjects.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const canGoBack = safeCurrentPage > 1;
  const canGoForward = safeCurrentPage < totalPages;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Teacher Subjects Directory
          </h1>
        </div>
      </div>

      {/* FILTER & CONTROL PANEL TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input Field */}
        <div className="relative w-full md:w-80">
          <Image
            src="/images/search.png"
            alt="Search subjects"
            width={16}
            height={16}
            className="w-4 h-4 absolute left-3 top-2.5 object-contain pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search name or code..."
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearchTerm(e.target.value)
            }
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition font-medium"
          />
        </div>
      </div>

      {/* CORE SPREADSHEET TABLE GRID CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/40">
                <th className="py-3.5 pl-4">Subjects Name</th>
                <th className="py-3.5">Subjects Code</th>
                <th className="py-3.5">Description</th>
                <th className="py-3.5 pr-4 text-center w-12">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-12 text-center text-slate-400 font-medium bg-slate-50/10"
                  >
                    Loading subjects...
                  </td>
                </tr>
              ) : paginatedSubjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-12 text-center text-slate-400 font-medium bg-slate-50/10"
                  >
                    <Image
                      src="/images/user.png"
                      alt="No subjects found"
                      width={56}
                      height={56}
                      className="w-14 h-14 mx-auto mb-2 object-contain opacity-60"
                    />
                    No registered subjects matching active criteria found.
                  </td>
                </tr>
              ) : (
                paginatedSubjects.map((subject) => (
                  <tr
                    key={subject.id}
                    className="hover:bg-slate-50/40 transition"
                  >
                    <td className="py-3 pl-4 font-bold text-slate-900">
                      <span className="truncate block">
                        {subject.subject_name}
                      </span>
                    </td>
                    <td className="py-3 font-mono font-bold text-slate-500">
                      {subject.subject_code}
                    </td>
                    <td className="py-3 text-slate-600 font-normal">
                      {subject.description || '—'}
                    </td>
                    <td className="py-3 text-center pr-4 relative">
                      <button
                        type="button"
                        aria-label="Subject actions"
                        onClick={() =>
                          setActiveMenuId(
                            activeMenuId === subject.id ? null : subject.id
                          )
                        }
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer inline-flex items-center justify-center"
                      >
                        <Image
                          src="/images/more-vertical.png"
                          alt="More actions"
                          width={32}
                          height={32}
                          className="w-8 h-8 object-contain"
                        />
                      </button>

                      {activeMenuId === subject.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveMenuId(null)}
                          />
                          <div className="absolute right-6 top-8 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-44 text-left z-20">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                const teacherQuery = user?.teacherId
                                  ? `?teacherId=${encodeURIComponent(user.teacherId)}`
                                  : '';
                                router.push(
                                  `/teacher/subject-assignments/${subject.id}${teacherQuery}`
                                );
                              }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-semibold text-[13px] cursor-pointer"
                            >
                              <Image
                                src="/images/eye.png"
                                alt="View assignments"
                                width={12}
                                height={12}
                                className="w-3 h-3 object-contain"
                              />
                              <span>View Assignments</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuId(null);
                                const teacherQuery = user?.teacherId
                                  ? `?teacherId=${encodeURIComponent(user.teacherId)}`
                                  : '';
                                router.push(
                                  `/teacher/create-assignment/${subject.id}${teacherQuery}`
                                );
                              }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-semibold text-[13px] cursor-pointer"
                            >
                              <Image
                                src="/images/plus.png"
                                alt="Create assignment"
                                width={12}
                                height={12}
                                className="w-3 h-3 object-contain"
                              />
                              <span>Create Assignment</span>
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION GRID FOOTER */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-medium">
          <div>
            Showing{' '}
            <span className="font-bold text-slate-700">
              {paginatedSubjects.length}
            </span>{' '}
            of{' '}
            <span className="font-bold text-slate-700">
              {filteredSubjects.length}
            </span>{' '}
            matching subjects (Page {safeCurrentPage} of {totalPages})
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous page"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={!canGoBack}
              className={`px-2.5 py-1 border border-slate-200 bg-white rounded-lg transition font-semibold ${
                canGoBack
                  ? 'hover:bg-slate-50 text-slate-700 cursor-pointer'
                  : 'text-slate-400 opacity-50 cursor-not-allowed'
              }`}
            >
              Prev
            </button>
            <button
              type="button"
              aria-label="Next page"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={!canGoForward}
              className={`px-2.5 py-1 border border-slate-200 bg-white rounded-lg transition font-semibold ${
                canGoForward
                  ? 'hover:bg-slate-50 text-slate-700 cursor-pointer'
                  : 'text-slate-400 opacity-50 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
