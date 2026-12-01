'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
export interface NotificationItem {
  id: string;
  recipient_type: string;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

const STORAGE_KEY = '@notification_v1_data';

function NotificationFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);

  // Custom Modal & Toast States
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

  // Manual Form States
  const [formData, setFormData] = useState<NotificationItem>({
    id: '',
    recipient_type: 'student',
    title: '',
    message: '',
    notification_type: '',
    is_read: false,
    created_at: '',
  });

  // Auto-dismiss toast after 3 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Load existing notifications from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedNotification = localStorage.getItem(STORAGE_KEY);
      if (storedNotification) {
        const parsedNotification: NotificationItem[] = JSON.parse(storedNotification);
        setNotifications(parsedNotification);

        if (editId) {
          const targetNotification = parsedNotification.find((u) => u.id === editId);

          if (targetNotification) {
            setIsEditing(true);
            setFormData({
              id: targetNotification.id,
              recipient_type: targetNotification.recipient_type || 'student',
              title: targetNotification.title,
              message: targetNotification.message,
              notification_type: targetNotification.notification_type,
              is_read: targetNotification.is_read,
              created_at: targetNotification.created_at,
            });
          } else {
            setToast({ message: 'Notification not found!', type: 'error' });
            setTimeout(() => router.push('/admin/notifications'), 1200);
          }
        }
      }
    } catch (error) {
      console.error('Failed to parse notifications from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, [editId, router]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedNotification: NotificationItem[]) => {
    setNotifications(updatedNotification);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotification));
  };

  const handleInputChange = <K extends keyof NotificationItem>(
    field: K,
    value: NotificationItem[K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.message.trim()) return;

    const date = new Date();
    const formattedDate = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      weekday: 'long',
    }).format(date);

    // Format: "05 Nov 2026, Thursday"
    const parts = formattedDate.split(', ');
    const finalFormat = parts.length === 2 ? `${parts[1]}, ${parts[0]}` : formattedDate;

    const newNotification: NotificationItem = {
      id: editId ? editId : Date.now().toString(),
      recipient_type: formData.recipient_type || 'student',
      title: formData.title.trim(),
      message: formData.message.trim(),
      notification_type: formData.notification_type,
      is_read: false,
      created_at: finalFormat,
    };

    if (editId) {
      const updatedNotification = (notifications || []).map((notification) =>
        notification.id === editId ? { ...notification, ...newNotification } : notification
      );

      saveToStorage(updatedNotification);
      setIsEditing(false);
      setToast({ message: 'Notification updated successfully!', type: 'success' });
    } else {
      saveToStorage([...notifications, newNotification]);
      setToast({ message: 'Notification created successfully!', type: 'success' });
    }

    setFormSuccess(true);

    // Smoothly clear inputs and navigate back to notifications list
    setTimeout(() => {
      setFormData({
        id: '',
        recipient_type: 'student',
        title: '',
        message: '',
        notification_type: '',
        is_read: false,
        created_at: '',
      });
      setFormSuccess(false);
      router.push('/admin/notifications');
    }, 1200);
  };

  // Confirm Delete Handler
  const handleConfirmDelete = () => {
    if (!editId) return;
    const filteredNotification = notifications.filter(
      (notification) => notification.id !== editId
    );
    saveToStorage(filteredNotification);
    setShowDeleteModal(false);
    setIsEditing(false);
    setToast({ message: 'Notification deleted.', type: 'info' });
    setTimeout(() => router.push('/admin/notifications'), 800);
  };

  // Cancel Editing
  const cancelEdit = () => {
    setIsEditing(false);
    setFormData({
      id: '',
      recipient_type: 'student',
      title: '',
      message: '',
      notification_type: '',
      is_read: false,
      created_at: '',
    });
    router.push('/admin/notifications');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased p-4 md:p-6 relative">
      {/* Custom Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              toast.type === 'success'
                ? 'bg-emerald-400'
                : toast.type === 'error'
                ? 'bg-rose-400'
                : 'bg-amber-400'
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

      {/* Custom Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-rose-100 rounded-lg">
                <Image
                  src="/images/alert.png"
                  alt="Delete warning"
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Delete Notification
                </h3>
                <p className="text-xs text-slate-500">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Are you sure you want to permanently delete{' '}
              <span className="font-bold text-slate-900">
                {formData.title || 'this notification'}
              </span>
              ?
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Keep Notification
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BRANDING TOP BAR */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {isEditing ? 'Edit Notification' : 'Create Notifications'}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMN 1: INTUITIVE DATA ENTRY DOSSIER FORM */}
        <form
          onSubmit={handleFormSubmit}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6"
        >
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-slate-500">
              Notification Details
            </span>

            {formSuccess && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-xl">
                <Image
                  src="/images/check-circle.png"
                  alt="Success check"
                  width={18}
                  height={18}
                  className="w-4 h-4 object-contain"
                />
                {isEditing ? 'Updated Successfully' : 'Registered Successfully'}
              </span>
            )}
          </div>

          {/* Section 1: Core Content */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              1. Notification Content
            </h4>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                placeholder="e.g., Mid-Term Examination Schedule"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-50/55 transition bg-slate-50/30 font-medium"
                required
                value={formData.message}
                onChange={(e) => handleInputChange('message', e.target.value)}
                placeholder="Type instruction text details for your student to read here..."
              />
            </div>
          </div>

          {/* Section 2: Classification & Audience */}
          <div className="space-y-4 pt-2">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-50 pb-1">
              2. Target &amp; Category
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notification Type
                </label>
                <select
                  value={formData.notification_type}
                  onChange={(e) =>
                    handleInputChange('notification_type', e.target.value)
                  }
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-indigo-600 cursor-pointer"
                >
                  <option value="">Select One</option>
                  <option value="academic">Academic</option>
                  <option value="finance">Finance</option>
                  <option value="general">General</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recipient Type
                </label>
                <select
                  value={formData.recipient_type}
                  onChange={(e) =>
                    handleInputChange('recipient_type', e.target.value)
                  }
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-indigo-600 cursor-pointer"
                >
                  <option value="student">Student</option>
                  <option value="management">Management</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submission Stack Controls */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isLoading}
                className={`px-5 py-2.5 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer ${
                  isLoading
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isLoading
                  ? editId
                    ? 'Updating...'
                    : 'Saving...'
                  : `${editId ? 'Update' : 'Save'} Notification`}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            {editId && (
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Delete Notification
              </button>
            )}
          </div>
        </form>

        {/* COLUMN 2: LIVE NOTIFICATION PREVIEW */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Live Card Preview
            </span>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
              {formData.recipient_type || 'student'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-600">
                {formData.notification_type || 'General'}
              </span>
              <span className="text-[10px] text-slate-400">Just now</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              {formData.title || 'Notification Title Preview'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {formData.message ||
                'Your notification message will appear here as you type.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function NotificationForm() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading notification form...
        </div>
      }
    >
      <NotificationFormContent />
    </Suspense>
  );
}
