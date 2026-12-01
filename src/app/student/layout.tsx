'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface NavItem {
  href: string;
  label: string;
}

interface StudentLayoutProps {
  children: React.ReactNode;
}

interface StoredStudent {
  id?: string;
  studentId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  avatar?: string;
}

interface StoredNotification {
  id: string;
  recipient_type?: string;
  is_read?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/student/dashboard', label: 'Dashboard' },
  { href: '/student/subjects', label: 'Subjects' },
  { href: '/student/report', label: 'Report Card' },
];

const NOTIFICATION_STORAGE_KEY = '@notification_v1_data';

function StudentLayoutContent({ children }: StudentLayoutProps) {
  const { users: user, setUser } = useAuth();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const pathname = usePathname();

  // Close mobile sidebar automatically whenever the route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Sync student profile and unread notification badge from localStorage
  useEffect(() => {
    const syncLayoutState = () => {
      try {       

        if (!user) {
          router.push('/');
        } 

        if (user && user?.type !== 'student') {
          router.push('/');
        } 

        const notifRaw = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
        if (notifRaw) {
          const parsedNotifs: StoredNotification[] = JSON.parse(notifRaw);
          if (Array.isArray(parsedNotifs)) {
            const unread = parsedNotifs.filter(
              (n) =>
                !n.is_read &&
                (!n.recipient_type ||
                  n.recipient_type.toLowerCase() === 'student' ||
                  n.recipient_type.toLowerCase() === 'all')
            ).length;
            setUnreadCount(unread);
          }
        }
      } catch (error) {
        console.error('Failed to sync student layout state:', error);
      }
    };

    syncLayoutState();
    window.addEventListener('storage', syncLayoutState);
    return () => window.removeEventListener('storage', syncLayoutState);
  }, [pathname]);

  // Check if a navigation link is currently active
  const isActiveRoute = (href: string): boolean => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Shared active styles helper for navigation links
  const getNavClass = (href: string): string =>
    `flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
      isActiveRoute(href)
        ? 'bg-slate-900 text-white font-semibold shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="flex h-screen w-screen bg-slate-50 font-sans text-slate-700 overflow-hidden">
      {/* 1. DESKTOP SIDEBAR (Visible on md screens and up) */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-white border-r border-slate-100 h-full flex-shrink-0">
        {/* Brand/Header Space */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-50">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-rose-500" />
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <div className="w-3 h-3 rounded-full bg-sky-500" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Student Portal
          </span>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={getNavClass(link.href)}
            >
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>

        {/* Desktop Profile / Footer bar */}
        <div className="p-4 border-t border-slate-50 flex items-center justify-between">
          <Link
            href="/student/settings"
            className="flex items-center space-x-3 group"
          >
            <Image
              src='/images/user.png'
              alt="Profile"
              width={36}
              height={36}
              className="w-9 h-9 rounded-full border border-slate-200 object-cover group-hover:ring-2 group-hover:ring-slate-200 transition-all"
            />
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-800 leading-tight">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-slate-400">View Settings</p>
            </div>
          </Link>

          <Link
            href="/student/notifications"
            aria-label="Notifications"
            className="relative p-2 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-50"
          >
            <Image
              src="/images/bell.png"
              alt="Alert thumbnail"
              width={20}
              height={20}
              className="w-5 h-5"
            />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-rose-500 text-white min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>
        </div>
      </aside>

      {/* 2. MOBILE SIDEBAR DRAWER OVERLAY (Slides in on mobile) */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${
          isMobileMenuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Dark backdrop overlay */}
        <div
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Drawer Content */}
        <div
          className={`absolute top-0 left-0 w-72 h-full bg-white shadow-xl flex flex-col transition-transform duration-300 ease-out transform ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <span className="text-sm font-bold text-slate-800">Menu</span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 -mr-2 rounded-md text-slate-400 hover:text-slate-600"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={getNavClass(link.href)}
              >
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <Link
              href="/student/settings"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center space-x-3"
            >
              <Image
                src='/images/user.png'
                alt="Profile"
                width={36}
                height={36}
                className="w-9 h-9 rounded-full border border-slate-200 object-cover"
              />
              <span className="text-sm font-medium text-slate-700">
                {user?.firstName} {user?.lastName}
              </span>
            </Link>
            <Link
              href="/student/notifications"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Notifications"
              className="relative p-2 text-slate-500"
            >
              <Image
                src="/images/bell.png"
                alt="Alert thumbnail"
                width={20}
                height={20}
                className="w-5 h-5"
              />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-rose-500 text-white min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* 3. MAIN WORKSPACE AREA */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* MOBILE TOP NAVBAR (Only visible on mobile/tablet) */}
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-100 md:hidden flex-shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md focus:outline-none"
            aria-label="Open menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <div className="flex items-center space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-sky-500" />
          </div>

          <Link
            href="/student/notifications"
            aria-label="Notifications"
            className="relative p-2 text-slate-600"
          >
            <Image
              src="/images/bell.png"
              alt="Alert thumbnail"
              width={20}
              height={20}
              className="w-5 h-5"
            />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-rose-500 text-white min-w-[14px] h-3.5 px-1 rounded-full text-[9px] font-bold flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>
        </header>

        {/* DYNAMIC SUB-PAGE OUTLET CONTAINER */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-20 text-sm font-medium text-slate-400">
                Loading student view...
              </div>
            }
          >
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function StudentLayout({ children }: StudentLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-400">
          Loading student portal...
        </div>
      }
    >
      <StudentLayoutContent>{children}</StudentLayoutContent>
    </Suspense>
  );
}
