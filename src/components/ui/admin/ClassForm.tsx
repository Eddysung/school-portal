'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';

const STORAGE_KEY = '@class_v1_data';

export interface ClassRecord {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

interface ClassFormData {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

const INITIAL_FORM_DATA: ClassFormData = {
  id: '',
  class_name: '',
  section: '',
  academic_year: '',
  class_teacher: '',
};

function ClassFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [formData, setFormData] = useState<ClassFormData>(INITIAL_FORM_DATA);

  // Load existing classes from localStorage on component mount
  useEffect(() => {
    setIsLoading(true);
    const storedClass = localStorage.getItem(STORAGE_KEY);

    if (storedClass) {
      try {
        const parsedClass: ClassRecord[] = JSON.parse(storedClass);
        setClasses(parsedClass);

        if (editId) {
          const targetClass = parsedClass.find((u) => u.id === editId);

          if (targetClass) {
            setFormData({
              id: targetClass.id,
              class_name: targetClass.class_name,
              section: targetClass.section,
              academic_year: targetClass.academic_year,
              class_teacher: targetClass.class_teacher || '',
            });
          } else {
            alert('Class not found!');
            router.push('/admin/classes');
          }
        }
      } catch (error) {
        console.error('Failed to parse class records:', error);
      }
    }

    setIsLoading(false);
  }, [editId, router]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedClass: ClassRecord[]) => {
    setClasses(updatedClass);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedClass));
  };

  const handleInputChange = (field: keyof ClassFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.class_name || !formData.section || !formData.academic_year) {
      return;
    }

    setIsLoading(true);

    const newClass: ClassRecord = {
      id: Date.now().toString(),
      class_name: formData.class_name,
      section: formData.section,
      academic_year: formData.academic_year,
      class_teacher: formData.class_teacher,
    };

    if (editId) {
      // --- UPDATE MODE ---
      const updatedClass = classes.map((classe) => {
        if (classe.id === editId) {
          return {
            ...classe,
            ...newClass,
            id: classe.id,
          };
        }
        return classe;
      });

      saveToStorage(updatedClass);
      alert('Updated class successfully!');
      router.push('/admin/classes');
    } else {
      // --- CREATE MODE ---
      saveToStorage([...classes, newClass]);
      alert('Class created successfully!');
      router.push('/admin/classes');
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
    router.push('/admin/classes');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* BRANDING TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              Class/Grade {editId ? 'Update' : 'Registration'}
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {editId ? 'Update' : 'Create'} Class/Grade
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* DATA ENTRY FORM */}
        <form
          onSubmit={handleFormSubmit}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6"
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

          {/* Section 1: Class Identity */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              1. Class Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Class Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.class_name}
                  onChange={(e) =>
                    handleInputChange('class_name', e.target.value)
                  }
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                  placeholder="e.g., Grade 10"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Section *
                </label>
                <input
                  type="text"
                  required
                  value={formData.section}
                  onChange={(e) => handleInputChange('section', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                  placeholder="e.g., A"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  Academic Year *
                </label>
                <input
                  type="date"
                  required
                  value={formData.academic_year}
                  onChange={(e) =>
                    handleInputChange('academic_year', e.target.value)
                  }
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
                className="px-5 py-2.5 bg-gray-600 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-not-allowed"
              >
                {editId ? 'Update' : 'Save'} Class
              </button>
            ) : (
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                {editId ? 'Update' : 'Save'} Class
              </button>
            )}

            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-[#dc3545] hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-[10px] cursor-pointer transition"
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

export default function ClassForm() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-xs text-slate-500">Loading form...</div>
      }
    >
      <ClassFormContent />
    </Suspense>
  );
}
