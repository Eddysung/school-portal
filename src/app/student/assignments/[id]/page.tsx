'use client';

import React, { useState, useEffect } from 'react';
import StudentAssignmentsRoster from '@/components/ui/student/StudentAssignmentsRoster';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function StudentAssignments() {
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
            <StudentAssignmentsRoster />
          )}
    </div>
  );
}
