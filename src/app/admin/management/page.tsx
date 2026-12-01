'use client';

import React, { useState, useEffect } from 'react';
import ManagementRoster from '@/components/ui/admin/ManagementRoster';
import LogoSpinner from '@/components/ui/LogoSpinner';

export default function ManagementPage() {
  const [isManaLoading, setIsManaLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsManaLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
      {isManaLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <ManagementRoster />
      )}
    </div>
  );
}
