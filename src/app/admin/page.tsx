"use client";

import React, { useState, useEffect, Suspense, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import LogoSpinner from "@/components/ui/LogoSpinner";
import TopBanner from "@/components/ui/TopBanner";
import FeaturesSection from "@/components/ui/FeaturesSection";
import TestimonialsSection from "@/components/ui/TestimonialsSection";
import FeaturesSectionTwo from "@/components/ui/FeaturesSectionTwo";
import LearningPrograms from "@/components/ui/LearningPrograms";
import HowItWorks from "@/components/ui/HowItWorks";
import SuccessStoryCard from "@/components/ui/SuccessStoryCard";
import FAQSectionWithContact from "@/components/ui/FAQSectionWithContact";

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
}


function HomeCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);


  
  // Load existing users from localStorage on component mount
  useEffect(() => {
    
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">

      {isLoading ? (
        <LogoSpinner message="Fetching..." />
      ) :

        <>
          
          <TopBanner />
          <FeaturesSection />
        </>

        }
    </div>
  );
}

// Required Suspense wrapper for Next.js App Router useSearchParams()
export default function HomePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-stone-500">Loading catalog...</div>}>
      <HomeCatalog />
    </Suspense>
  );
}