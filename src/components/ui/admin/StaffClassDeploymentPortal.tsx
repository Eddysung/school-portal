'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

const TEACHER_STORAGE_KEY = '@teacher_v1_data';
const STORAGE_KEY = '@class_v1_data';

export interface ClassSection {
  id: string;
  class_name: string;
  section?: string;
  academic_year?: string;
  class_teacher?: string;
}

export interface TeacherItem {
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
}

function StaffClassDeploymentPortalContent() {
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [logs, setLogs] = useState<string[]>([]);
  const [classes, setClasses] = useState<ClassSection[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);

  // Load existing teachers and classes from localStorage on component mount
  useEffect(() => {
    const storedTeachers = localStorage.getItem(TEACHER_STORAGE_KEY);
    const storedClasses = localStorage.getItem(STORAGE_KEY);

    if (storedTeachers) {
      try {
        setTeachers(JSON.parse(storedTeachers));
      } catch (error) {
        console.error('Failed to parse teacher records:', error);
      }
    }

    if (storedClasses) {
      try {
        setClasses(JSON.parse(storedClasses));
      } catch (error) {
        console.error('Failed to parse class records:', error);
      }
    }
  }, []);

  // Filter Handler for Teachers
  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
      const query = searchTerm.toLowerCase();
      return (
        fullName.includes(query) ||
        teacher.email.toLowerCase().includes(query) ||
        teacher.teacherId.toLowerCase().includes(query)
      );
    });
  }, [teachers, searchTerm]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedClasses: ClassSection[]) => {
    setClasses(updatedClasses);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedClasses));
  };

  // Metrics calculations
  const totalSections = classes.length;
  const unassignedSections = classes.filter((s) => !s.class_teacher).length;

  // Calculate how many classes a specific teacher is assigned to
  const getTeacherWorkload = (teacherId: string) => {
    return classes.filter((c) => c.class_teacher === teacherId).length;
  };

  // Filtered Sections
  const filteredSections = useMemo(() => {
    return classes.filter((s) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Unassigned' && !s.class_teacher) ||
        (statusFilter === 'Assigned' && Boolean(s.class_teacher));

      const matchesEditId =
        !editId || s.id.toLowerCase().includes(editId.toLowerCase());

      return matchesStatus && matchesEditId;
    });
  }, [classes, statusFilter, editId]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setLogs((prev) => [`[${timestamp}] ${message}`, ...prev.slice(0, 4)]);
  };

  // Manual Section Assignment Handler
  const handleAssignSection = (sectionId: string, teacherId: string) => {
    const section = classes.find((s) => s.id === sectionId);
    const teacher = teachers.find((t) => t.teacherId === teacherId);

    if (!section || !teacher) return;

    // Schedule Clash Check
    const scheduleClash = classes.find(
      (s) => s.class_teacher === teacherId && s.id !== sectionId
    );

    if (scheduleClash) {
      const adminChoice = window.confirm(
        `${teacher.firstName} is already assigned to ${scheduleClash.class_name}. Do you want to proceed?`
      );
      if (!adminChoice) return;
    }

    const updatedClasses = classes.map((s) =>
      s.id === sectionId ? { ...s, class_teacher: teacherId } : s
    );

    saveToStorage(updatedClasses);
    addLog(`Assigned ${section.class_name} to ${teacher.firstName} ${teacher.lastName}`);
  };

  // Remove Section Assignment Handler
  const handleRemoveAssignment = (sectionId: string) => {
    const targetClass = classes.find((s) => s.id === sectionId);
    if (!targetClass || !targetClass.class_teacher) return;

    const updatedClasses = classes.map((s) =>
      s.id === sectionId ? { ...s, class_teacher: '' } : s
    );

    saveToStorage(updatedClasses);
    addLog(`Removed assignment from ${targetClass.class_name}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800">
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
              Total Active Classes
            </p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">
              {totalSections}
            </h3>
          </div>
          <div className="p-3 bg-slate-100 rounded-lg text-slate-600">
            <Image
              src="/images/bookopen.png"
              alt="Classes icon"
              width={40}
              height={40}
              className="w-10 h-10"
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Unassigned Classes
            </p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">
              {unassignedSections}
            </h3>
          </div>
          <div
            className={`p-3 rounded-lg ${
              unassignedSections > 0
                ? 'bg-amber-50 text-amber-600'
                : 'bg-green-50 text-green-600'
            }`}
          >
            <Image
              src="/images/alert.png"
              alt="Alert icon"
              width={40}
              height={40}
              className="w-10 h-10"
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Available Staff
            </p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">
              {teachers.length}
            </h3>
          </div>
          <div className="p-3 bg-slate-100 rounded-lg text-slate-600">
            <Image
              src="/images/users.png"
              alt="Users icon"
              width={40}
              height={40}
              className="w-10 h-10"
            />
          </div>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Image
            src="/images/search.png"
            alt="Search icon"
            width={16}
            height={16}
            className="w-4 h-4 absolute left-3 top-3 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search roster by teacher name..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Class Status Filter Tabs */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          {['All', 'Unassigned', 'Assigned'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        {/* Left Panel: Teacher Selection Column (40% proportional width) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-slate-700 text-sm tracking-wide uppercase">
              Available Teachers Roster
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 bg-slate-200 rounded-full text-slate-600">
              {filteredTeachers.length} shown
            </span>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredTeachers.map((teacher) => {
              const isSelected = selectedTeacherId === teacher.teacherId;
              const workload = getTeacherWorkload(teacher.teacherId);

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
                      <p className="text-xs text-slate-500">{teacher.email}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {teacher.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        Workload: <strong>{workload}</strong> {workload === 1 ? 'class' : 'classes'}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-3 pt-2 border-t border-indigo-100 text-xs text-indigo-700 font-medium flex items-center justify-between">
                      <span>✨ Active Selection Mode</span>
                      <span>Click a class on the right to deploy</span>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredTeachers.length === 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
                No teachers match your search or filter configuration.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Course Section Workspace (60% proportional width) */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-slate-700 text-sm tracking-wide uppercase">
              All Classes / Grades
            </h2>
            {!selectedTeacherId && (
              <span className="text-xs text-slate-500">
                Select a teacher on the left to assign
              </span>
            )}
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredSections.map((section) => {
              const assignedTeacher = teachers.find(
                (t) => t.teacherId === section.class_teacher
              );

              return (
                <div
                  key={section.id}
                  className={`bg-white p-4 rounded-xl border shadow-sm transition-all flex items-center justify-between ${
                    !section.class_teacher && selectedTeacherId
                      ? 'border-dashed border-indigo-300 bg-indigo-50/20'
                      : 'border-slate-200'
                  }`}
                >
                  <div>
                    <h4 className="font-bold text-slate-900">
                      {section.class_name}{' '}
                      {section.section && (
                        <span className="text-slate-500 font-normal">
                          ({section.section})
                        </span>
                      )}
                    </h4>
                    {section.academic_year && (
                      <p className="text-xs text-slate-400">
                        Academic Year: {section.academic_year}
                      </p>
                    )}
                  </div>

                  {/* Dynamic Action Trigger Blocks */}
                  <div>
                    {assignedTeacher ? (
                      <div className="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold py-1.5 px-3 rounded-lg">
                        <span>
                          {assignedTeacher.firstName} {assignedTeacher.lastName}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAssignment(section.id)}
                          className="text-slate-400 hover:text-rose-500 transition-colors ml-1 p-0.5 rounded hover:bg-white cursor-pointer"
                          title="Remove assignment"
                          aria-label="Remove assignment"
                        >
                          ✕
                        </button>
                      </div>
                    ) : selectedTeacherId ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleAssignSection(section.id, selectedTeacherId)
                        }
                        className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer"
                      >
                        Deploy Selected
                      </button>
                    ) : (
                      <span className="inline-block text-xs font-medium text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md">
                        Unassigned
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredSections.length === 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
                No classes found matching the current filter.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Real-time System Audit Tracker Logs */}
      {logs.length > 0 && (
        <div className="mt-6 bg-slate-900 text-slate-200 p-4 rounded-xl shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Live Administrative Activity Logs
          </h3>
          <ul className="space-y-1 text-xs font-mono">
            {logs.map((log, index) => (
              <li key={index} className="text-emerald-400">
                &gt;&gt; {log}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function StaffClassDeploymentPortal() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">
          Loading class allocator...
        </div>
      }
    >
      <StaffClassDeploymentPortalContent />
    </Suspense>
  );
}
