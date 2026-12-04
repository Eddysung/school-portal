'use client';

import React, { useState, useEffect } from 'react';
import StudentAcademicProgressReportView from '@/components/ui/teacher/StudentAcademicProgressReportView';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function ViewReport() {

    const [isLoading, setIsLoading] = useState(true);

  // Load existing users from localStorage on component mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <StudentAcademicProgressReportView />
      )}
    </div>
  );
}
