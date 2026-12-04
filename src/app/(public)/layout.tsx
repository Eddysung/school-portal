"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import LogoSpinner from "@/components/ui/LogoSpinner";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative">
      {/* Overlay spinner without unmounting {children} */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-slate-50 flex items-center justify-center">
          <LogoSpinner message="Fetching..." />
        </div>
      )}

      <Navbar />

      <main className="flex-1 w-full pt-10">
        {children}
      </main>

      <Footer />
    </div>
  );
}
