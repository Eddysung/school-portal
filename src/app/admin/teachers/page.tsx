'use client';

import React, { useState, useEffect } from 'react';
import TeacherRoster from '@/components/ui/admin/TeacherRoster';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function TeachersPage() {
  const [isTeachLoading, setIsTeachLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTeachLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isTeachLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <TeacherRoster />
      )}
    </div>
  );
}
