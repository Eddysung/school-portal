'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';

const STORAGE_KEY = '@student_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';

export interface ClassOption {
  id: string;
  class_name: string;
  section?: string;
}

export interface StudentAccount {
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

type StudentFormData = StudentAccount;

const INITIAL_FORM_DATA: StudentFormData = {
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
  status: 'active',
};

function StudentFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [students, setStudents] = useState<StudentAccount[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [formData, setFormData] = useState<StudentFormData>(INITIAL_FORM_DATA);

  // Load existing students and classes from localStorage on component mount
  useEffect(() => {
    setIsLoading(true);
    const storedClass = localStorage.getItem(CLASS_STORAGE_KEY);
    if (storedClass) {
      try {
        const parsedClass: ClassOption[] = JSON.parse(storedClass);
        setClasses(parsedClass);
      } catch (error) {
        console.error('Failed to parse class records:', error);
      }
    }

    const storedStudents = localStorage.getItem(STORAGE_KEY);
    if (storedStudents) {
      try {
        const parsedStudents: StudentAccount[] = JSON.parse(storedStudents);
        setStudents(parsedStudents);

        if (editId) {
          const targetStudent = parsedStudents.find((u) => u.id === editId);
          if (targetStudent) {
            setFormData({
              id: targetStudent.id,
              firstName: targetStudent.firstName,
              lastName: targetStudent.lastName,
              email: targetStudent.email,
              dateOfBirth: targetStudent.dateOfBirth,
              studentId: targetStudent.studentId,
              grade: targetStudent.grade,
              gender: targetStudent.gender || 'male',
              joinedDate: targetStudent.joinedDate,
              password: '',
              guardianName: targetStudent.guardianName,
              guardianEmail: targetStudent.guardianEmail,
              guardianPhone: targetStudent.guardianPhone,
              status: targetStudent.status || 'active',
            });
          } else {
            alert('Student not found!');
            router.push('/admin/students');
          }
        }
      } catch (error) {
        console.error('Failed to parse student records:', error);
      }
    }
    setIsLoading(false);
  }, [editId, router]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedStudents: StudentAccount[]) => {
    setStudents(updatedStudents);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStudents));
  };

  const handleInputChange = (field: keyof StudentFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'lastName' && !prev.studentId
        ? { studentId: `STU-${Math.floor(1000 + Math.random() * 9000)}` }
        : {}),
    }));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email) return;

    setIsLoading(true);

    const generatedStudentId =
      formData.studentId || `STU-${Math.floor(1000 + Math.random() * 9000)}`;

    const newStudent: StudentAccount = {
      id: Date.now().toString(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      dateOfBirth: formData.dateOfBirth,
      studentId: generatedStudentId,
      grade: formData.grade || (classes.length > 0 ? classes[0].id : ''),
      gender: formData.gender || 'male',
      joinedDate: formData.joinedDate,
      guardianName: formData.guardianName,
      guardianEmail: formData.guardianEmail,
      guardianPhone: formData.guardianPhone,
      password: formData.lastName,
      status: formData.status || 'active',
    };

    if (editId) {
      // --- UPDATE MODE ---
      const updatedStudents = students.map((student) => {
        if (student.id === editId) {
          return {
            ...student,
            ...newStudent,
            id: student.id,
            studentId: student.studentId || generatedStudentId,
            password: student.password || formData.lastName,
          };
        }
        return student;
      });
      saveToStorage(updatedStudents);
      alert('Updated student successfully!');
      router.push('/admin/students');
    } else {
      // Check if email already exists
      if (students.some((student) => student.email === formData.email)) {
        setIsLoading(false);
        alert('A student with this email already exists.');
        return;
      }

      saveToStorage([...students, newStudent]);
      alert('Student created successfully!');
      router.push('/admin/students');
    }

    setFormSuccess(true);
    setTimeout(() => {
      setFormData(INITIAL_FORM_DATA);
      setFormSuccess(false);
      setIsLoading(false);
    }, 1200);
  };

  // Cancel Editing
  const cancelEdit = () => {
    setFormData(INITIAL_FORM_DATA);
    router.push('/admin/students');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* BRANDING TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              SIS {editId ? 'Update' : 'Registration'}
            </span>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              Manual Account Provisioning Suite
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {editId ? 'Update' : 'Create'} Student Account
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
                Student Profile Parameters
              </h3>
            </div>

            {formSuccess && (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-xl">
                <Image
                  src="/images/check-circle.png"
                  alt="Success icon"
                  width={32}
                  height={32}
                  className="w-8 h-8 [filter:brightness(0)]"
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

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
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
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 text-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Section 2: School Assignments */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              2. Class & Gender Enrollment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Grade Level
                </label>
                <select
                  value={formData.grade}
                  onChange={(e) => handleInputChange('grade', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-indigo-600 cursor-pointer"
                >
                  {classes.length === 0 ? (
                    <option value="">No class yet</option>
                  ) : (
                    <>
                      <option value="">Select Class</option>
                      {classes.map((classe) => (
                        <option key={classe.id} value={classe.id}>
                          {classe.class_name} {classe.section ? `- ${classe.section}` : ''}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleInputChange('gender', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-indigo-600 cursor-pointer"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              {editId && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold outline-none focus:bg-white focus:border-indigo-600 cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date Joined
                </label>
                <input
                  type="date"
                  value={formData.joinedDate}
                  onChange={(e) => handleInputChange('joinedDate', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 text-slate-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  System Student ID
                </label>
                <input
                  type="text"
                  readOnly
                  value={formData.studentId || 'Auto Generated'}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-slate-100 text-slate-500 font-mono cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Parent & Contact Settings */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              3. Emergency Contact / Guardian Link
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Guardian Name
                </label>
                <input
                  type="text"
                  value={formData.guardianName}
                  onChange={(e) => handleInputChange('guardianName', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600"
                  placeholder="e.g., Ngozi Bello"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Guardian Email
                </label>
                <input
                  type="email"
                  value={formData.guardianEmail}
                  onChange={(e) => handleInputChange('guardianEmail', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600"
                  placeholder="guardian@domain.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Guardian Phone
                </label>
                <input
                  type="tel"
                  value={formData.guardianPhone}
                  onChange={(e) => handleInputChange('guardianPhone', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600"
                  placeholder="Contact number"
                />
              </div>
            </div>
          </div>

          {/* Submission Stack Controls */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer"
            >
              {isLoading
                ? 'Processing...'
                : `${editId ? 'Update' : 'Save'} Student`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StudentForm() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Loading form...</div>}>
      <StudentFormContent />
    </Suspense>
  );
}
