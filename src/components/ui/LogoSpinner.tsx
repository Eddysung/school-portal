"use client";

import React from "react";

interface LogoSpinnerProps {
  message?: string;
  fullScreen?: boolean;
  overlay?: boolean;
}

export default function LogoSpinner({
  message = "Loading export catalog...",
  fullScreen = false,
  overlay = false,
}: LogoSpinnerProps) {
  const spinnerCore = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative flex items-center justify-center">
        {/* Outer Spinning Ring */}
        <div className="w-16 h-16 rounded-full border-4 border-stone-200 border-t-green-700 animate-spin" />

        {/* Your Spinning Logo Inside */}
        <img
          src="/images/loaderlogo.png"
          alt="Logo"
          className="w-9 h-9 object-contain absolute"
          style={{ animationDuration: "2.5s" }}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>

      {message && (
        <p className="text-xs font-semibold tracking-wide text-stone-700 animate-pulse">
          {message}
        </p>
      )}
    </div>
  );

  // Full-Screen Modal Overlay Mode (For Sign In & Submit Quote)
  if (overlay) {
    return (
      <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
        <div className="bg-white rounded-2xl px-8 py-7 shadow-2xl border border-stone-200">
          {spinnerCore}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center ${
        fullScreen ? "min-h-[60vh]" : "py-16"
      }`}
    >
      {spinnerCore}
    </div>
  );
}