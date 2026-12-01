'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';

// --- TypeScript Interfaces ---
export interface NotificationItem {
  id: string;
  recipient_id?: string;
  recipient_type?: string;
  title: string;
  message: string;
  notification_type: 'assignment' | 'grade' | 'announcement' | 'attendance' | 'academic' | 'finance' | string;
  is_read: boolean;
  created_at: string;
}

type FilterTab = 'all' | 'unread' | 'academic' | 'finance';

const STORAGE_KEY = '@notification_v1_data';

export default function NotificationContainer() {
  const params = useParams<{ id?: string }>();
  const routeId = params?.id ? decodeURIComponent(params.id) : '';

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Load existing notifications from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedNotification = localStorage.getItem(STORAGE_KEY);
      if (storedNotification) {
        const parsedNotification: NotificationItem[] = JSON.parse(storedNotification);
        setNotifications(parsedNotification);
      }
    } catch (error) {
      console.error('Failed to parse notifications from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Helper to save current state to localStorage
  const saveToStorage = (updatedNotification: NotificationItem[]) => {
    setNotifications(updatedNotification);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotification));
  };

  // Helper function to dynamically map visual icons to notification types
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'assignment':
      case 'academic':
        return (
          <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
            <Image
              src="/images/bookopen.png"
              alt="Academic icon"
              width={24}
              height={24}
              className="w-6 h-6 object-contain"
            />
          </div>
        );
      case 'grade':
      case 'finance':
        return (
          <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl">
            <Image
              src="/images/file-text.png"
              alt="Document icon"
              width={24}
              height={24}
              className="w-6 h-6 object-contain"
            />
          </div>
        );
      case 'announcement':
        return (
          <div className="p-2.5 bg-purple-100 text-purple-600 rounded-xl">
            <Image
              src="/images/bell.png"
              alt="Announcement icon"
              width={24}
              height={24}
              className="w-6 h-6 object-contain"
            />
          </div>
        );
      default:
        return (
          <div className="p-2.5 bg-amber-100 text-amber-600 rounded-xl">
            <Image
              src="/images/user.png"
              alt="General icon"
              width={24}
              height={24}
              className="w-6 h-6 object-contain"
            />
          </div>
        );
    }
  };

  // Mark a single notification as read
  const markAsRead = (notificationId: string) => {
    const updatedNotification = notifications.map((notification) =>
      notification.id === notificationId
        ? { ...notification, is_read: true }
        : notification
    );

    saveToStorage(updatedNotification);
    setToastMessage('Notification marked as read.');
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    const updatedNotification = notifications.map((notification) => ({
      ...notification,
      is_read: true,
    }));

    saveToStorage(updatedNotification);
    setToastMessage('All notifications marked as read.');
  };

  // Filter pipeline combining route ID (if present), active pill tab, and quick search input
  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const matchesRouteId = routeId
        ? n.id.toLowerCase().includes(routeId.toLowerCase())
        : true;

      const query = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !query ||
        n.title?.toLowerCase().includes(query) ||
        n.message?.toLowerCase().includes(query) ||
        n.notification_type?.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === 'all'
          ? true
          : activeFilter === 'unread'
          ? !n.is_read
          : n.notification_type?.toLowerCase() === activeFilter;

      return matchesRouteId && matchesSearch && matchesFilter;
    });
  }, [notifications, routeId, searchTerm, activeFilter]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'All Updates' },
    { id: 'unread', label: `Unread (${unreadCount})` },
    { id: 'academic', label: 'Academic' },
    { id: 'finance', label: 'Finance' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8 font-sans relative">
      {/* Custom Toast Banner */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <p className="text-sm font-medium">{toastMessage}</p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white text-xs ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header Block */}
        <div className="p-6 border-b border-slate-100 sm:flex sm:items-center sm:justify-between bg-white">
          <div className="flex items-center space-x-3">
            <div className="relative p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Image
                src="/images/bell.png"
                alt="Notifications bell"
                width={40}
                height={40}
                className="w-10 h-10 object-contain"
              />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Notifications
              </h1>
              <p className="text-sm text-slate-500">
                Manage your school updates and academic alerts
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="mt-4 sm:mt-0 flex items-center space-x-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Image
              src="/images/check-square.png"
              alt="Mark all read"
              width={24}
              height={24}
              className="w-6 h-6 object-contain"
            />
            <span>Mark all as read</span>
          </button>
        </div>

        {/* Filters and Utilities Layout */}
        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Custom Pill Filter Segment */}
          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  activeFilter === tab.id
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Search Anchor */}
          <div className="relative w-full md:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Image
                src="/images/search.png"
                alt="Search icon"
                width={16}
                height={16}
                className="w-4 h-4 object-contain"
              />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search notifications..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Dynamic Card List Container */}
        <div className="divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-12 text-center text-xs font-medium text-slate-400">
              Loading notifications...
            </div>
          ) : filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-5 flex items-start space-x-4 transition-colors relative group ${
                  !notification.is_read
                    ? 'bg-indigo-50/30 hover:bg-indigo-50/50'
                    : 'hover:bg-slate-50/60'
                }`}
              >
                {/* Active Unread Left Border Visual Cue */}
                {!notification.is_read && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600" />
                )}

                {/* Categorized Type Icon */}
                <div className="shrink-0">
                  {getNotificationIcon(notification.notification_type)}
                </div>

                {/* Main Content Payload Stack */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h2
                      className={`text-sm font-semibold truncate ${
                        !notification.is_read
                          ? 'text-slate-900'
                          : 'text-slate-700'
                      }`}
                    >
                      {notification.title}
                    </h2>
                    <span className="text-xs text-slate-400 whitespace-nowrap ml-2">
                      {notification.created_at}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed pr-6">
                    {notification.message}
                  </p>
                </div>

                {/* Inline Interaction Triggers */}
                {!notification.is_read && (
                  <div className="shrink-0 self-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => markAsRead(notification.id)}
                      title="Mark as read"
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Image
                        src="/images/check-circle.png"
                        alt="Mark as read"
                        width={28}
                        height={28}
                        className="w-7 h-7 opacity-70 hover:opacity-100 object-contain"
                      />
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            /* Empty State Container */
            <div className="p-12 text-center">
              <div className="inline-flex p-4 bg-slate-100 text-slate-400 rounded-2xl mb-3">
                <Image
                  src="/images/bell.png"
                  alt="Empty notifications"
                  width={40}
                  height={40}
                  className="w-10 h-10 opacity-60 object-contain"
                />
              </div>
              <h3 className="text-sm font-semibold text-slate-700">
                All caught up!
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                No notifications found matching your selection.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
