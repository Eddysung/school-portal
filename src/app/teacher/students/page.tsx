'use client';

import React, { useState, useEffect } from 'react';
import TeacherStudentRoster from '@/components/ui/teacher/TeacherStudentRoster';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function StudentsPage() {
  const [isStudentLoading, setIsStudentLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsStudentLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isStudentLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <TeacherStudentRoster />
      )}
    </div>
  );
}
