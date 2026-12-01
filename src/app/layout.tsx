"use client";

import React from "react";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-stone-50 text-stone-900 min-h-screen flex flex-col">
        <AuthProvider>
             {children}
        </AuthProvider>
      </body>
    </html>
  );
}
