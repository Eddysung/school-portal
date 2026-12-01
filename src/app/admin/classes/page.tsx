'use client';

import React, { useState, useEffect } from 'react';
import ClassesRoster from '@/components/ui/admin/ClassesRoster';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function classesPage() {
  const [isClassLoading, setClassIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setClassIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isClassLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <ClassesRoster />
      )}
    </div>
  );
}
