'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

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

interface ClassSubjectItem {
  class_id?: string | number;
  subject_id?: string | number;
}

interface SubjectItem {
  id: string;
  subject_name: string;
  subject_code: string;
  description?: string;
  [key: string]: unknown;
}

const STORAGE_KEY = '@subject_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';
const CLASS_SUBJECT_STORAGE_KEY = '@class_subject_v1_data';

export default function StudentSubjectsRoster(): React.JSX.Element {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [user, setUser] = useState<PortalUser | null>(null);

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [classSubject, setClassSubject] = useState<ClassSubjectItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);

  // Filtering / Search States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<string>('All');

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

    try {
      const savedUserRaw = localStorage.getItem('portal_user');
      const parsedUser: PortalUser | null = savedUserRaw
        ? JSON.parse(savedUserRaw)
        : null;
      setUser(parsedUser);

      const storedSubjects = localStorage.getItem(STORAGE_KEY);
      const storedClasses = localStorage.getItem(CLASS_STORAGE_KEY);
      const storedSubjectClasses = localStorage.getItem(CLASS_SUBJECT_STORAGE_KEY);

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
        const parsedSubjects: SubjectItem[] = JSON.parse(storedSubjects);
        // Deduplicate subjects by `id` so duplicate records in @subject_v1_data never cause key collisions
        const uniqueSubjects = Array.from(
          new Map(
            (Array.isArray(parsedSubjects) ? parsedSubjects : []).map((sub) => [
              String(sub.id).trim(),
              sub,
            ])
          ).values()
        );
        setSubjects(uniqueSubjects);
      }

      if (storedSubjectClasses) {
        setClassSubject(JSON.parse(storedSubjectClasses));
      }
    } catch (error) {
      console.error('Failed to load student subjects data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const matchingSubjects = useMemo(() => {
    const userClassId = String(user?.grade || '').trim().toLowerCase();
    if (!userClassId) return [];

    // Use exact class_id matching instead of .includes()
    const enrolledSubjectIds = new Set(
      (classSubject || [])
        .filter((cl) => String(cl?.class_id || '').trim().toLowerCase() === userClassId)
        .map((cl) => String(cl?.subject_id || '').trim())
        .filter(Boolean)
    );

    const query = searchTerm.trim().toLowerCase();

    return (subjects || []).filter((subject) => {
      const subjectId = String(subject?.id || '').trim();
      const matchesClass = enrolledSubjectIds.has(subjectId);

      const matchesSearch =
        !query ||
        (subject.subject_name || '').toLowerCase().includes(query) ||
        (subject.subject_code || '').toLowerCase().includes(query) ||
        (subject.description || '').toLowerCase().includes(query);

      return matchesClass && matchesSearch;
    });
  }, [classSubject, subjects, user?.grade, searchTerm]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Subjects Roster Directory
          </h1>
          {formData.class_name && (
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              {formData.class_name} {formData.section ? `• ${formData.section}` : ''}
            </p>
          )}
        </div>
      </div>

      {/* FILTER & CONTROL PANEL TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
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
      </div>

      {/* CORE SPREADSHEET TABLE GRID CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/40">
                <th className="py-3.5 pl-4">Subjects Name</th>
                <th className="py-3.5">Subjects code</th>
                <th className="py-3.5">Description</th>
                <th className="py-3.5 pr-4 text-center w-12">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    Loading subjects...
                  </td>
                </tr>
              ) : matchingSubjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-12 text-center text-slate-400 font-medium bg-slate-50/10"
                  >
                    <Image
                      className="w-14 h-14 mx-auto text-slate-300 mb-2"
                      src="/images/user.png"
                      alt="No subjects found"
                      width={56}
                      height={56}
                    />
                    No registered Subjects matching active layout criteria parameters found.
                  </td>
                </tr>
              ) : (
                matchingSubjects.map((subject, index) => {
                  const rowKey = `${subject.id}-${index}`;
                  return (
                    <tr key={rowKey} className="hover:bg-slate-50/40 transition">
                      {/* Subject Name */}
                      <td className="py-3 pl-4 font-bold text-slate-900 flex items-center gap-2.5">
                        <span className="truncate">{subject.subject_name}</span>
                      </td>

                      {/* Subject Code */}
                      <td className="py-3 font-mono font-bold text-slate-500">
                        {subject.subject_code}
                      </td>

                      {/* Description */}
                      <td className="py-3 text-slate-600 font-normal">
                        {subject.description}
                      </td>

                      {/* Action Options Dropdown */}
                      <td className="py-3 text-center pr-4 relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(activeMenuId === rowKey ? null : rowKey)
                          }
                          className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                        >
                          <Image
                            className="w-8 h-8"
                            src="/images/more-vertical.png"
                            alt="More options"
                            width={32}
                            height={32}
                          />
                        </button>

                        {/* Floating Action Menu Drawer */}
                        {activeMenuId === rowKey && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setActiveMenuId(null)}
                            ></div>
                            <div className="absolute right-6 top-8 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-36 text-left z-20 animate-fade-in">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  router.push(`/student/assignments/${subject.id}`);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold text-[13px] cursor-pointer"
                              >
                                <Image
                                  className="w-3 h-3"
                                  src="/images/eye.png"
                                  alt="View assignments"
                                  width={12}
                                  height={12}
                                />{' '}
                                View Assignments
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION GRID FOOTER */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-slate-500 bg-slate-50/50">
          <span className="text-[11px] font-medium">
            Showing <strong className="text-slate-800">{matchingSubjects.length}</strong> of{' '}
            <strong className="text-slate-800">{subjects.length}</strong> registered subjects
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
