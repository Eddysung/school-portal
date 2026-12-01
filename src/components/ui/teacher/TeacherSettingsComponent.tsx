'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import Image from 'next/image';

// --- Exact TeacherAccount Interface ---
export interface TeacherAccount {
  id: string;
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinedDate: string;
  password: string;
  status: string;
}

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

// Update these keys if your app uses different storage keys for teachers
const TEACHER_STORAGE_KEY = '@teachers_v1_data';
const SESSION_STORAGE_KEY = '@current_teacher_v1';

const DEFAULT_AVATAR = '/images/default-avatar.png';
const RESET_AVATAR = '/images/reset-avatar.png';
const MAX_FILE_SIZE_BYTES = 800 * 1024; // 800KB

export default function TeacherSettingsComponent() {
  const [currentUser, setCurrentUser] = useState<TeacherAccount | null>(null);
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confPassword, setConfPassword] = useState<string>('');
  const [image, setImage] = useState<string>(DEFAULT_AVATAR);

  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Load current teacher profile from localStorage on client mount
  useEffect(() => {
    try {
      const storedSession = localStorage.getItem(SESSION_STORAGE_KEY);
      const storedTeachers = localStorage.getItem(TEACHER_STORAGE_KEY);
      const teachersList: TeacherAccount[] = storedTeachers
        ? JSON.parse(storedTeachers)
        : [];

      let activeTeacher: TeacherAccount | null = null;

      if (storedSession) {
        const parsedSession: TeacherAccount = JSON.parse(storedSession);
        activeTeacher =
          teachersList.find(
            (t) =>
              t.id === parsedSession.id ||
              t.teacherId === parsedSession.teacherId ||
              t.email === parsedSession.email
          ) || parsedSession;
      } else if (teachersList.length > 0) {
        activeTeacher = teachersList[0];
      }

      if (activeTeacher) {
        setCurrentUser(activeTeacher);
        setFirstName(activeTeacher.firstName || '');
        setLastName(activeTeacher.lastName || '');
        setEmail(activeTeacher.email || '');
        setPhone(activeTeacher.phone || '');
      }
    } catch (err) {
      console.error('Failed to load teacher profile:', err);
    }
  }, []);

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Handle Image Upload with 800KB validation
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid JPG, GIF, or PNG image.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Image exceeds the 800KB maximum size limit.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
        setToast({
          type: 'success',
          message: 'Profile photo preview updated!',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Save Teacher Profile & Password Changes
  const handleSaveProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !phone.trim()
    ) {
      setError('First name, last name, email, and phone number are required.');
      return;
    }

    if (!currentUser && !password) {
      setError('Password is required when creating a new teacher profile.');
      return;
    }

    if (password && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);

    try {
      const storedTeachers = localStorage.getItem(TEACHER_STORAGE_KEY);
      const teachersList: TeacherAccount[] = storedTeachers
        ? JSON.parse(storedTeachers)
        : [];

      // Prevent duplicate emails across teacher accounts
      const emailExists = teachersList.some(
        (t) =>
          t.email.toLowerCase() === email.trim().toLowerCase() &&
          t.id !== currentUser?.id
      );

      if (emailExists) {
        setError('Another teacher account is already using this email address.');
        setLoading(false);
        return;
      }

      const updatedProfile: TeacherAccount = {
        id: currentUser?.id || Date.now().toString(),
        teacherId:
          currentUser?.teacherId ||
          `TEACH-${Math.floor(1000 + Math.random() * 9000)}`,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        joinedDate:
          currentUser?.joinedDate ||
          new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
        password: password ? password : currentUser?.password || '',
        status: currentUser?.status || 'active',
      };

      const existsIndex = teachersList.findIndex(
        (t) =>
          t.id === updatedProfile.id ||
          t.teacherId === updatedProfile.teacherId
      );

      let updatedTeachers: TeacherAccount[];
      if (existsIndex > -1) {
        updatedTeachers = teachersList.map((item, idx) =>
          idx === existsIndex ? updatedProfile : item
        );
      } else {
        updatedTeachers = [...teachersList, updatedProfile];
      }

      localStorage.setItem(
        TEACHER_STORAGE_KEY,
        JSON.stringify(updatedTeachers)
      );
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(updatedProfile)
      );

      setCurrentUser(updatedProfile);
      setPassword('');
      setConfPassword('');
      setToast({
        type: 'success',
        message: 'Teacher profile settings saved successfully!',
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update profile.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 sm:px-6 lg:px-8 py-10 relative font-sans">
      {/* Custom Tailwind Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              toast.type === 'success' ? 'bg-emerald-400' : 'bg-rose-400'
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

      <div className="max-w-lg w-full space-y-6 bg-white p-8 rounded-2xl shadow-md border border-slate-100">
        {/* Header & Account Metadata */}
        <div className="text-center border-b border-slate-100 pb-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            Edit Teacher Profile
          </h2>
          {currentUser && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                {currentUser.teacherId}
              </span>
              <span>•</span>
              <span className="capitalize font-semibold text-indigo-600">
                Teacher
              </span>
              <span>•</span>
              <span
                className={`capitalize font-semibold ${
                  currentUser.status.toLowerCase() === 'active'
                    ? 'text-emerald-600'
                    : 'text-amber-600'
                }`}
              >
                {currentUser.status}
              </span>
              {currentUser.joinedDate && (
                <>
                  <span>•</span>
                  <span>Joined {currentUser.joinedDate}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md text-sm text-red-700">
            <div className="flex items-center">
              <span className="mr-2">⚠️</span>
              <p className="font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Avatar Upload Section */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pt-1">
          <div className="relative group shrink-0">
            <Image
              src={image}
              alt="Teacher Avatar"
              width={96}
              height={96}
              unoptimized={image.startsWith('data:')}
              className="w-24 h-24 rounded-full object-cover border-2 border-white shadow-md ring-4 ring-slate-100"
            />
            <label
              htmlFor="avatar-upload"
              className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-xs font-bold"
            >
              Change
            </label>
            <input
              type="file"
              id="avatar-upload"
              accept="image/png, image/jpeg, image/gif"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div className="text-center sm:text-left space-y-2">
            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              <label
                htmlFor="avatar-upload"
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm cursor-pointer inline-flex items-center gap-2"
              >
                Upload new photo
              </label>
              <button
                type="button"
                onClick={() => {
                  setImage(RESET_AVATAR);
                  setError('');
                }}
                className="px-4 py-2 text-slate-500 rounded-lg text-sm font-medium hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>
            <p className="text-xs text-slate-400">
              JPG, GIF or PNG. Max size of 800KB
            </p>
          </div>
        </div>

        {/* Form Container */}
        <form className="space-y-4" onSubmit={handleSaveProfile}>
          {/* First & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="first-name"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                First Name
              </label>
              <input
                id="first-name"
                name="firstName"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                placeholder="First name"
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="last-name"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Last Name
              </label>
              <input
                id="last-name"
                name="lastName"
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                placeholder="Last name"
                disabled={loading}
              />
            </div>
          </div>

          {/* Email & Phone Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                placeholder="teacher@school.edu"
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                placeholder="+234 800 000 0000"
                disabled={loading}
              />
            </div>
          </div>

          {/* New Password Field */}
          <div>
            <label
              htmlFor="new-password"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              New Password{' '}
              <span className="text-xs font-normal text-slate-400">
                (leave blank to keep current)
              </span>
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          {/* Confirm Password Field */}
          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Confirm Password
            </label>
            <input
              id="confirm-password"
              name="confPassword"
              type="password"
              autoComplete="new-password"
              value={confPassword}
              onChange={(e) => setConfPassword(e.target.value)}
              className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          {/* Submit Action Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all cursor-pointer ${
                loading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Saving Changes...
                </div>
              ) : (
                'Save Profile Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
