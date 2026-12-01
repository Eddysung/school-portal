'use client';

import React, { useState, useEffect } from 'react';
import LogoSpinner from "@/components/ui/LogoSpinner";
import NotificationContainer from '@/components/ui/teacher/NotificationContainer';

export default function NotificationsPage() {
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
        <NotificationContainer />
      )}
    </div>
  );
}
