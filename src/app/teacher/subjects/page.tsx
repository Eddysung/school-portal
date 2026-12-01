'use client';

import React, { useState, useEffect } from 'react';
import TeacherSubjectsRoster from '@/components/ui/teacher/TeacherSubjectsRoster';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function TeacherSubjects() {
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
        <TeacherSubjectsRoster />
      )}
    </div>
  );
}
