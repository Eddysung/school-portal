'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';

const STORAGE_KEY = '@teacher_v1_data';

export interface TeacherAccount {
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

interface TeacherFormData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinedDate: string;
  password: string;
  teacherId: string;
  status: string;
}

const INITIAL_FORM_DATA: TeacherFormData = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  joinedDate: '',
  password: '',
  teacherId: '',
  status: 'active',
};

function TeacherFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [teachers, setTeachers] = useState<TeacherAccount[]>([]);
  const [formData, setFormData] = useState<TeacherFormData>(INITIAL_FORM_DATA);

  // Load existing teachers from localStorage on component mount
  useEffect(() => {
    setIsLoading(true);
    const storedTeachers = localStorage.getItem(STORAGE_KEY);
    if (storedTeachers) {
      try {
        const parsedTeachers: TeacherAccount[] = JSON.parse(storedTeachers);
        setTeachers(parsedTeachers);

        if (editId) {
          const targetTeacher = parsedTeachers.find(
            (u) => u.teacherId === editId
          );
          if (targetTeacher) {
            setFormData({
              id: targetTeacher.id,
              teacherId: targetTeacher.teacherId,
              firstName: targetTeacher.firstName,
              lastName: targetTeacher.lastName,
              email: targetTeacher.email,
              phone: targetTeacher.phone,
              joinedDate: targetTeacher.joinedDate,
              password: '',
              status: targetTeacher.status,
            });
          } else {
            alert('Teacher not found!');
            router.push('/admin/teachers');
          }
        }
      } catch (error) {
        console.error('Failed to parse teacher records:', error);
      }
    }
    setIsLoading(false);
  }, [editId, router]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedTeachers: TeacherAccount[]) => {
    setTeachers(updatedTeachers);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTeachers));
  };

  const handleInputChange = (field: keyof TeacherFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'lastName' && !prev.teacherId
        ? { teacherId: `TEACH-${Math.floor(1000 + Math.random() * 9000)}` }
        : {}),
    }));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email) return;

    setIsLoading(true);

    const newTeacher: TeacherAccount = {
      id: Date.now().toString(),
      teacherId:
        formData.teacherId ||
        `TEACH-${Math.floor(1000 + Math.random() * 9000)}`,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      joinedDate: formData.joinedDate,
      password: formData.password,
      status: formData.status || 'active',
    };

    if (editId) {
      // Check if email belongs to a DIFFERENT teacher
      const emailExists = teachers.some(
        (t) => t.email === formData.email && t.teacherId !== editId
      );
      if (emailExists) {
        setIsLoading(false);
        alert('Another teacher with this email already exists.');
        return;
      }

      // --- UPDATE MODE ---
      const updatedTeachers = teachers.map((teacher) => {
        if (teacher.teacherId === editId) {
          const updatedPassword =
            formData.password && formData.password.trim() !== ''
              ? formData.password
              : teacher.password;

          return {
            ...teacher,
            ...newTeacher,
            id: teacher.id,
            password: updatedPassword,
          };
        }
        return teacher;
      });

      saveToStorage(updatedTeachers);
      setFormSuccess(true);
      alert('Updated Teacher successfully!');
      router.push('/admin/teachers');
    } else {
      // Check if email already exists
      if (teachers.some((teacher) => teacher.email === formData.email)) {
        setIsLoading(false);
        alert('A teacher with this email already exists.');
        return;
      }

      saveToStorage([...teachers, newTeacher]);
      setFormSuccess(true);
      alert('Teacher created successfully!');
      router.push('/admin/teachers');
    }
  };

  // Cancel Editing
  const cancelEdit = () => {
    setFormData(INITIAL_FORM_DATA);
    router.push('/admin/teachers');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* BRANDING TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              Teacher {editId ? 'Update' : 'Registration'}
            </span>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              Manual Account Provisioning Suite
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {editId ? 'Update' : 'Create'} Teacher Account
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 items-start">
        {/* DATA ENTRY FORM */}
        <form
          onSubmit={handleFormSubmit}
          className="col-span-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6"
        >
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Image
                  src="/images/plus.png"
                  alt="Add icon"
                  width={20}
                  height={20}
                  className="w-5 h-5 [filter:brightness(0)]"
                />
                Teacher Profile Parameters
              </h3>
              <p className="text-xs text-slate-400">
                Provide direct demographic and class placement data points
              </p>
            </div>
            {formSuccess && (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-xl">
                <Image
                  src="/images/check-circle.png"
                  alt="Success icon"
                  width={32}
                  height={32}
                  className="w-5 h-5 [filter:brightness(0)]"
                />
                Registered Successfully
              </span>
            )}
          </div>

          {/* Section 1: Core Personal Identity */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              1. Personal Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                  placeholder="e.g., Amina"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                  placeholder="e.g., Bello"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Image
                    src="/images/mail.png"
                    alt="Mail icon"
                    width={12}
                    height={20}
                    className="w-3 h-4 [filter:brightness(0)]"
                  />
                  Academic Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30"
                  placeholder="a.bello@school.edu"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date Joined
                </label>
                <input
                  type="date"
                  value={formData.joinedDate}
                  onChange={(e) =>
                    handleInputChange('joinedDate', e.target.value)
                  }
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 text-slate-600 bg-slate-50/30"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Contact & Account Status */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              2. Contact & Status
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 bg-slate-50/30"
                  placeholder="Contact number"
                />
              </div>

              {editId && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      handleInputChange('status', e.target.value)
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-indigo-600 focus:bg-white cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Login Password */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              3. Login Password
            </h4>
            <div className="max-w-md">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password {editId ? '(Leave blank to keep current)' : '*'}
              </label>
              <input
                type="password"
                required={!editId}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 bg-slate-50/30"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Submission Stack Controls */}
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              {isLoading
                ? 'Processing...'
                : `${editId ? 'Update' : 'Save'} Teacher`}
            </button>

            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TeacherForm() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Loading form...</div>}>
      <TeacherFormContent />
    </Suspense>
  );
}
