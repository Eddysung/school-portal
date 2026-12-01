'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

// --- TypeScript Interfaces ---
export interface NotificationItem {
  id: string;
  recipient_id?: string;
  recipient_type: string;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

interface DeleteModalState {
  isOpen: boolean;
  id: string;
  title: string;
}

interface ToastState {
  message: string;
  type: 'success' | 'info' | 'error';
}

const STORAGE_KEY = '@notification_v1_data';

// Mock Data fallback if localStorage is empty
const initialNotifications: NotificationItem[] = [
  {
    id: 'n1',
    recipient_id: 's101',
    recipient_type: 'student',
    title: 'New Assignment Posted',
    message:
      "Mr. Davis posted 'Calculus Homework 4' in AP Mathematics. Due Friday at 11:59 PM.",
    notification_type: 'assignment',
    is_read: false,
    created_at: '10 mins ago',
  },
  {
    id: 'n2',
    recipient_id: 's101',
    recipient_type: 'student',
    title: 'Report Card Grade Published',
    message:
      'Your final grade for Chemistry Lab has been finalized and posted to your portal.',
    notification_type: 'grade',
    is_read: false,
    created_at: '2 hours ago',
  },
  {
    id: 'n3',
    recipient_id: 's101',
    recipient_type: 'student',
    title: "Principal's Weekly Announcement",
    message:
      'Reminder: School will be closed this coming Thursday for the annual teacher development symposium.',
    notification_type: 'announcement',
    is_read: true,
    created_at: '1 day ago',
  },
  {
    id: 'n4',
    recipient_id: 's101',
    recipient_type: 'student',
    title: 'Absence Logged',
    message:
      'An unexcused morning attendance absence was logged for October 19, 2026. Please submit a parent note.',
    notification_type: 'attendance',
    is_read: true,
    created_at: '2 days ago',
  },
  {
    id: 'n5',
    recipient_id: 's101',
    recipient_type: 'student',
    title: 'Absence Logged 3',
    message:
      'An unexcused morning attendance absence was logged for October 19, 2026. Please submit a parent note.',
    notification_type: 'attendance',
    is_read: true,
    created_at: '1 days ago',
  },
];

export default function NotificationRoster() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Filtering / Search States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Read' | 'Unread'>('All');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [deleteModal, setDeleteModal] = useState<DeleteModalState | null>(null);

  // Load existing notifications from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedNotifications = localStorage.getItem(STORAGE_KEY);
      if (storedNotifications) {
        setNotifications(JSON.parse(storedNotifications));
      } else {
        setNotifications([]);
      }
    } catch (error) {
      console.error('Failed to parse notifications from localStorage:', error);
      setToast({ message: 'Error loading notifications.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-dismiss toast after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedNotifications: NotificationItem[]) => {
    setNotifications(updatedNotifications);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotifications));
  };

  // Extract unique notification types dynamically for filter dropdown
  const notificationTypes = useMemo(() => {
    const types = new Set<string>();
    notifications.forEach((n) => {
      if (n.notification_type) types.add(n.notification_type.toLowerCase());
    });
    return ['all', ...Array.from(types)];
  }, [notifications]);

  // Combined Search, Status & Type Filter Pipeline
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        (notification.recipient_type || '').toLowerCase().includes(query) ||
        (notification.title || '').toLowerCase().includes(query) ||
        (notification.message || '').toLowerCase().includes(query) ||
        (notification.notification_type || '').toLowerCase().includes(query);

      const matchesStatus =
        selectedStatus === 'All' ||
        (selectedStatus === 'Read' && notification.is_read) ||
        (selectedStatus === 'Unread' && !notification.is_read);

      const matchesType =
        activeFilter === 'all' ||
        (notification.notification_type || '').toLowerCase() === activeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [notifications, searchTerm, selectedStatus, activeFilter]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredNotifications.length / itemsPerPage));
  const paginatedNotifications = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredNotifications.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredNotifications, currentPage]);

  // Helper function to dynamically map visual icons to notification types
  const getNotificationIcon = (type: string) => {
    switch ((type || '').toLowerCase()) {
      case 'assignment':
      case 'academic':
        return (
          <div className="p-2 bg-blue-100 text-blue-600 rounded-xl shrink-0">
            <Image
              src="/images/bookopen.png"
              alt="Assignment icon"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
          </div>
        );
      case 'grade':
      case 'finance':
        return (
          <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl shrink-0">
            <Image
              src="/images/file-text.png"
              alt="Grade icon"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
          </div>
        );
      case 'announcement':
      case 'general':
        return (
          <div className="p-2 bg-purple-100 text-purple-600 rounded-xl shrink-0">
            <Image
              src="/images/bell.png"
              alt="Announcement icon"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
          </div>
        );
      default:
        return (
          <div className="p-2 bg-amber-100 text-amber-600 rounded-xl shrink-0">
            <Image
              src="/images/user.png"
              alt="Notification icon"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
          </div>
        );
    }
  };

  // Toggle Read/Unread Status
  const handleToggleReadStatus = (id: string) => {
    const updated = notifications.map((n) =>
      n.id === id ? { ...n, is_read: !n.is_read } : n
    );
    saveToStorage(updated);
    setActiveMenuId(null);
    setToast({ message: 'Notification status updated.', type: 'info' });
  };

  // Open Delete Confirmation Modal
  const openDeleteModal = (notification: NotificationItem) => {
    setActiveMenuId(null);
    setDeleteModal({
      isOpen: true,
      id: notification.id,
      title: notification.title,
    });
  };

  // Confirm Delete Action
  const handleConfirmDelete = () => {
    if (!deleteModal) return;
    const filtered = notifications.filter((n) => n.id !== deleteModal.id);
    saveToStorage(filtered);
    setDeleteModal(null);
    setToast({ message: 'Notification deleted successfully.', type: 'success' });
  };

  // Export CSV Data
  const handleExportCSV = () => {
    if (filteredNotifications.length === 0) {
      setToast({ message: 'No notifications available to export.', type: 'error' });
      return;
    }

    const headers = ['ID', 'Recipient Type', 'Title', 'Message', 'Type', 'Date Posted', 'Status'];
    const rows = filteredNotifications.map((n) => [
      n.id,
      n.recipient_type,
      `"${(n.title || '').replace(/"/g, '""')}"`,
      `"${(n.message || '').replace(/"/g, '""')}"`,
      n.notification_type,
      `"${(n.created_at || '').replace(/"/g, '""')}"`,
      n.is_read ? 'Read' : 'Unread',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'notifications_roster.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToast({ message: 'Directory exported to CSV.', type: 'success' });
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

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
            className="text-slate-400 hover:text-white text-xs ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteModal && deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Delete Notification?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-bold text-slate-900">
                &ldquo;{deleteModal.title}&rdquo;
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition cursor-pointer"
              >
                Delete Notification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIRECTORY MASTER HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-600 text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
              Registry Core
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Notifications ({unreadCount} unread)
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Notifications Roster Directory
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <Image
              src="/images/download.png"
              alt="Download icon"
              width={20}
              height={20}
              className="w-5 h-5 object-contain"
            />
            Export Directory Data
          </button>

          <button
            type="button"
            onClick={() => router.push('/admin/notification-form')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            + Create Notification
          </button>
        </div>
      </div>

      {/* FILTER & CONTROL PANEL TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Search Input Field Layout */}
        <div className="relative w-full lg:w-80">
          <Image
            src="/images/search.png"
            alt="Search icon"
            width={16}
            height={16}
            className="w-4 h-4 absolute left-3 top-2.5 object-contain"
          />
          <input
            type="text"
            placeholder="Search recipient, title, or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition font-medium"
          />
        </div>

        {/* Dynamic Select Matrix Filters */}
        <div className="flex flex-wrap items-center justify-end gap-3 w-full lg:w-auto">
          {/* Type Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <Image
              src="/images/filter.png"
              alt="Filter icon"
              width={14}
              height={14}
              className="w-3.5 h-3.5 object-contain"
            />
            <span className="text-xs font-semibold text-slate-500">Type:</span>
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer capitalize"
            >
              {notificationTypes.map((type) => (
                <option key={type} value={type} className="capitalize">
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Read Status Pills */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(['All', 'Unread', 'Read'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedStatus === status
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CORE SPREADSHEET TABLE GRID CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider bg-slate-50/40">
                <th className="py-3.5 pl-4">Recipient Type</th>
                <th className="py-3.5 pl-4">Title</th>
                <th className="py-3.5">Message</th>
                <th className="py-3.5">Notification Type</th>
                <th className="py-3.5">Date Posted</th>
                <th className="py-3.5">Status</th>
                <th className="py-3.5 pr-4 text-center w-12">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {!isLoading && paginatedNotifications.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-400 font-medium bg-slate-50/10"
                  >
                    <Image
                      src="/images/bell.png"
                      alt="No notifications"
                      width={56}
                      height={56}
                      className="w-14 h-14 mx-auto mb-2 object-contain opacity-60"
                    />
                    No notifications matching active filter criteria found.
                  </td>
                </tr>
              ) : (
                paginatedNotifications.map((notification) => (
                  <tr
                    key={notification.id}
                    className="hover:bg-slate-50/40 transition"
                  >
                    {/* Recipient Type */}
                    <td className="py-3 pl-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        {getNotificationIcon(notification.notification_type)}
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[11px] capitalize">
                          {notification.recipient_type || 'General'}
                        </span>
                      </div>
                    </td>

                    {/* Title */}
                    <td className="py-3 pl-4 font-bold text-slate-800 capitalize">
                      {notification.title}
                    </td>

                    {/* Message */}
                    <td className="py-3 text-slate-600 max-w-xs truncate">
                      {notification.message}
                    </td>

                    {/* Notification Type */}
                    <td className="py-3 text-slate-600 font-semibold capitalize">
                      {notification.notification_type || 'General'}
                    </td>

                    {/* Date Posted */}
                    <td className="py-3 text-slate-400 font-normal whitespace-nowrap">
                      {notification.created_at}
                    </td>

                    {/* Multi-state Status Badge */}
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleReadStatus(notification.id)}
                        title="Click to toggle Read/Unread status"
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 cursor-pointer transition ${
                          notification.is_read
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            notification.is_read ? 'bg-emerald-500' : 'bg-amber-600'
                          }`}
                        />
                        {notification.is_read ? 'Read' : 'Unread'}
                      </button>
                    </td>

                    {/* Action Options Dropdown */}
                    <td className="py-3 text-center pr-4 relative">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMenuId(
                            activeMenuId === notification.id ? null : notification.id
                          )
                        }
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition cursor-pointer"
                      >
                        <Image
                          src="/images/more-vertical.png"
                          alt="More actions"
                          width={24}
                          height={24}
                          className="w-6 h-6 object-contain"
                        />
                      </button>

                      {/* Floating Action Menu Drawer */}
                      {activeMenuId === notification.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveMenuId(null)}
                          />
                          <div className="absolute right-6 top-8 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-40 text-left z-20">
                            <button
                              type="button"
                              onClick={() =>
                                router.push(
                                  `/admin/notification-detail/${notification.id}`
                                )
                              }
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-semibold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/eye.png"
                                alt="View"
                                width={16}
                                height={16}
                                className="w-4 h-4 object-contain"
                              />
                              View Notification
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                router.push(
                                  `/admin/notification-form?editId=${notification.id}`
                                )
                              }
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-2 font-semibold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/type-code.png"
                                alt="Edit"
                                width={16}
                                height={16}
                                className="w-4 h-4 object-contain"
                              />
                              Modify Fields
                            </button>

                            <hr className="border-slate-100 my-1" />

                            <button
                              type="button"
                              onClick={() => openDeleteModal(notification)}
                              className="w-full px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 font-bold text-[11px] cursor-pointer"
                            >
                              <Image
                                src="/images/trash.png"
                                alt="Delete"
                                width={16}
                                height={16}
                                className="w-4 h-4 object-contain"
                              />
                              Delete Notification
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION GRID FOOTER */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-slate-500 bg-slate-50/50">
          <span className="text-[11px] font-medium">
            Showing{' '}
            <strong className="text-slate-800">
              {paginatedNotifications.length}
            </strong>{' '}
            of{' '}
            <strong className="text-slate-800">
              {filteredNotifications.length}
            </strong>{' '}
            filtered ({notifications.length} total) Notifications
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-600 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Image
                src="/images/back.png"
                alt="Previous page"
                width={18}
                height={18}
                className="w-4 h-4 object-contain"
              />
            </button>

            <span className="text-[11px] font-bold text-slate-700 px-2">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-600 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Image
                src="/images/forward.png"
                alt="Next page"
                width={18}
                height={18}
                className="w-4 h-4 object-contain"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
