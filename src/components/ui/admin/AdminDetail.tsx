'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
interface Management {
  id: string;
  managementId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  joinedDate: string;
  password?: string;
  status: string;
}

interface ToastState {
  message: string;
  type: 'error' | 'info' | 'success';
}

const STORAGE_KEY = '@admin_v1_data';

export default function AdminDetail() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [activeTab, setActiveTab] = useState<'profile'>('profile');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [formData, setFormData] = useState<Management>({
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    role: '',
    joinedDate: '',
    password: '',
    status: '',
    managementId: '',
  });

  // Load existing management record from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedManagements = localStorage.getItem(STORAGE_KEY);
      if (storedManagements && id) {
        const parsedManagements: Management[] = JSON.parse(storedManagements);
        const targetManagement = parsedManagements.find(
          (u) => u.managementId === id || u.id === id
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
          setNotFound(true);
          setToast({
            message: 'Management profile not found. Redirecting...',
            type: 'error',
          });
          const redirectTimer = setTimeout(() => {
            router.push('/admin/management');
          }, 2000);
          return () => clearTimeout(redirectTimer);
        }
      } else if (!storedManagements && id) {
        setNotFound(true);
        setToast({
          message: 'No management records found. Redirecting...',
          type: 'error',
        });
        const redirectTimer = setTimeout(() => {
          router.push('/admin/management');
        }, 2000);
        return () => clearTimeout(redirectTimer);
      }
    } catch (error) {
      console.error('Failed to parse management data from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  const initials = `${formData.firstName?.charAt(0) || ''}${
    formData.lastName?.charAt(0) || ''
  }`.toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 font-sans text-slate-800 relative">
      {/* Custom Tailwind Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              toast.type === 'error'
                ? 'bg-rose-500'
                : toast.type === 'success'
                ? 'bg-emerald-400'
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

      {/* Back Navigation */}
      <div className="w-full max-w-4xl mx-auto mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push('/admin/management')}
          className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>&larr;</span> Back to Management Directory
        </button>
        {formData.managementId && (
          <span className="text-xs font-mono font-semibold text-slate-400">
            ID: {formData.managementId}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="bg-white w-full max-w-4xl border border-slate-200 rounded-2xl shadow-sm p-12 text-center mx-auto text-sm text-slate-500">
          Loading management profile...
        </div>
      ) : notFound ? (
        <div className="bg-white w-full max-w-4xl border border-rose-200 rounded-2xl shadow-sm p-12 text-center mx-auto space-y-2">
          <h3 className="text-base font-bold text-rose-600">
            Management Record Not Found
          </h3>
          <p className="text-xs text-slate-500">
            Returning you to the management directory...
          </p>
        </div>
      ) : (
        <div className="bg-white w-full max-w-4xl border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col mx-auto">
          {/* Header Banner */}
          <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-indigo-600 text-white font-black text-lg flex items-center justify-center border-2 border-slate-700 shadow-md shrink-0">
                {initials || 'AD'}
              </div>
              <div className="space-y-0.5">
                <h2 className="text-xl font-black tracking-tight">
                  {formData.firstName} {formData.lastName}
                </h2>
                <p className="text-xs text-slate-400 font-mono font-bold capitalize">
                  {formData.role || 'Administrator'}
                </p>
              </div>
            </div>

            {formData.status && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 self-start sm:self-center ${
                  formData.status.toLowerCase() === 'active'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    formData.status.toLowerCase() === 'active'
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                  }`}
                />
                {formData.status}
              </span>
            )}
          </div>

          {/* Tab Bar */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 flex gap-4 text-xs font-bold text-slate-500">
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
                alt="User profile icon"
                width={20}
                height={20}
                className="w-5 h-5 object-contain"
              />
              Management Information
            </button>
          </div>

          {/* Content Body */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-8 space-y-6">
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1">
                      Management Data
                    </h3>
                    <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-xs space-y-3">
                      <div className="flex justify-between items-center border-b border-slate-200/40 pb-2">
                        <span className="text-slate-400 font-semibold">
                          First Name
                        </span>
                        <span className="text-slate-900 font-bold">
                          {formData.firstName || '—'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center border-b border-slate-200/40 pb-2">
                        <span className="text-slate-400 font-semibold">
                          Last Name
                        </span>
                        <span className="text-slate-900 font-bold">
                          {formData.lastName || '—'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center border-b border-slate-200/40 pb-2">
                        <span className="text-slate-400 font-semibold">
                          Management Email
                        </span>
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

                      <div className="flex justify-between items-center border-b border-slate-200/40 pb-2">
                        <span className="text-slate-400 font-semibold">
                          Management Dept / Role
                        </span>
                        <span className="text-slate-800 font-medium flex items-center gap-1.5 capitalize">
                          {formData.role || '—'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pb-1">
                        <span className="text-slate-400 font-semibold">
                          Date Joined
                        </span>
                        <span className="text-slate-800 font-medium flex items-center gap-1.5 capitalize">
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
            <div className="md:col-span-4 space-y-4">
              <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200/60 pb-1">
                  Account Summary
                </h4>
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Image
                    src="/images/check-circle.png"
                    alt="Verified status"
                    width={18}
                    height={18}
                    className="w-4 h-4 object-contain"
                  />
                  <span>Portal Access Enabled</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Image
                    src="/images/clock.png"
                    alt="Joined timeline"
                    width={18}
                    height={18}
                    className="w-4 h-4 object-contain"
                  />
                  <span>Member since {formData.joinedDate || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
