'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';


const STORAGE_KEY = '@subject_v1_data';

export interface SubjectItem {
  id: string;
  subject_name: string;
  subject_code: string;
  teacher?: string;
  description: string;
}

function SubjectFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);

  const [formData, setFormData] = useState<SubjectItem>({
    id: '',
    subject_name: '',
    subject_code: '',
    teacher: '',
    description: '',
  });

  // Load existing subjects from localStorage on component mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedSubject = localStorage.getItem(STORAGE_KEY);
      if (storedSubject) {
        const parsedSubject: SubjectItem[] = JSON.parse(storedSubject);
        setSubjects(parsedSubject);

        if (editId) {
          const targetSubject = parsedSubject.find((u) => u.id === editId);

          if (targetSubject) {
            setIsEditing(true);
            setFormData({
              id: targetSubject.id,
              subject_name: targetSubject.subject_name,
              subject_code: targetSubject.subject_code,
              teacher: targetSubject.teacher || '',
              description: targetSubject.description,
            });
          } else {
            alert('Subject not found!');
            router.push('/admin/subject');
          }
        }
      }
    } catch (error) {
      console.error('Failed to load subject data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [editId, router]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedSubjects: SubjectItem[]): void => {
    setSubjects(updatedSubjects);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSubjects));
  };

  const handleInputChange = (field: keyof SubjectItem, value: string): void => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!formData.subject_name || !formData.subject_code || !formData.description) {
      return;
    }

    if (editId) {
      const updatedSubject = subjects.map((subject) => {
        if (subject.id === editId) {
          return {
            ...subject,
            subject_name: formData.subject_name,
            subject_code: formData.subject_code,
            teacher: formData.teacher ?? subject.teacher ?? '',
            description: formData.description,
          };
        }
        return subject;
      });

      saveToStorage(updatedSubject);
      router.push('/admin/subject');
      setIsEditing(false);
      alert('Updated subject successfully!');
    } else {
      const newSubject: SubjectItem = {
        id: Date.now().toString(),
        subject_name: formData.subject_name,
        subject_code: formData.subject_code,
        teacher: formData.teacher || '',
        description: formData.description,
      };

      saveToStorage([...subjects, newSubject]);
      router.push('/admin/subject');
      alert('Subject created successfully!');
    }

    setFormSuccess(true);

    setTimeout(() => {
      setFormData({
        id: '',
        subject_name: '',
        subject_code: '',
        teacher: '',
        description: '',
      });
      setFormSuccess(false);
    }, 1200);
  };

  // Delete Subject
  const handleDelete = (id: string): void => {
    if (window.confirm('Are you sure you want to delete this subject?')) {
      const remainingSubjects = subjects.filter((subject) => subject.id !== id);
      saveToStorage(remainingSubjects);

      if (formData.id === id) {
        setIsEditing(false);
        setFormData({
          id: '',
          subject_name: '',
          subject_code: '',
          teacher: '',
          description: '',
        });
      }
    }
  };

  // Cancel Editing
  const cancelEdit = (): void => {
    setIsEditing(false);
    setFormData({
      id: '',
      subject_name: '',
      subject_code: '',
      teacher: '',
      description: '',
    });
    router.push('/admin/subject');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* BRANDING TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              Subject {isEditing || editId ? 'Update' : 'Registration'}
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {isEditing || editId ? 'Update' : 'Create'} Subject
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 items-start">
        {/* COLUMN 1: INTUITIVE DATA ENTRY DOSSIER FORM */}
        <form
          onSubmit={handleFormSubmit}
          className="col-span-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6"
        >
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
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

          {/* Section 1: Core Subject Details */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              1. Personal Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subject Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject_name}
                  onChange={(e) => handleInputChange('subject_name', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                  placeholder="e.g., Mathematics"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subject Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject_code}
                  onChange={(e) => handleInputChange('subject_code', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                  placeholder="e.g., MTH-101"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 text-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Submission Stack Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            {isLoading ? (
              <button
                type="button"
                disabled
                className="px-5 py-2.5 bg-gray-600 text-black rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-not-allowed"
              >
                {editId ? 'Update' : 'Save'} Subject
              </button>
            ) : (
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                {editId ? 'Update' : 'Save'} Subject
              </button>
            )}

            {editId && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDelete(editId)}
                  className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  style={{
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    padding: '10px 15px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function SubjectForm() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-sm">
          Loading Subject Form...
        </div>
      }
    >
      <SubjectFormContent />
    </Suspense>
  );
}
