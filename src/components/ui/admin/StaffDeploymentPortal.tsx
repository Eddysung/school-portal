'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

// --- TypeScript Interfaces ---
interface Teacher {
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  dept?: string;
  department?: string; // Supports either property name from localStorage
  currentLoad?: number;
  maxLoad?: number;
}

interface Subject {
  id: string;
  subject_name: string;
  subject_code: string;
  teacher?: string;
  dept?: string;
  department?: string;
  hours?: number;
}

interface ClashModalState {
  isOpen: boolean;
  sectionId: string;
  teacherId: string;
  teacherName: string;
  existingSubjectName: string;
  targetSubjectName: string;
}

interface ToastState {
  message: string;
  type: 'success' | 'info';
}

const TEACHER_STORAGE_KEY = '@teacher_v1_data';
const STORAGE_KEY = '@subject_v1_data';

function StaffDeploymentContent() {
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId') || '';

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unassigned' | 'Assigned'>('All');
  const [logs, setLogs] = useState<string[]>([]);

  // Custom Modal & Toast States
  const [toast, setToast] = useState<ToastState | null>(null);
  const [clashModal, setClashModal] = useState<ClashModalState | null>(null);

  // Load existing data from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedTeachers = localStorage.getItem(TEACHER_STORAGE_KEY);
      const storedSubjects = localStorage.getItem(STORAGE_KEY);

      if (storedTeachers) {
        setTeachers(JSON.parse(storedTeachers));
      }
      if (storedSubjects) {
        setSubjects(JSON.parse(storedSubjects));
      }
    } catch (error) {
      console.error('Failed to parse localStorage data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-dismiss toast after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Extract unique departments dynamically from teachers and subjects
  const departments = useMemo(() => {
    const deptSet = new Set<string>();
    teachers.forEach((t) => {
      const d = t.dept || t.department;
      if (d) deptSet.add(d);
    });
    subjects.forEach((s) => {
      const d = s.dept || s.department;
      if (d) deptSet.add(d);
    });
    return ['All', ...Array.from(deptSet)];
  }, [teachers, subjects]);

  // Filter Teachers by Search & Department
  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        `${teacher.firstName} ${teacher.lastName}`.toLowerCase().includes(query) ||
        teacher.email.toLowerCase().includes(query) ||
        teacher.teacherId.toLowerCase().includes(query);

      const teacherDept = teacher.dept || teacher.department;
      const matchesDept = deptFilter === 'All' || teacherDept === deptFilter;

      return matchesSearch && matchesDept;
    });
  }, [teachers, searchTerm, deptFilter]);

  // Filter Subjects by Status, Department & URL editId
  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Unassigned' && !s.teacher) ||
        (statusFilter === 'Assigned' && Boolean(s.teacher));

      const subjectDept = s.dept || s.department;
      const matchesDept = deptFilter === 'All' || subjectDept === deptFilter;

      const matchesSearch = editId
        ? s.id.toLowerCase().includes(editId.toLowerCase())
        : true;

      return matchesStatus && matchesDept && matchesSearch;
    });
  }, [subjects, statusFilter, deptFilter, editId]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedClasses: Subject[]) => {
    setSubjects(updatedClasses);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedClasses));
  };

  const addLog = (message: string) => {
    setLogs((prev) => [message, ...prev.slice(0, 4)]);
  };

  const totalSections = subjects.length;
  const unassignedSections = subjects.filter((s) => !s.teacher).length;

  // Finalize assignment execution (used for both direct assignment and modal confirmation)
  const executeAssignment = (
    sectionId: string,
    teacherId: string,
    subjectName: string,
    teacherFirstName: string
  ) => {
    const updatedSubject = subjects.map((s) =>
      s.id === sectionId ? { ...s, teacher: teacherId } : s
    );

    saveToStorage(updatedSubject);
    setToast({
      message: `Assigned ${subjectName} to ${teacherFirstName}`,
      type: 'success',
    });
    addLog(`Assigned ${subjectName} to ${teacherFirstName}`);
  };

  // Manual Section Assignment Handler
  const handleAssignSubject = (sectionId: string, teacherId: string) => {
    const subject = subjects.find((s) => s.id === sectionId);
    const teacher = teachers.find((t) => t.teacherId === teacherId);

    if (!subject || !teacher) return;

    // Validation: Schedule Clash Check
    const scheduleClash = subjects.find(
      (s) => s.teacher === teacherId && s.id !== sectionId
    );

    if (scheduleClash) {
      setClashModal({
        isOpen: true,
        sectionId: subject.id,
        teacherId: teacher.teacherId,
        teacherName: `${teacher.firstName} ${teacher.lastName}`,
        existingSubjectName: scheduleClash.subject_name,
        targetSubjectName: subject.subject_name,
      });
      return;
    }

    executeAssignment(
      subject.id,
      teacher.teacherId,
      subject.subject_name,
      teacher.firstName
    );
  };

  // Confirm Clash Modal Handler
  const handleConfirmClash = () => {
    if (!clashModal) return;
    const teacherFirstName = clashModal.teacherName.split(' ')[0];
    executeAssignment(
      clashModal.sectionId,
      clashModal.teacherId,
      clashModal.targetSubjectName,
      teacherFirstName
    );
    setClashModal(null);
  };

  // Remove Section Assignment Handler
  const handleRemoveAssignment = (sectionId: string) => {
    const subject = subjects.find((s) => s.id === sectionId);
    if (!subject || !subject.teacher) return;

    const updatedClasses = subjects.map((s) =>
      s.id === sectionId ? { ...s, teacher: '' } : s
    );

    saveToStorage(updatedClasses);
    setToast({
      message: `Removed assignment from ${subject.subject_name}`,
      type: 'info',
    });
    addLog(`Removed assignment from ${subject.subject_name}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800 relative">
      {/* Custom Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 animate-fade-in">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              toast.type === 'success' ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          <p className="text-sm font-medium">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white text-xs ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Custom Schedule Clash Confirmation Modal */}
      {clashModal && clashModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-amber-100 rounded-lg">
                <Image
                  src="/images/alert.png"
                  alt="Warning"
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Schedule Clash Detected
                </h3>
                <p className="text-xs text-slate-500">
                  Double-booking confirmation required
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              <span className="font-bold text-slate-900">
                {clashModal.teacherName}
              </span>{' '}
              is already assigned to{' '}
              <span className="font-bold text-indigo-600">
                {clashModal.existingSubjectName}
              </span>
              . Do you still want to assign them to{' '}
              <span className="font-bold text-slate-900">
                {clashModal.targetSubjectName}
              </span>
              ?
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setClashModal(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClash}
                className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
              >
                Proceed & Assign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Context Header & KPI Dashboard */}
      <header className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-center">
        <div>
          <nav className="text-xs font-medium text-slate-400 mb-1">
            Administration &gt; Academics &gt; Staff Deployment
          </nav>
          <h1 className="text-2xl font-bold text-slate-900">
            Teacher Class Allocator
          </h1>
        </div>
      </header>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Total Active Subjects
            </p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">
              {totalSections}
            </h3>
          </div>
          <div className="p-3 bg-slate-100 rounded-lg text-slate-600">
            <Image
              src="/images/bookopen.png"
              alt="Subjects icon"
              width={40}
              height={40}
              className="w-10 h-10 object-contain"
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Unassigned Subjects
            </p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">
              {unassignedSections}
            </h3>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <Image
              src="/images/alert.png"
              alt="Unassigned icon"
              width={40}
              height={40}
              className="w-10 h-10 object-contain"
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Available Faculty
            </p>
            <h3 className="text-2xl font-bold text-indigo-600 mt-1">
              {teachers.length}
            </h3>
          </div>
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <Image
              src="/images/users.png"
              alt="Users icon"
              width={40}
              height={40}
              className="w-10 h-10 object-contain"
            />
          </div>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Image
            src="/images/search.png"
            alt="Search icon"
            width={20}
            height={20}
            className="w-5 h-5 absolute left-3 top-2.5 object-contain"
          />
          <input
            type="text"
            placeholder="Search roster by teacher name..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Wired Department & Status Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          {/* Department Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <Image
              src="/images/slider-horizontal.png"
              alt="Filter icon"
              width={16}
              height={16}
              className="w-4 h-4 object-contain"
            />
            <span className="text-xs font-semibold text-slate-500">Dept:</span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Subject Status Segmented Pills */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            {(['All', 'Unassigned', 'Assigned'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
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

      {/* Main Split-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        {/* Left Panel: Teacher Selection Column */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-slate-700 text-sm tracking-wide uppercase">
              Available Teachers
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 bg-slate-200 rounded-full text-slate-600">
              {filteredTeachers.length} shown
            </span>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredTeachers.map((teacher) => {
              const isSelected = selectedTeacherId === teacher.teacherId;
              const teacherDept = teacher.dept || teacher.department;

              return (
                <div
                  key={teacher.teacherId}
                  onClick={() =>
                    setSelectedTeacherId(isSelected ? null : teacher.teacherId)
                  }
                  className={`bg-white p-4 rounded-xl border transition-all cursor-pointer select-none text-left ${
                    isSelected
                      ? 'border-indigo-600 ring-2 ring-indigo-100 shadow-md'
                      : 'border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-bold text-slate-900">
                        {teacher.firstName} {teacher.lastName}
                      </h4>
                      {teacherDept && (
                        <span className="text-xs text-slate-400 font-medium">
                          {teacherDept}
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold block text-slate-700">
                        {teacher.status}
                      </span>
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">
                        Workload Status
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-slate-100 text-xs font-semibold text-indigo-600 flex items-center justify-between">
                      <span>✨ Active Selection Mode</span>
                      <span className="underline">
                        Click a section card target to deploy
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {!isLoading && filteredTeachers.length === 0 && (
              <div className="text-center py-8 bg-white border border-slate-200 rounded-xl text-slate-400 text-sm">
                No teachers match your search or filter configuration.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Course Section Workspace */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-slate-700 text-sm tracking-wide uppercase">
              Syllabus Subjects ({filteredSubjects.length})
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              Select a teacher on the left to assign
            </span>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredSubjects.map((section) => {
              const assignedTeacher = teachers.find(
                (t) => t.teacherId === section.teacher
              );
              const sectionDept = section.dept || section.department;

              return (
                <div
                  key={section.id}
                  className={`bg-white p-4 rounded-xl border shadow-sm transition-all text-left ${
                    !section.teacher && selectedTeacherId
                      ? 'border-dashed border-indigo-300 bg-indigo-50/20'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900">
                          {section.subject_name}
                        </h4>
                        <span className="text-xs bg-slate-100 px-2 py-0.5 font-medium rounded text-slate-500">
                          {section.subject_code}
                        </span>
                      </div>
                      {sectionDept && (
                        <p className="text-xs text-slate-400 font-medium mt-1">
                          {sectionDept} Department
                        </p>
                      )}
                    </div>

                    {/* Dynamic Action Trigger Blocks */}
                    <div>
                      {assignedTeacher ? (
                        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg p-1 px-2.5">
                          <Image
                            src="/images/check-circle.png"
                            alt="Assigned check"
                            width={24}
                            height={24}
                            className="w-6 h-6 object-contain"
                          />
                          <div className="text-left">
                            <span className="text-xs font-bold text-slate-800 block leading-tight">
                              {assignedTeacher.firstName}{' '}
                              {assignedTeacher.lastName}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveAssignment(section.id)}
                            className="text-slate-400 hover:text-rose-500 transition-colors ml-1 p-0.5 rounded hover:bg-white"
                            title="Remove assignment"
                          >
                            <Image
                              src="/images/close.png"
                              alt="Remove assignment"
                              width={24}
                              height={24}
                              className="w-6 h-6 object-contain"
                            />
                          </button>
                        </div>
                      ) : selectedTeacherId ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleAssignSubject(section.id, selectedTeacherId)
                          }
                          className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all"
                        >
                          <Image
                            src="/images/user-add.png"
                            alt="Deploy teacher"
                            width={32}
                            height={32}
                            className="w-6 h-6 object-contain"
                          />
                          Deploy Selected
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg">
                          Unassigned
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {!isLoading && filteredSubjects.length === 0 && (
              <div className="text-center py-8 bg-white border border-slate-200 rounded-xl text-slate-400 text-sm">
                No subjects match the active status or department filters.
              </div>
            )}
          </div>
        </div>

        {/* Real-time System Audit Tracker Logs */}
        {logs.length > 0 && (
          <footer className="lg:col-span-10 mt-8 bg-slate-900 text-slate-300 p-4 rounded-xl shadow-inner text-left max-w-4xl mx-auto w-full">
            <h5 className="text-xs font-bold tracking-widest text-slate-500 uppercase mb-2">
              Live Administrative Activity Logs
            </h5>
            <div className="space-y-1.5 font-mono text-xs">
              {logs.map((log, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">&gt;&gt;</span>
                  <p>{log}</p>
                </div>
              ))}
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}

export default function StaffDeploymentPortal() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-500">Loading portal...</div>}>
      <StaffDeploymentContent />
    </Suspense>
  );
}
