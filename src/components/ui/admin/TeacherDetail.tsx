'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
interface TeacherRecord {
  id: string;
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinedDate: string;
  password?: string;
  status: string;
}

interface TeacherFormState {
  id: string;
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinedDate: string;
  password: string;
  status: string;
}

const STORAGE_KEY = '@teacher_v1_data';

export default function TeacherDetail() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [activeTab, setActiveTab] = useState<'profile'>('profile');
  const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const [formData, setFormData] = useState<TeacherFormState>({
    id: '',
    teacherId: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    joinedDate: '',
    password: '',
    status: '',
  });

  // Load existing teachers from localStorage on component mount
  useEffect(() => {
    setIsLoading(true);
    let redirectTimer: ReturnType<typeof setTimeout> | null = null;

    try {
      const storedTeachers = localStorage.getItem(STORAGE_KEY);
      if (storedTeachers) {
        const parsedTeachers: TeacherRecord[] = JSON.parse(storedTeachers);
        setTeachers(parsedTeachers);

        if (id) {
          const targetTeacher = parsedTeachers.find(
            (u) => u.teacherId === id || u.id === id
          );

          if (targetTeacher) {
            setFormData({
              id: targetTeacher.id || '',
              teacherId: targetTeacher.teacherId || '',
              firstName: targetTeacher.firstName || '',
              lastName: targetTeacher.lastName || '',
              email: targetTeacher.email || '',
              phone: targetTeacher.phone || '',
              joinedDate: targetTeacher.joinedDate || '',
              password: '',
              status: targetTeacher.status || 'Active',
            });
          } else {
            setErrorToast('Teacher not found! Redirecting to teachers list...');
            redirectTimer = setTimeout(() => {
              router.push('/admin/teachers');
            }, 1800);
          }
        }
      } else if (id) {
        setErrorToast('No teacher records found. Redirecting...');
        redirectTimer = setTimeout(() => {
          router.push('/admin/teachers');
        }, 1800);
      }
    } catch (error) {
      console.error('Failed to parse teacher records:', error);
      setErrorToast('Error loading teacher profile.');
    } finally {
      setIsLoading(false);
    }

    return () => {
      if (redirectTimer) clearTimeout(redirectTimer);
    };
  }, [id, router]);

  const initials = `${formData.firstName.charAt(0)}${formData.lastName.charAt(0)}`.toUpperCase();
  const isActiveStatus = formData.status.toLowerCase() === 'active';

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 font-sans text-slate-800 relative">
      {/* Custom Tailwind Notification Toast */}
      {errorToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-rose-950 text-white px-4 py-3 rounded-xl shadow-lg border border-rose-800">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shrink-0" />
          <p className="text-sm font-medium">{errorToast}</p>
        </div>
      )}

      <div className="bg-white w-full max-w-4xl border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col mx-auto">
        {/* Top Profile Header */}
        <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-indigo-600 text-white font-black text-lg flex items-center justify-center border-2 border-slate-700 shadow-md shrink-0">
              {isLoading ? '...' : initials || 'T'}
            </div>
            <div className="space-y-0.5">
              <h2 className="text-xl font-black tracking-tight">
                {isLoading
                  ? 'Loading profile...'
                  : `${formData.firstName} ${formData.lastName}`.trim() || 'Unknown Teacher'}
              </h2>
              {formData.teacherId && (
                <p className="text-xs text-slate-400 font-mono font-bold">
                  ID: {formData.teacherId}
                </p>
              )}
            </div>
          </div>

          {formData.status && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 self-start sm:self-auto ${
                isActiveStatus
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActiveStatus ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {formData.status}
            </span>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 flex items-center justify-between text-xs font-bold text-slate-500">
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
              alt="Teacher profile icon"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
            Teacher Information
          </button>

          <button
            type="button"
            onClick={() => router.push('/admin/teachers')}
            className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition cursor-pointer"
          >
            &larr; Back to Teachers
          </button>
        </div>

        {/* Profile Content */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-8 space-y-6">
            {activeTab === 'profile' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1">
                    Teacher Data
                  </h3>

                  <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-xs space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400 font-semibold">First Name</span>
                      <span className="text-slate-900 font-bold">
                        {formData.firstName || '—'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400 font-semibold">Last Name</span>
                      <span className="text-slate-900 font-bold">
                        {formData.lastName || '—'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400 font-semibold">Teacher Email</span>
                      <span className="text-slate-800 font-medium flex items-center gap-1.5">
                        <Image
                          src="/images/mail.png"
                          alt="Email icon"
                          width={18}
                          height={18}
                          className="w-4 h-4 object-contain"
                        />
                        {formData.email || '—'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400 font-semibold">Phone Number</span>
                      <span className="text-slate-800 font-medium flex items-center gap-1.5">
                        <Image
                          src="/images/phone.png"
                          alt="Phone icon"
                          width={18}
                          height={18}
                          className="w-4 h-4 object-contain"
                        />
                        {formData.phone || '—'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pb-0.5">
                      <span className="text-slate-400 font-semibold">Date Joined</span>
                      <span className="text-slate-800 font-medium flex items-center gap-1.5">
                        <Image
                          src="/images/calendar.png"
                          alt="Calendar icon"
                          width={18}
                          height={18}
                          className="w-4 h-4 object-contain"
                        />
                        {formData.joinedDate || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Summary Card */}
          <div className="md:col-span-4 bg-slate-50 border border-slate-200/60 rounded-xl p-4 space-y-3">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200/60 pb-1">
              Faculty Summary
            </h4>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Teacher ID</span>
              <span className="font-mono font-bold text-slate-800">
                {formData.teacherId || 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Total Faculty</span>
              <span className="font-bold text-indigo-600">{teachers.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
