'use client';

import React, { useState, useEffect } from 'react';
import StudentAcademicProgressReport from '@/components/ui/student/StudentAcademicProgressReport';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function ViewReport() {
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <StudentAcademicProgressReport />
      )}
    </div>
  );
}
