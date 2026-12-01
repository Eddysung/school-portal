'use client';

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import Image from 'next/image';

// --- TypeScript Interface matching your exact Student schema ---
export interface StudentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  studentId: string;
  grade: string;
  gender: 'male' | 'female' | string;
  joinedDate: string;
  password: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  status: string;
  avatar?: string;
}

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

const STUDENT_STORAGE_KEY = '@student_v1_data';
const SESSION_STORAGE_KEY = '@current_student_v1';
const DEFAULT_AVATAR = '/images/default-avatar.png';
const RESET_AVATAR = '/images/reset-avatar.png';
const MAX_FILE_SIZE_BYTES = 800 * 1024; // 800KB

export default function SettingsComponent() {
  const [currentUser, setCurrentUser] = useState<StudentUser | null>(null);

  // Student Fields
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [dateOfBirth, setDateOfBirth] = useState<string>('');
  const [grade, setGrade] = useState<string>('');
  const [gender, setGender] = useState<string>('male');
  const [image, setImage] = useState<string>(DEFAULT_AVATAR);

  // Guardian Fields
  const [guardianName, setGuardianName] = useState<string>('');
  const [guardianEmail, setGuardianEmail] = useState<string>('');
  const [guardianPhone, setGuardianPhone] = useState<string>('');

  // Security Fields
  const [password, setPassword] = useState<string>('');
  const [confPassword, setConfPassword] = useState<string>('');

  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Load current student profile from localStorage on client mount
  useEffect(() => {
    try {
      const storedSession = localStorage.getItem(SESSION_STORAGE_KEY);
      const storedStudents = localStorage.getItem(STUDENT_STORAGE_KEY);
      const studentsList: StudentUser[] = storedStudents
        ? JSON.parse(storedStudents)
        : [];

      let activeStudent: StudentUser | null = null;

      if (storedSession) {
        const parsedSession = JSON.parse(storedSession);
        activeStudent =
          studentsList.find(
            (s) =>
              s.id === parsedSession.id ||
              s.studentId === parsedSession.studentId ||
              s.email === parsedSession.email
          ) || parsedSession;
      } else if (studentsList.length > 0) {
        activeStudent = studentsList[0];
      }

      if (activeStudent) {
        setCurrentUser(activeStudent);
        setFirstName(activeStudent.firstName || '');
        setLastName(activeStudent.lastName || '');
        setEmail(activeStudent.email || '');
        setDateOfBirth(activeStudent.dateOfBirth || '');
        setGrade(activeStudent.grade || '');
        setGender(activeStudent.gender || 'male');
        setGuardianName(activeStudent.guardianName || '');
        setGuardianEmail(activeStudent.guardianEmail || '');
        setGuardianPhone(activeStudent.guardianPhone || '');
        if (activeStudent.avatar) {
          setImage(activeStudent.avatar);
        }
      }
    } catch (err) {
      console.error('Failed to load student profile:', err);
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
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Image exceeds the 800KB maximum size limit.');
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
  };

  // Save Profile & Password Changes
  const handleSaveProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError('First name, last name, and email are required.');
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
      const storedStudents = localStorage.getItem(STUDENT_STORAGE_KEY);
      const studentsList: StudentUser[] = storedStudents
        ? JSON.parse(storedStudents)
        : [];

      const updatedProfile: StudentUser = {
        id: currentUser?.id || Date.now().toString(),
        studentId:
          currentUser?.studentId || `STU-${Date.now().toString().slice(-4)}`,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        dateOfBirth,
        grade: currentUser?.grade || grade.trim(),
        gender,
        joinedDate:
          currentUser?.joinedDate ||
          new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
        password: password ? password : currentUser?.password || '',
        guardianName: guardianName.trim(),
        guardianEmail: guardianEmail.trim(),
        guardianPhone: guardianPhone.trim(),
        status: currentUser?.status || 'Active',
        avatar: image,
      };

      const existsIndex = studentsList.findIndex(
        (s) =>
          s.id === updatedProfile.id ||
          s.studentId === updatedProfile.studentId
      );

      let updatedStudents: StudentUser[];
      if (existsIndex > -1) {
        updatedStudents = studentsList.map((item, idx) =>
          idx === existsIndex ? updatedProfile : item
        );
      } else {
        updatedStudents = [...studentsList, updatedProfile];
      }

      localStorage.setItem(
        STUDENT_STORAGE_KEY,
        JSON.stringify(updatedStudents)
      );
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedProfile));

      setCurrentUser(updatedProfile);
      setPassword('');
      setConfPassword('');
      setToast({
        type: 'success',
        message: 'Profile settings saved successfully!',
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
            Edit Your Profile
          </h2>
          {currentUser && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                {currentUser.studentId}
              </span>
              {currentUser.grade && (
                <>
                  <span>•</span>
                  <span className="font-semibold text-indigo-600">
                    {currentUser.grade}
                  </span>
                </>
              )}
              <span>•</span>
              <span className="text-emerald-600 font-semibold">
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
              alt="User Avatar"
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

          {/* Email Field */}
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
              placeholder="student@school.edu"
              disabled={loading}
            />
          </div>

          {/* Date of Birth & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="dob"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Date of Birth
              </label>
              <input
                id="dob"
                name="dateOfBirth"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                disabled={loading}
              />
            </div>

            <div>
              <label
                htmlFor="gender"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="block w-full px-3 py-2.5 border border-slate-300 text-slate-950 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                disabled={loading}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          {/* Grade Field */}
          <div>
            <label
              htmlFor="grade"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Grade / Class
            </label>
            <input
              id="grade"
              name="grade"
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
              placeholder="e.g. Grade 10 / SS1"
              disabled={loading}
            />
          </div>

          {/* Guardian Section */}
          <div className="pt-3 border-t border-slate-100 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Guardian Information
            </p>

            <div>
              <label
                htmlFor="guardian-name"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Guardian Name
              </label>
              <input
                id="guardian-name"
                name="guardianName"
                type="text"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                placeholder="Parent or guardian full name"
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="guardian-email"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Guardian Email
                </label>
                <input
                  id="guardian-email"
                  name="guardianEmail"
                  type="email"
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                  placeholder="guardian@example.com"
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  htmlFor="guardian-phone"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Guardian Phone
                </label>
                <input
                  id="guardian-phone"
                  name="guardianPhone"
                  type="tel"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="appearance-none block w-full px-3 py-2.5 border border-slate-300 placeholder-slate-400 text-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                  placeholder="+234 800 000 0000"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Security / Password Section */}
          <div className="pt-3 border-t border-slate-100 space-y-4">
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
