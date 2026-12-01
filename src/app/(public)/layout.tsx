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
    // 2. Loader timer
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {isLoading ? (
        <LogoSpinner message="Fetching..." />
      ) : (
        <>
          {/* Pass user to Navbar if your Navbar shows Login vs Dashboard */}
          <Navbar />

          {/* Dynamic Page Content (Replaces React Router <Outlet />) */}
          <main className="flex-1 w-full pt-10">
            {children}
          </main>

          <Footer />
        </>
      )}
    </div>
  );
}
