'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { logout } from '@/helpers/auth';

interface SidebarItem {
  name: string;
  icon: string;
  href: string;
}

interface TeacherLayoutProps {
  children: React.ReactNode;
}

interface TeacherUser {
  id?: string;
  teacherId?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  status?: string;
  avatar?: string;
}

interface NotificationItem {
  id: string;
  recipient_type?: string;
  is_read?: boolean;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { name: 'Dashboard', icon: '/images/layout.png', href: '/teacher/dashboard' },
  { name: 'My students', icon: '/images/users.png', href: '/teacher/students' },
  { name: 'My Subjects', icon: '/images/library.png', href: '/teacher/subjects' },
  { name: 'Assignments', icon: '/images/bookopen.png', href: '/teacher/assignments' },
];

const TEACHER_STORAGE_KEY = '@teacher_v1_data';
const SESSION_STORAGE_KEY = '@current_user_v1';
const NOTIFICATION_STORAGE_KEY = '@notification_v1_data';

function TeacherLayoutContent({ children }: TeacherLayoutProps) {
  const { users: user, setUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Close mobile sidebar automatically whenever the route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Sync teacher profile and unread notification count from localStorage
  useEffect(() => {
    const syncLayoutData = () => {
      try {     

        if (!user) {
          router.push('/');
        } 

        if (user && user?.type !== 'teacher') {
          router.push('/');
        } 

        const storedNotifications = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
        if (storedNotifications) {
          const parsedNotifications: NotificationItem[] = JSON.parse(storedNotifications);
          if (Array.isArray(parsedNotifications)) {
            const unread = parsedNotifications.filter(
              (n) =>
                !n.is_read &&
                (!n.recipient_type ||
                  n.recipient_type === 'teacher' ||
                  n.recipient_type === 'all')
            ).length;
            setUnreadCount(unread);
          }
        }
      } catch (error) {
        console.error('Failed to sync teacher layout data:', error);
      }
    };

    syncLayoutData();
    window.addEventListener('storage', syncLayoutData);
    return () => window.removeEventListener('storage', syncLayoutData);
  }, [pathname]);

  // const handleLogout = () => {
  //   localStorage.removeItem(SESSION_STORAGE_KEY);
  //   setIsOpen(false);
  //   router.push('/');
  // };

  
  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.preventDefault();
    if (window.confirm('Are you sure you want to logout?')) {
      logout(setUser);
      setIsOpen(false);
      router.push('/');
    }
  };

  const renderNavLinks = () => (
    <nav className="space-y-1">
      {SIDEBAR_ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => setIsOpen(false)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-100'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <Image
                src={item.icon}
                alt={`${item.name} icon`}
                width={16}
                height={16}
                className={`w-4 h-4 ${
                  isActive
                    ? 'invert brightness-200'
                    : 'brightness-0 opacity-60'
                }`}
              />
              <span
                className={`font-bold ${
                  isActive ? 'text-white' : 'text-slate-500'
                }`}
              >
                {item.name}
              </span>
            </div>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-700 overflow-hidden">
      {/* MOBILE DRAWER SIDEBAR CONTAINER */}
      <div
        className={`fixed inset-0 z-40 md:hidden ${
          isOpen ? 'block' : 'pointer-events-none'
        }`}
      >
        {/* Dark Background Overlay */}
        <div
          onClick={() => setIsOpen(false)}
          className={`absolute inset-0 bg-slate-900/40 transition-opacity duration-300 ease-out ${
            isOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Drawer Panel */}
        <aside
          className={`absolute top-0 bottom-0 left-0 w-64 bg-white p-4 flex flex-col justify-between border-r border-slate-100 shadow-xl transition-transform duration-300 ease-out ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            {/* Logo and Close Button Area */}
            <div className="flex items-center justify-between mb-4">
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-2 py-4 text-left"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-cyan-100">
                  Alexa
                </div>
                <div>
                  <h1 className="font-bold text-md text-slate-800 leading-tight">
                    Hills SCHOOL
                  </h1>
                  <p className="text-[10px] text-slate-400">Teacher Portal</p>
                </div>
              </Link>

              {/* Close Button */}
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {renderNavLinks()}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </aside>
      </div>

      {/* DESKTOP SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-white border-r border-slate-100 flex-col justify-between p-4 hidden md:flex shrink-0">
        <div>
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 px-2 py-4 mb-4 text-left w-full"
          >
            <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-cyan-100">
              Alexa
            </div>
            <div>
              <h1 className="font-bold text-lg text-slate-800 leading-tight">
                Hills SCHOOL
              </h1>
              <p className="text-xs text-slate-400">Teacher Dashboard</p>
            </div>
          </Link>

          {renderNavLinks()}
        </div>

        <div className="pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col overflow-y-auto min-w-0">
        {/* TOP NAVBAR */}
        <header className="bg-white border-b border-slate-100 px-4 md:px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          {/* Mobile Hamburger Menu Trigger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setIsOpen(true)}
              className="p-2 -ml-2 text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-50 md:hidden"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <div className="hidden md:flex items-center gap-4 w-96 px-3 py-2">
              {/* Optional Search Component Placeholder */}
            </div>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <Link
                href="/teacher/notifications"
                aria-label="Notifications"
                className="p-2 text-slate-400 hover:text-slate-600 relative"
              >
                <Image
                  src="/images/bell.png"
                  alt="Notifications"
                  width={16}
                  height={16}
                  className="w-4 h-4"
                />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-pink-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Profile */}
            <Link
              href="/teacher/settings"
              className="flex items-center gap-3 border-l border-slate-100 pl-4 md:pl-6 text-left"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-slate-400 capitalize">
                  {user?.type}
                </p>
              </div>
              <Image
                src='/images/user.png'
                alt="Profile"
                width={36}
                height={36}
                className="w-9 h-9 rounded-full object-cover border border-slate-100 shadow-sm"
              />
            </Link>
          </div>
        </header>

        {/* Dynamic Content Window */}
        <div className="p-4 md:p-6 flex-1">
          <Suspense
            fallback={
              <div className="p-6 text-sm text-slate-400 font-medium">
                Loading page content...
              </div>
            }
          >
            {children}
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default function TeacherLayout({ children }: TeacherLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-50 text-sm text-slate-400">
          Loading teacher portal...
        </div>
      }
    >
      <TeacherLayoutContent>{children}</TeacherLayoutContent>
    </Suspense>
  );
}
