'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';

const STORAGE_KEY = '@admin_v1_data';

export interface ManagementAccount {
  id: string;
  managementId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  joinedDate: string;
  password: string;
  status: string;
}

interface ManagementFormData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  joinedDate: string;
  password: string;
  status: string;
  managementId: string;
}

const INITIAL_FORM_DATA: ManagementFormData = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  role: '',
  joinedDate: '',
  password: '',
  status: '',
  managementId: '',
};

function AdminFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [managements, setManagements] = useState<ManagementAccount[]>([]);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [formData, setFormData] = useState<ManagementFormData>(INITIAL_FORM_DATA);

  // Load existing users from localStorage on component mount
  useEffect(() => {
    setIsLoading(true);
    const storedManagements = localStorage.getItem(STORAGE_KEY);
    if (storedManagements) {
      try {
        const parsedManagements: ManagementAccount[] = JSON.parse(storedManagements);
        setManagements(parsedManagements);

        if (editId) {
          const targetManagement = parsedManagements.find(
            (u) => u.managementId === editId
          );
          if (targetManagement) {
            setFormData({
              id: targetManagement.id,
              managementId: targetManagement.managementId,
              firstName: targetManagement.firstName,
              lastName: targetManagement.lastName,
              email: targetManagement.email,
              role: targetManagement.role,
              joinedDate: targetManagement.joinedDate,
              password: '',
              status: targetManagement.status,
            });
          } else {
            alert('Management not found!');
            router.push('/admin/management');
          }
        }
      } catch (error) {
        console.error('Failed to parse management records:', error);
      }
    }
    setIsLoading(false);
  }, [editId, router]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedManagements: ManagementAccount[]) => {
    setManagements(updatedManagements);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedManagements));
  };

  const handleInputChange = (field: keyof ManagementFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'lastName' && !prev.managementId
        ? { managementId: `MGT-${Math.floor(1000 + Math.random() * 9000)}` }
        : {}),
    }));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email) return;

    setIsLoading(true);

    const newManagement: ManagementAccount = {
      id: Date.now().toString(),
      managementId:
        formData.managementId || `MGT-${Math.floor(1000 + Math.random() * 9000)}`,
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      role: formData.role,
      joinedDate: formData.joinedDate,
      password: formData.password,
      status: formData.status ? formData.status : 'active',
    };

    if (editId) {
      // --- UPDATE MODE ---
      const updatedManagements = managements.map((management) => {
        if (management.managementId === editId) {
          let updatedPassword = management.password;
          if (formData.password && formData.password.trim() !== '') {
            updatedPassword = formData.password;
          }

          return {
            ...management,
            ...newManagement,
            id: management.id,
            password: updatedPassword,
          };
        }
        return management;
      });

      saveToStorage(updatedManagements);
      alert('Updated Management successfully!');
      router.push('/admin/management');
    } else {
      // Check if email already exists
      if (managements.some((management) => management.email === formData.email)) {
        setIsLoading(false);
        alert('A management account with this email already exists.');
        return;
      }

      saveToStorage([...managements, newManagement]);
      alert('Management created successfully!');
      router.push('/admin/management');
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
    router.push('/admin/management');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6">
      {/* BRANDING TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              Management {editId ? 'Update' : 'Registration'}
            </span>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              Manual Management Provisioning Suite
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {editId ? 'Update' : 'Create'} Management Account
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
                  placeholder="e.g., Mr Dayo Amina"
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
                    className="w-3 h-5 [filter:brightness(0)]"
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
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Image
                    src="/images/calendar.png"
                    alt="Calendar icon"
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
                  Date Joined
                </label>
                <input
                  type="date"
                  value={formData.joinedDate}
                  onChange={(e) => handleInputChange('joinedDate', e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 text-slate-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold outline-none focus:bg-white cursor-pointer"
                >
                  <option value="">All Dept</option>
                  <option value="Principal">Principal</option>
                  <option value="Vice Principal">Vice Principal</option>
                  <option value="Admin">Admin</option>
                  <option value="Accountant">Accountant</option>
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold outline-none focus:bg-white cursor-pointer"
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
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600"
                placeholder="xxxxxxxx"
              />
            </div>
          </div>

          {/* Submission Stack Controls */}
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              {isLoading
                ? 'Saving...'
                : `${editId ? 'Update' : 'Save'} Management`}
            </button>

            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-5 py-2.5 rounded-xl transition cursor-pointer"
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

export default function AdminForm() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Loading form...</div>}>
      <AdminFormContent />
    </Suspense>
  );
}
