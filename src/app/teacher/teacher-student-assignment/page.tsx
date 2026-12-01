'use client';

import React, { useState, useEffect } from 'react';
import LogoSpinner from "@/components/ui/LogoSpinner";
import TeacherStudentGradingView from '@/components/ui/teacher/TeacherStudentGradingView';

export default function TeacherStudentAssignmentGrading() {
  const [isNotificationsLoading, setIsNotificationsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsNotificationsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isNotificationsLoading ? (
       <LogoSpinner message="Fetching..." />
      ) : (
        <TeacherStudentGradingView />
      )}
    </div>
  );
}
