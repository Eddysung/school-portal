'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
interface Teacher {
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  status?: string;
}

interface Subject {
  id: string;
  subject_name: string;
  subject_code: string;
  description?: string;
  teacher?: string;
}

interface ClassItem {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

interface ClassSubjectAssignment {
  id: string;
  subject_id: string;
  class_id: string;
}

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface DeleteModalState {
  isOpen: boolean;
  subjectId: string;
  subjectName: string;
}

const TEACHER_STORAGE_KEY = '@teacher_v1_data';
const STORAGE_KEY = '@subject_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';
const CLASS_SUBJECT_STORAGE_KEY = '@class_subject_v1_data';

function ClassSubjectPortalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [classSubject, setClassSubject] = useState<ClassSubjectAssignment[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Custom UI feedback states
  const [toast, setToast] = useState<ToastState | null>(null);
  const [deleteModal, setDeleteModal] = useState<DeleteModalState | null>(null);

  // Selected Class States
  const [formData, setFormData] = useState<ClassItem>({
    id: '',
    class_name: '',
    section: '',
    academic_year: '',
    class_teacher: '',
  });

  // Load existing data from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedTeachers = localStorage.getItem(TEACHER_STORAGE_KEY);
      const storedSubjects = localStorage.getItem(STORAGE_KEY);
      const storedClasses = localStorage.getItem(CLASS_STORAGE_KEY);
      const storedSubjectClasses = localStorage.getItem(CLASS_SUBJECT_STORAGE_KEY);

      if (storedTeachers) {
        setTeachers(JSON.parse(storedTeachers));
      }

      if (storedClasses) {
        const parsedClasses: ClassItem[] = JSON.parse(storedClasses);
        setClasses(parsedClasses);

        if (editId) {
          const targetClass = parsedClasses.find((u) => u.id === editId);

          if (targetClass) {
            setFormData({
              id: targetClass.id,
              class_name: targetClass.class_name,
              section: targetClass.section,
              academic_year: targetClass.academic_year,
              class_teacher: targetClass.class_teacher,
            });
          } else {
            setToast({ message: 'Class not found! Redirecting...', type: 'error' });
            setTimeout(() => router.push('/admin/classes'), 1200);
          }
        }
      }

      if (storedSubjects) {
        setSubjects(JSON.parse(storedSubjects));
      }

      if (storedSubjectClasses) {
        setClassSubject(JSON.parse(storedSubjectClasses));
      }
    } catch (error) {
      console.error('Failed to parse localStorage data:', error);
      setToast({ message: 'Error loading stored class data.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [editId, router]);

  // Auto-dismiss toast after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Helper to persist updated class-subject assignments
  const saveToStorage = (updatedClassSubjects: ClassSubjectAssignment[]) => {
    setClassSubject(updatedClassSubjects);
    localStorage.setItem(
      CLASS_SUBJECT_STORAGE_KEY,
      JSON.stringify(updatedClassSubjects)
    );
  };

  // Filtered Assigned Subjects for this Class (with optional search support)
  const filteredSubjects = useMemo(() => {
    if (!formData.id) return [];

    return classSubject.filter((assignment) => {
      const matchesClass =
        assignment.class_id.toLowerCase() === formData.id.toLowerCase();
      if (!matchesClass) return false;

      if (!searchTerm.trim()) return true;

      const matchedSubject = subjects.find(
        (item) => item.id === assignment.subject_id
      );
      if (!matchedSubject) return false;

      const query = searchTerm.toLowerCase();
      return (
        matchedSubject.subject_name.toLowerCase().includes(query) ||
        matchedSubject.subject_code.toLowerCase().includes(query) ||
        (matchedSubject.description || '').toLowerCase().includes(query)
      );
    });
  }, [classSubject, formData.id, subjects, searchTerm]);

  // Trigger custom removal modal
  const requestRemoveSubject = (subjectId: string, subjectName: string) => {
    setDeleteModal({
      isOpen: true,
      subjectId,
      subjectName,
    });
  };

  // Confirm subject removal from class
  const confirmDelete = () => {
    if (!deleteModal) return;

    const filteredClassSubject = classSubject.filter(
      (u) =>
        u.class_id !== formData.id || u.subject_id !== deleteModal.subjectId
    );

    saveToStorage(filteredClassSubject);
    setToast({
      message: `Removed "${deleteModal.subjectName}" from class.`,
      type: 'info',
    });
    setDeleteModal(null);
  };

  const targetTeacher = teachers.find(
    (u) => u.teacherId === formData?.class_teacher
  );
  const teacherName =
    targetTeacher?.firstName && targetTeacher?.lastName
      ? `${targetTeacher.firstName} ${targetTeacher.lastName}`
      : 'No Teacher Assigned';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans pb-12 relative">
      {/* Custom Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              toast.type === 'success'
                ? 'bg-emerald-400'
                : toast.type === 'error'
                ? 'bg-rose-400'
                : 'bg-amber-400'
            }`}
          />
          <p className="text-sm font-medium">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white text-xs ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Custom Remove Subject Confirmation Modal */}
      {deleteModal && deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-rose-100 rounded-lg">
                <Image
                  src="/images/alert.png"
                  alt="Warning icon"
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Remove Assigned Subject
                </h3>
                <p className="text-xs text-slate-500">
                  Confirm subject unassignment
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Are you sure you want to remove{' '}
              <span className="font-bold text-slate-900">
                {deleteModal.subjectName}
              </span>{' '}
              from{' '}
              <span className="font-bold text-indigo-600">
                {formData.class_name}
                {formData.section}
              </span>
              ?
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Remove Subject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Global Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
            <Image
              src="/images/bookopen.png"
              alt="Portal logo"
              width={40}
              height={40}
              className="w-8 h-8 object-contain"
            />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">MySchool Portal</h1>
            <p className="text-xs text-slate-500">Class Subject Registration</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="hidden sm:flex items-center gap-2 text-slate-600">
            <Image
              src="/images/excel.png"
              alt="Term icon"
              width={32}
              height={32}
              className="w-6 h-6 object-contain"
            />
            <span className="font-medium">
              {formData.academic_year || '2026/27'} First Term
            </span>
          </div>

          {editId && (
            <button
              type="button"
              onClick={() =>
                router.push(`/admin/subject-selection?editId=${editId}`)
              }
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-xs transition cursor-pointer"
            >
              + Assign More Subjects
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Class Context Banner */}
        <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-sm mb-6">
          <p className="text-indigo-200 text-sm font-medium tracking-wide uppercase">
            Subjects assigned to class
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-indigo-100 border-t border-indigo-800/60 pt-3">
            <p>
              <strong>Advisor:</strong> {teacherName}
            </p>
            <p>
              <strong>Grade Level:</strong> {formData.class_name || 'N/A'}
              {formData.section}
            </p>
            {formData.academic_year && (
              <p>
                <strong>Session:</strong> {formData.academic_year}
              </p>
            )}
          </div>
        </div>

        {/* 2. Visual Progress Dashboard & Search Filter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Current Selection Dashboard Cart */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">
                  Assigned Curriculum Count
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Active courses linked to this class
                </p>
              </div>
              <span className="text-sm font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg">
                {filteredSubjects.length} Selected
              </span>
            </div>
          </div>

          {/* Search Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center">
            <div className="relative w-full">
              <Image
                src="/images/filter.png"
                alt="Filter icon"
                width={20}
                height={20}
                className="w-4 h-4 absolute left-3 top-3 object-contain opacity-60"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter assigned subjects by name or code..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 3. Subject Grid Display Loop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map((assignment) => {
            const hasMatch = subjects.find(
              (item) => item.id === assignment.subject_id
            );

            // Safely skip rendering if referenced subject was deleted from master list
            if (!hasMatch) return null;

            const targetTeacher = teachers.find(
              (u) => u.teacherId === hasMatch.teacher
            );

            return (
              <div
                key={assignment.id}
                className="bg-white border border-emerald-500 ring-2 ring-emerald-500/10 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between transition-all duration-300"
              >
                <div className="p-5">
                  {/* Card Badge Headers */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        hasMatch.description === 'Core'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-purple-50 text-purple-700'
                      }`}
                    >
                      {hasMatch.description || 'Subject'} •{' '}
                      {hasMatch.subject_code}
                    </span>
                  </div>

                  {/* Title & Core Meta */}
                  <h4 className="font-bold text-slate-900 text-base mb-2 line-clamp-1">
                    {hasMatch.subject_name}
                  </h4>

                  <div className="space-y-1.5 my-3 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <span className="font-medium text-slate-400">
                        Teacher:
                      </span>{' '}
                      {targetTeacher?.firstName
                        ? `${targetTeacher.firstName} ${targetTeacher.lastName || ''}`
                        : 'No Teacher Assigned'}
                    </p>
                  </div>
                </div>

                {/* Card Action Footers */}
                <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-center gap-2 mt-auto w-full">
                  <button
                    type="button"
                    onClick={() =>
                      requestRemoveSubject(hasMatch.id, hasMatch.subject_name)
                    }
                    title="Click to remove subject from class"
                    className="group flex items-center justify-center w-full gap-1.5 bg-emerald-600 hover:bg-rose-600 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
                  >
                    <Image
                      src="/images/check-circle.png"
                      alt="Selected check"
                      width={20}
                      height={20}
                      className="w-5 h-5 object-contain"
                    />
                    <span className="group-hover:hidden">Selected</span>
                    <span className="hidden group-hover:inline">
                      Remove Subject
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State Element */}
        {!isLoading && filteredSubjects.length === 0 && (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-xl">
            <p className="text-slate-400 font-medium text-sm">
              {searchTerm
                ? 'No assigned subjects match your search query.'
                : 'No subject assigned to class yet.'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ClassSubjectPortal() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-slate-500 text-sm">
          Loading class curriculum...
        </div>
      }
    >
      <ClassSubjectPortalContent />
    </Suspense>
  );
}
