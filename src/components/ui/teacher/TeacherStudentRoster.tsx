'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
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

export interface SchoolClass {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

interface PortalTeacher {
  id?: string;
  teacherId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

const STORAGE_KEY = '@student_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';
const PORTAL_USER_KEY = 'portal_user';

export default function TeacherStudentRoster() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [students, setStudents] = useState<StudentUser[]>([]);

  // Filtering / Search States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [notice, setNotice] = useState<string>('');

  const [formData, setFormData] = useState<SchoolClass>({
    id: '',
    class_name: '',
    section: '',
    academic_year: '',
    class_teacher: '',
  });

  // Load portal user, classes, and students safely on client mount (avoids SSR localStorage error)
  useEffect(() => {
    try {
      const savedUserRaw = localStorage.getItem(PORTAL_USER_KEY);
      const parsedUser: PortalTeacher | null = savedUserRaw
        ? JSON.parse(savedUserRaw)
        : null;

      const storedClassesRaw = localStorage.getItem(CLASS_STORAGE_KEY);
      const parsedClasses: SchoolClass[] = storedClassesRaw
        ? JSON.parse(storedClassesRaw)
        : [];
      const validClasses = Array.isArray(parsedClasses) ? parsedClasses : [];
      setClasses(validClasses);

      if (parsedUser && validClasses.length > 0) {
        const targetClass = validClasses.find(
          (c) => c.class_teacher === parsedUser.teacherId
        );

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
          setNotice('Assigned class not found for your teacher account.');
        }
      }

      const storedStudentsRaw = localStorage.getItem(STORAGE_KEY);
      const parsedStudents: StudentUser[] = storedStudentsRaw
        ? JSON.parse(storedStudentsRaw)
        : [];
      setStudents(Array.isArray(parsedStudents) ? parsedStudents : []);
    } catch (error) {
      console.error('Failed to load teacher student roster:', error);
      setNotice('Failed to load student directory data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Filter Handler Processing Matrix
  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return students.filter((student) => {
      const fullName = `${student.firstName || ''} ${student.lastName || ''}`.toLowerCase();
      const email = (student.email || '').toLowerCase();
      const idMatch = (student.id || '').toLowerCase();
      const studentIdMatch = (student.studentId || '').toLowerCase();

      const matchesSearch =
        !query ||
        fullName.includes(query) ||
        email.includes(query) ||
        idMatch.includes(query) ||
        studentIdMatch.includes(query);

      const matchesGrade =
        selectedGrade === 'All' || student.grade === selectedGrade;

      const matchesStatus =
        selectedStatus === 'All' ||
        (student.status || '').toLowerCase() === selectedStatus.toLowerCase();

      return matchesSearch && matchesGrade && matchesStatus;
    });
  }, [students, searchTerm, selectedGrade, selectedStatus]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Teacher Student Directory
          </h1>
        </div>
      </div>

      {/* Non-blocking alert banner if class lookup had an issue */}
      {notice && (
        <div className="mb-4 bg-amber-50 border-l-4 border-amber-400 px-4 py-3 rounded-lg text-xs font-medium text-amber-800 flex items-center justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-amber-600 hover:text-amber-900 ml-4 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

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
            placeholder="Search name, email, or Student ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition font-medium"
          />
        </div>

        {/* Dynamic Select Matrix Filters */}
        <div className="flex items-center justify-end gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Image
                src="/images/filter.png"
                alt="Grade filter"
                width={24}
                height={24}
                className="w-6 h-6 object-contain"
              />
              Grade:
            </span>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-semibold outline-none focus:bg-white cursor-pointer"
            >
              <option value="All">All Grades</option>
              {formData.id && (
                <option value={formData.id}>
                  {formData.class_name}
                  {formData.section}
                </option>
              )}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Image
                src="/images/slider-horizontal.png"
                alt="Status filter"
                width={24}
                height={24}
                className="w-6 h-6 object-contain"
              />
              Status:
            </span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-semibold outline-none focus:bg-white cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* CORE SPREADSHEET TABLE GRID CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/40">
                <th className="py-3.5 pl-4">Student Profile Identity</th>
                <th className="py-3.5">System ID</th>
                <th className="py-3.5 text-center w-16">Grade</th>
                <th className="py-3.5">Gender</th>
                <th className="py-3.5">Enrollment Date</th>
                <th className="py-3.5">Status</th>
                <th className="py-3.5 pr-4 text-center w-12">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-400 font-medium"
                  >
                    Loading student records...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-400 font-medium bg-slate-50/10"
                  >
                    <Image
                      src="/images/user.png"
                      alt="No students"
                      width={56}
                      height={56}
                      className="w-14 h-14 mx-auto text-slate-300 mb-2 object-contain"
                    />
                    No registered student matching active layout criteria parameters found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const targetClass = classes.find((u) => u.id === student.grade);
                  const normalizedStatus = (student.status || '').toLowerCase();

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50/40 transition"
                    >
                      {/* Identity Card Layout */}
                      <td className="py-3 pl-4 font-bold text-slate-900 flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[11px] shrink-0">
                          {student.firstName?.charAt(0)}
                          {student.lastName?.charAt(0)}
                        </div>
                        <span className="truncate">
                          {student.firstName} {student.lastName}
                        </span>
                      </td>

                      {/* System ID */}
                      <td className="py-3 font-mono font-bold text-slate-500">
                        {student.id}
                      </td>

                      {/* Grade Scale */}
                      <td className="py-3 text-center font-bold text-slate-800">
                        {targetClass?.class_name}
                        {targetClass?.section}
                      </td>

                      {/* Gender */}
                      <td className="py-3 text-slate-600 font-medium capitalize">
                        {student.gender}
                      </td>

                      {/* Enrollment Date */}
                      <td className="py-3 text-slate-400 font-normal">
                        {student.joinedDate}
                      </td>

                      {/* Multi-state Status Badge */}
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 capitalize ${
                            normalizedStatus === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : normalizedStatus === 'suspended'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              normalizedStatus === 'active'
                                ? 'bg-emerald-500'
                                : normalizedStatus === 'suspended'
                                ? 'bg-amber-500'
                                : 'bg-slate-400'
                            }`}
                          />
                          {student.status}
                        </span>
                      </td>

                      {/* Action Options Dropdown */}
                      <td className="py-3 text-center pr-4 relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(
                              activeMenuId === student.id ? null : student.id
                            )
                          }
                          className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                        >
                          <Image
                            src="/images/more-vertical.png"
                            alt="More actions"
                            width={32}
                            height={32}
                            className="w-8 h-8 object-contain"
                          />
                        </button>

                        {/* Floating Action Menu Drawer */}
                        {activeMenuId === student.id && (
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
                                    `/teacher/student-detail/${student.id}`
                                  );
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 font-semibold text-[11px] cursor-pointer"
                              >
                                <Image
                                  src="/images/eye.png"
                                  alt="View profile"
                                  width={24}
                                  height={24}
                                  className="w-6 h-6 object-contain"
                                />
                                View Profile
                              </button>

                              {formData.id === student.grade && (
                                <>
                                  <hr className="border-slate-100 my-1" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      router.push(
                                        `/teacher/write-report/${student.id}`
                                      );
                                    }}
                                    className="w-full px-3 py-1.5 hover:bg-green-50 text-green-600 flex items-center gap-1.5 font-bold text-[11px] cursor-pointer"
                                  >
                                    <Image
                                      src="/images/type-code.png"
                                      alt="Write report"
                                      width={24}
                                      height={24}
                                      className="w-6 h-6 object-contain"
                                    />
                                    Write Report
                                  </button>
                                </>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  router.push(`/teacher/report/${student.id}`);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-blue-50 text-blue-600 flex items-center gap-1.5 font-bold text-[11px] cursor-pointer"
                              >
                                <Image
                                  src="/images/type-code.png"
                                  alt="View report"
                                  width={24}
                                  height={24}
                                  className="w-6 h-6 object-contain"
                                />
                                View Report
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
            Showing{' '}
            <strong className="text-slate-800">{filteredStudents.length}</strong>{' '}
            of <strong className="text-slate-800">{students.length}</strong>{' '}
            registered students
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
