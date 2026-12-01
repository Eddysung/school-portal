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

interface SchoolClass {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

interface ClassSubject {
  id: string;
  subject_id: string;
  class_id: string;
}

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ConfirmModalState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant: 'danger' | 'primary';
  onConfirm: () => void;
}

const TEACHER_STORAGE_KEY = '@teacher_v1_data';
const STORAGE_KEY = '@subject_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';
const CLASS_SUBJECT_STORAGE_KEY = '@class_subject_v1_data';

function SubjectSelectionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId') || '';

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [classSubject, setClassSubject] = useState<ClassSubject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [statusFilter, setStatusFilter] = useState<'All' | 'Unassigned' | 'Assigned'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Custom Toast & Modal States
  const [toast, setToast] = useState<ToastState | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);

  // Selected Class Form State
  const [formData, setFormData] = useState<SchoolClass>({
    id: '',
    class_name: '',
    section: '',
    academic_year: '',
    class_teacher: '',
  });

  // Auto-dismiss toast after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Load existing records from localStorage on mount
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
        const parsedClasses: SchoolClass[] = JSON.parse(storedClasses);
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
      setToast({ message: 'Failed to load stored portal data.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [editId, router]);

  // Extract unique subject categories (e.g., Core, Elective)
  const categories = useMemo(() => {
    const set = new Set<string>();
    subjects.forEach((s) => {
      if (s.description) set.add(s.description);
    });
    return ['All', ...Array.from(set)];
  }, [subjects]);

  // Filtered Subjects (fixed missing searchTerm dependency & safe description check)
  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Unassigned' && !s.teacher) ||
        (statusFilter === 'Assigned' && Boolean(s.teacher));

      const matchesCategory =
        categoryFilter === 'All' || s.description === categoryFilter;

      const query = searchTerm.toLowerCase();
      const matchesSearch =
        !query ||
        (s.subject_code || '').toLowerCase().includes(query) ||
        (s.subject_name || '').toLowerCase().includes(query) ||
        (s.description || '').toLowerCase().includes(query);

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [subjects, statusFilter, categoryFilter, searchTerm]);

  // Helper to persist class-subject mappings
  const saveToStorage = (updatedClassSubjects: ClassSubject[]) => {
    setClassSubject(updatedClassSubjects);
    localStorage.setItem(
      CLASS_SUBJECT_STORAGE_KEY,
      JSON.stringify(updatedClassSubjects)
    );
  };

  // Current subjects assigned to the active class
  const selectedSubject = useMemo(() => {
    return classSubject.filter((s) => s.class_id === formData.id);
  }, [classSubject, formData.id]);

  // Add Subject to Class Handler
  const handleAddSubject = (e: React.MouseEvent<HTMLButtonElement>, subjectId: string) => {
    e.preventDefault();
    if (!subjectId || isLocked) return;

    if (!formData.id) {
      setToast({
        message: 'No target class selected. Please open via a valid class editId.',
        type: 'error',
      });
      return;
    }

    const hasMatch = classSubject.some(
      (item) => item.class_id === formData.id && item.subject_id === subjectId
    );

    if (hasMatch) {
      setToast({ message: 'Subject already assigned to this class!', type: 'info' });
      return;
    }

    const newSubject: ClassSubject = {
      id: Date.now().toString(),
      subject_id: subjectId,
      class_id: formData.id,
    };

    saveToStorage([...classSubject, newSubject]);
    setToast({ message: 'Class subject assigned successfully!', type: 'success' });
    setFormSuccess(true);

    setTimeout(() => {
      setFormSuccess(false);
    }, 3000);
  };

  // Remove Subject Confirmation Trigger
  const requestRemoveSubject = (subject: Subject) => {
    if (isLocked) return;

    setConfirmModal({
      isOpen: true,
      title: 'Remove Class Subject',
      message: `Are you sure you want to remove "${subject.subject_name}" (${subject.subject_code}) from ${formData.class_name}${formData.section}?`,
      confirmLabel: 'Remove Subject',
      variant: 'danger',
      onConfirm: () => {
        const filteredClassSubject = classSubject.filter(
          (u) => !(u.class_id === formData.id && u.subject_id === subject.id)
        );
        saveToStorage(filteredClassSubject);
        setToast({ message: 'Subject removed successfully!', type: 'info' });
        setConfirmModal(null);
      },
    });
  };

  // Lock & Submit Confirmation Handler
  const handleLockAndSubmit = () => {
    if (selectedSubject.length < 3) return;

    setConfirmModal({
      isOpen: true,
      title: 'Lock & Submit Selections',
      message: `You are about to lock ${selectedSubject.length} subjects for ${formData.class_name}${formData.section}. Modifications cannot be performed online once locked.`,
      confirmLabel: 'Confirm & Lock',
      variant: 'primary',
      onConfirm: () => {
        setIsLocked(true);
        setConfirmModal(null);
        setToast({
          message: 'Class subject selections locked and submitted!',
          type: 'success',
        });
      },
    });
  };

  const targetTeacher = teachers.find((u) => u.teacherId === formData.class_teacher);
  const teacherName =
    targetTeacher?.firstName && targetTeacher?.lastName
      ? `${targetTeacher.firstName} ${targetTeacher.lastName}`
      : 'No Teacher Assigned';

  const progressPercentage = Math.min((selectedSubject.length / 5) * 100, 100);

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

      {/* Custom Confirmation Modal */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`p-2.5 rounded-lg ${
                  confirmModal.variant === 'danger' ? 'bg-rose-100' : 'bg-indigo-100'
                }`}
              >
                <Image
                  src="/images/alert.png"
                  alt="Confirmation icon"
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {confirmModal.title}
                </h3>
                <p className="text-xs text-slate-500">Please verify your action</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {confirmModal.message}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className={`px-4 py-2 text-sm font-semibold text-white rounded-lg shadow-sm transition-colors cursor-pointer ${
                  confirmModal.variant === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {confirmModal.confirmLabel}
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

        <div className="flex items-center gap-6 text-sm">
          <div className="hidden sm:flex items-center gap-2 text-slate-600">
            <Image
              src="/images/excel.png"
              alt="Term badge"
              width={32}
              height={32}
              className="w-7 h-7 object-contain"
            />
            <span className="font-medium">
              {formData.academic_year || '2026/27'} First Term
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Class Context Banner */}
        <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-indigo-200 text-sm font-medium tracking-wide uppercase">
              Assign Subjects to Class
            </p>
            {isLocked && (
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-full">
                Locked & Submitted
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-indigo-100 border-t border-indigo-800/60 pt-3">
            <p>
              <strong>Advisor:</strong> {teacherName}
            </p>
            <p>
              <strong>Grade Level:</strong>{' '}
              {formData.class_name || formData.section
                ? `${formData.class_name}${formData.section}`
                : 'Not Specified'}
            </p>
          </div>
        </div>

        {/* 2. Visual Progress Dashboard Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Minimum Requirement Tracker */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">
                Registration Requirement
              </h3>
              <span className="text-xs font-bold text-indigo-600">
                Min. 3 Subjects Required
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {selectedSubject.length >= 3
                ? 'Minimum subject threshold met. Ready to lock and submit.'
                : `Select at least ${3 - selectedSubject.length} more subject(s) to enable locking.`}
            </p>
          </div>

          {/* Current Selection Dashboard Cart */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">
                Current Selection Cart
              </h3>
              <span className="text-xs font-bold text-slate-500">
                {selectedSubject.length} / 5 Target Slots Filled
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-1">
              <div
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* 3. Filter & Search Navigation Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm mb-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Search Input */}
          <div className="w-full lg:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by code, name, or type..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category & Teacher Status Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
            {formSuccess && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-xl">
                <Image
                  src="/images/check-circle.png"
                  alt="Added"
                  width={16}
                  height={16}
                  className="w-4 h-4 object-contain"
                />
                Added Successfully
              </span>
            )}

            {/* Category Dropdown */}
            {categories.length > 1 && (
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                <Image
                  src="/images/filter.png"
                  alt="Filter"
                  width={14}
                  height={14}
                  className="w-3.5 h-3.5 object-contain"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Status Filter Pills */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
              {(['All', 'Assigned', 'Unassigned'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === status
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Subject Grid Display Loop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map((subject) => {
            const hasMatch = classSubject.some(
              (item) =>
                item.class_id === formData.id && item.subject_id === subject.id
            );
            const targetTeacher = teachers.find(
              (u) => u.teacherId === subject.teacher
            );

            return (
              <div
                key={subject.id}
                className={`bg-white border rounded-xl overflow-hidden shadow-sm flex flex-col justify-between transition-all duration-300 ${
                  hasMatch
                    ? 'border-emerald-500 ring-2 ring-emerald-500/10 shadow-emerald-50/50'
                    : !subject.id
                    ? 'border-slate-200 opacity-65 bg-slate-50/50'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div className="p-5">
                  {/* Card Badge Headers */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        subject.description === 'Core'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-purple-50 text-purple-700'
                      }`}
                    >
                      {subject.description || 'General'} • {subject.subject_code}
                    </span>
                  </div>

                  {/* Title & Core Meta */}
                  <h4 className="font-bold text-slate-900 text-base mb-2 line-clamp-1">
                    {subject.subject_name}
                  </h4>

                  <div className="space-y-1.5 my-3 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <span className="font-medium text-slate-400">Teacher:</span>{' '}
                      {targetTeacher?.firstName
                        ? `${targetTeacher.firstName} ${targetTeacher.lastName || ''}`
                        : 'No Teacher Assigned'}
                    </p>
                  </div>
                </div>

                {/* Card Action Footers */}
                <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-center gap-2 mt-auto w-full">
                  {hasMatch ? (
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => requestRemoveSubject(subject)}
                      className={`flex items-center justify-center w-full gap-1.5 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition ${
                        isLocked
                          ? 'bg-emerald-600/70 cursor-not-allowed'
                          : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer'
                      }`}
                    >
                      <Image
                        src="/images/check-circle.png"
                        alt="Selected"
                        width={20}
                        height={20}
                        className="w-5 h-5 object-contain"
                      />
                      <span>{isLocked ? 'Locked' : 'Selected (Click to Remove)'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={(e) => handleAddSubject(e, subject.id)}
                      className={`w-full border text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition ${
                        isLocked
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-white hover:bg-indigo-50 border-indigo-200 text-indigo-600 cursor-pointer'
                      }`}
                    >
                      Add Subject
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State Element */}
        {!isLoading && filteredSubjects.length === 0 && (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-xl">
            <p className="text-slate-400 font-medium text-sm">
              No courses found matching this category or search filter.
            </p>
          </div>
        )}

        {/* Submit Bottom Section Banner */}
        <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500 max-w-md text-center sm:text-left">
            Review your final selections before hitting submit. Modifications cannot be
            performed online once choices are securely locked.
          </p>
          <button
            type="button"
            disabled={selectedSubject.length < 3 || isLocked}
            onClick={handleLockAndSubmit}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition duration-200 ${
              selectedSubject.length >= 3 && !isLocked
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <Image
              src="/images/lock.png"
              alt="Lock icon"
              width={24}
              height={24}
              className="w-5 h-5 object-contain"
            />
            <span>{isLocked ? 'Choices Locked' : 'Lock & Submit Choices'}</span>
            <Image
              src="/images/forward.png"
              alt="Forward icon"
              width={24}
              height={24}
              className="w-5 h-5 object-contain"
            />
          </button>
        </div>
      </main>
    </div>
  );
}

export default function SubjectSelectionPortal() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-500">Loading portal...</div>}>
      <SubjectSelectionContent />
    </Suspense>
  );
}
