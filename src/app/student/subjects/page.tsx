'use client';

import React, { useState, useEffect } from 'react';
import StudentSubjectsRoster from '@/components/ui/student/StudentSubjectsRoster';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function StudentsPage() {
  const [isSubjectsLoading, setSubjectsIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSubjectsIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isSubjectsLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <StudentSubjectsRoster />
      )}
    </div>
  );
}
