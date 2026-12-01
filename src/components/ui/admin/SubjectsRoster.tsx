'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const STORAGE_KEY = '@subject_v1_data';

export interface SubjectRecord {
  id: string;
  subject_name: string;
  subject_code: string;
  teacher?: string;
  description: string;
}

export default function SubjectsRoster() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<SubjectRecord[]>([]);

  // Filtering / Search States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Load existing subjects from localStorage on component mount
  useEffect(() => {
    const storedSubjects = localStorage.getItem(STORAGE_KEY);
    if (storedSubjects) {
      try {
        const parsed: SubjectRecord[] = JSON.parse(storedSubjects);
        setSubjects(parsed);
      } catch (error) {
        console.error('Failed to parse subject records:', error);
      }
    }
  }, []);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedSubjects: SubjectRecord[]) => {
    setSubjects(updatedSubjects);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSubjects));
  };

  // Filter Handler Processing Matrix
  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch =
      `${subject.subject_code}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      subject.subject_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subject.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  const handleDeleteSubject = (id: string) => {
    if (window.confirm('Are you sure you want to delete this Subject?')) {
      const updatedList = subjects.filter((subject) => subject.id !== id);
      saveToStorage(updatedList);
      setActiveMenuId(null);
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
            <span className="text-xs text-slate-500 font-medium">Subjects</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Subjects Roster Directory
          </h1>
        </div>

        <div className="flex flex-row">
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer mr-2"
          >
            <Image
              src="/images/download.png"
              alt="Download icon"
              width={32}
              height={32}
              className="w-8 h-8"
            />
            Export Directory Data
          </button>

          <Link
            href="/admin/subject-form"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Image
              src="/images/user-add.png"
              alt="Add subject icon"
              width={32}
              height={32}
              className="w-8 h-8"
            />
            Create Subject
          </Link>
        </div>
      </div>

      {/* FILTER & CONTROL PANEL TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input Field Layout */}
        <div className="relative w-full md:w-80">
          <Image
            src="/images/search.png"
            alt="Search icon"
            width={16}
            height={16}
            className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search subject name, code, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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
                <th className="py-3.5">Teacher</th>
                <th className="py-3.5">Description</th>
                <th className="py-3.5 pr-4 text-center w-12">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {filteredSubjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-slate-400 font-medium bg-slate-50/10"
                  >
                    <Image
                      src="/images/user.png"
                      alt="Empty subject icon"
                      width={56}
                      height={56}
                      className="w-14 h-14 mx-auto text-slate-300 mb-2"
                    />
                    No registered Subjects matching active layout criteria
                    parameters found.
                  </td>
                </tr>
              ) : (
                filteredSubjects.map((subject) => (
                  <tr
                    key={subject.id}
                    className="hover:bg-slate-50/40 transition"
                  >
                    {/* Subject Name */}
                    <td className="py-3 pl-4 font-bold text-slate-900 flex items-center gap-2.5">
                      <span className="truncate">{subject.subject_name}</span>
                    </td>

                    {/* Subject Code */}
                    <td className="py-3 font-mono font-bold text-slate-500">
                      {subject.subject_code}
                    </td>

                    {/* Teacher */}
                    <td className="py-3 text-slate-600 font-normal">
                      {!subject.teacher
                        ? 'No assigned teacher'
                        : 'Teacher assigned'}
                    </td>

                    {/* Description */}
                    <td className="py-3 text-slate-600 font-normal">
                      {subject.description}
                    </td>

                    {/* Action Options Dropdown */}
                    <td className="py-3 text-center pr-4 relative">
                      <button
                        type="button"
                        aria-label="More options"
                        onClick={() =>
                          setActiveMenuId(
                            activeMenuId === subject.id ? null : subject.id
                          )
                        }
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                      >
                        <Image
                          src="/images/more-vertical.png"
                          alt="More actions"
                          width={32}
                          height={32}
                          className="w-8 h-8"
                        />
                      </button>

                      {/* Floating Action Menu Drawer */}
                      {activeMenuId === subject.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveMenuId(null)}
                          />
                          <div className="absolute right-6 top-8 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-36 text-left z-20 animate-fade-in">
                            <button
                              type="button"
                              onClick={() => {
                                router.push(
                                  `/admin/subject-teacher?editId=${subject.id}`
                                );
                              }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold text-[13px] cursor-pointer"
                            >
                              <Image
                                src="/images/eye.png"
                                alt="Assign teacher"
                                width={12}
                                height={12}
                                className="w-3 h-3"
                              />
                              Assign Teacher
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                router.push(
                                  `/admin/subject-form?editId=${subject.id}`
                                );
                              }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/type-code.png"
                                alt="Modify fields"
                                width={24}
                                height={24}
                                className="w-6 h-6"
                              />
                              Modify Fields
                            </button>

                            <hr className="border-slate-100 my-1" />

                            <button
                              type="button"
                              onClick={() => handleDeleteSubject(subject.id)}
                              className="w-full px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-1.5 font-bold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/trash.png"
                                alt="Delete log"
                                width={24}
                                height={24}
                                className="w-6 h-6"
                              />
                              Delete Log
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
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-slate-500 bg-slate-50/50">
          <span className="text-[11px] font-medium">
            Showing{' '}
            <strong className="text-slate-800">
              {filteredSubjects.length}
            </strong>{' '}
            of <strong className="text-slate-800">{subjects.length}</strong>{' '}
            registered subjects
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                src="/images/back.png"
                alt="Previous"
                width={32}
                height={32}
                className="w-8 h-8"
              />
            </button>

            <button
              type="button"
              aria-label="Next page"
              className="p-1 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-not-allowed"
              disabled
            >
              <Image
                src="/images/forward.png"
                alt="Next"
                width={32}
                height={32}
                className="w-8 h-8"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
