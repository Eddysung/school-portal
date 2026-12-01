'use client';

import React, { useState, useEffect } from 'react';
import LogoSpinner from "@/components/ui/LogoSpinner";
import TeacherGradingView from '@/components/ui/teacher/TeacherGradingView';

export default function TeacherAssignmentGrading() {
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isLoading ? (
       <LogoSpinner message="Fetching..." />
      ) : (
        <TeacherGradingView />
      )}
    </div>
  );
}
