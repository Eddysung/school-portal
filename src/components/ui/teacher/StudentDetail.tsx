'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  studentId: string;
  grade: string;
  gender: string;
  joinedDate: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  status: string;
}

interface SchoolClass {
  id: string;
  class_name: string;
  section?: string;
}

interface StudentFormState {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  studentId: string;
  grade: string;
  gender: string;
  joinedDate: string;
  password: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  status: string;
}

const STORAGE_KEY = '@student_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';

export default function StudentDetail() {
  const router = useRouter();
  const params = useParams();
  const id = typeof params?.id === 'string' ? params.id : '';

  const [activeTab, setActiveTab] = useState<'profile' | 'academic'>('profile');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Student Profile State
  const [formData, setFormData] = useState<StudentFormState>({
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    dateOfBirth: '',
    studentId: '',
    grade: '',
    gender: 'male',
    joinedDate: '',
    password: '',
    guardianName: '',
    guardianEmail: '',
    guardianPhone: '',
    status: '',
  });

  // Load existing student and class records from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedStudents = localStorage.getItem(STORAGE_KEY);
      const storedClass = localStorage.getItem(CLASS_STORAGE_KEY);

      if (storedClass) {
        const parsedClass: SchoolClass[] = JSON.parse(storedClass);
        setClasses(Array.isArray(parsedClass) ? parsedClass : []);
      }

      if (storedStudents && id) {
        const parsedStudents: Student[] = JSON.parse(storedStudents);
        const targetStudent = parsedStudents.find((u) => u.id === id);

        if (targetStudent) {
          setFormData({
            id: targetStudent.id,
            firstName: targetStudent.firstName || '',
            lastName: targetStudent.lastName || '',
            email: targetStudent.email || '',
            dateOfBirth: targetStudent.dateOfBirth || '',
            studentId: targetStudent.studentId || '',
            grade: targetStudent.grade || '',
            gender: targetStudent.gender || 'male',
            joinedDate: targetStudent.joinedDate || '',
            password: '',
            guardianName: targetStudent.guardianName || '',
            guardianEmail: targetStudent.guardianEmail || '',
            guardianPhone: targetStudent.guardianPhone || '',
            status: targetStudent.status || 'Active',
          });
        } else {
          setToastMessage('Student not found! Redirecting to student list...');
          setTimeout(() => {
            router.push('/admin/students');
          }, 1500);
        }
      }
    } catch (error) {
      console.error('Failed to parse localStorage student data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  // Resolve assigned class/section safely
  const section = useMemo(() => {
    return classes.find((s) => s.id === formData.grade);
  }, [classes, formData.grade]);

  const initials = `${formData.firstName.charAt(0)}${formData.lastName.charAt(0)}`.toUpperCase();
  const isActive = formData.status.toLowerCase() === 'active';

  if (isLoading) {
    return (
      <div className="bg-white w-full max-w-4xl border border-slate-200 rounded-2xl shadow-xl p-10 text-center text-sm font-medium text-slate-500 mx-auto">
        Loading student profile...
      </div>
    );
  }

  return (
    <div className="bg-white w-full max-w-4xl border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col mx-auto relative">
      {/* Custom Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          <p className="text-sm font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Profile Header Banner */}
      <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-indigo-600 text-white font-black text-lg flex items-center justify-center border-2 border-slate-700 shadow-md shrink-0">
            {initials || 'ST'}
          </div>
          <div className="space-y-0.5">
            {/* Fixed: Rendered full firstName and lastName instead of .charAt function reference */}
            <h2 className="text-xl font-black tracking-tight">
              {formData.firstName} {formData.lastName}
            </h2>
            <p className="text-xs text-slate-400 font-mono font-bold">
              {formData.studentId}
              {section
                ? ` • Class ${section.class_name}${section.section ? ` (${section.section})` : ''}`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${
              isActive
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {formData.status || 'Unknown'}
          </span>

          <button
            type="button"
            onClick={() => router.push('/admin/students')}
            className="text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition cursor-pointer"
          >
            &larr; Back
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-50 border-b border-slate-200 px-6 flex gap-6 text-xs font-bold text-slate-500">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`py-3 px-1 border-b-2 font-black flex items-center gap-2 cursor-pointer transition ${
            activeTab === 'profile'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Image
            src="/images/user.png"
            alt="User icon"
            width={20}
            height={20}
            className="w-5 h-5 object-contain"
          />
          Student Information
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('academic')}
          className={`py-3 px-1 border-b-2 font-black flex items-center gap-2 cursor-pointer transition ${
            activeTab === 'academic'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent hover:text-slate-900'
          }`}
        >
          <Image
            src="/images/bookopen.png"
            alt="Academic logs icon"
            width={20}
            height={20}
            className="w-5 h-5 object-contain"
          />
          Academic Logs &amp; Grades
        </button>
      </div>

      {/* Main Tab Body */}
      <div className="p-6 grid grid-cols-1 gap-6 items-start">
        <div className="col-span-1 space-y-6">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Demographics Section */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1">
                  Demographics
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                    <span className="block text-slate-400 text-[10px] font-bold uppercase">
                      Email Address
                    </span>
                    <span className="text-slate-800 font-semibold flex items-center gap-1.5 mt-1 break-all">
                      <Image
                        src="/images/mail.png"
                        alt="Email icon"
                        width={16}
                        height={16}
                        className="w-4 h-4 object-contain shrink-0"
                      />
                      {formData.email || 'N/A'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                    <span className="block text-slate-400 text-[10px] font-bold uppercase">
                      Date of Birth
                    </span>
                    <span className="text-slate-800 font-semibold flex items-center gap-1.5 mt-1">
                      <Image
                        src="/images/calendar.png"
                        alt="Calendar icon"
                        width={16}
                        height={16}
                        className="w-4 h-4 object-contain shrink-0"
                      />
                      {formData.dateOfBirth || 'N/A'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                    <span className="block text-slate-400 text-[10px] font-bold uppercase">
                      Gender
                    </span>
                    <span className="text-slate-800 font-semibold block mt-1 capitalize">
                      {formData.gender || 'N/A'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl">
                    <span className="block text-slate-400 text-[10px] font-bold uppercase">
                      Enrollment Date
                    </span>
                    <span className="text-slate-800 font-semibold block mt-1">
                      {formData.joinedDate || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Guardian Link Data Section */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1">
                  Guardian Link Data
                </h3>
                <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-xs space-y-2.5">
                  <div className="flex justify-between border-b border-slate-200/40 pb-2">
                    <span className="text-slate-400 font-semibold">
                      Primary Contact Name
                    </span>
                    <span className="text-slate-900 font-bold">
                      {formData.guardianName || 'Not provided'}
                    </span>
                  </div>

                  <div className="flex justify-between border-b border-slate-200/40 pb-2">
                    <span className="text-slate-400 font-semibold">
                      Guardian Email
                    </span>
                    <span className="text-slate-800 font-medium flex items-center gap-1.5">
                      <Image
                        src="/images/mail.png"
                        alt="Guardian email icon"
                        width={16}
                        height={16}
                        className="w-4 h-4 object-contain"
                      />
                      {formData.guardianEmail || 'Not provided'}
                    </span>
                  </div>

                  <div className="flex justify-between pt-0.5">
                    <span className="text-slate-400 font-semibold">
                      Phone Connectivity
                    </span>
                    <span className="text-slate-800 font-bold flex items-center gap-1.5">
                      <Image
                        src="/images/phone.png"
                        alt="Guardian phone icon"
                        width={16}
                        height={16}
                        className="w-4 h-4 object-contain"
                      />
                      {formData.guardianPhone || 'Not provided'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'academic' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Recent Graded Turn-ins
                </h3>
                {section && (
                  <span className="text-[11px] font-semibold text-indigo-600">
                    Class {section.class_name}
                    {section.section ? ` • Section ${section.section}` : ''}
                  </span>
                )}
              </div>

              <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                No graded assessments or academic logs recorded for this student yet.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
