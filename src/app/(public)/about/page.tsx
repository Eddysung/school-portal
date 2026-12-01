'use client';

import React, { useState, useEffect } from 'react';
import AboutComponent from '@/components/ui/AboutComponent';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function About(): React.JSX.Element {
  const [isAboutLoading, setAboutIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      setAboutIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isAboutLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <AboutComponent />
      )}
    </div>
  );
}
