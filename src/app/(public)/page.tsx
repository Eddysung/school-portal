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


  const faqData: FAQItem[] = [
    {
      id: 1,
      question: "What ages is Beanstalk designed for?",
      answer: "Beanstalk is built for children aged 4 to 14. The platform adapts content and difficulty to each child, so a single family account grows with your kids over the years."
    },
    {
      id: 2,
      question: "How much screen time does it involve?",
      answer: "Beanstalk is designed with balance in mind. Sessions are structured to keep kids engaged through active learning rather than passive consumption, allowing you to set daily healthy limits."
    },
    {
      id: 3,
      question: "Is my child's data safe?",
      answer: "We prioritize your family's privacy. Beanstalk implements industry-standard encryption, strict data access controls, and adheres to COPPA regulations to ensure a secure digital environment."
    },
    {
      id: 4,
      question: "Can I use one account for multiple children?",
      answer: "Yes. A single family account allows you to create individual profiles for multiple children, tracking their unique progress and learning paths independently."
    },
    {
      id: 5,
      question: "What if my child falls behind or races ahead?",
      answer: "Our adaptive learning algorithm constantly evaluates performance and adjusts real-time challenges, providing extra support when struggling or introducing advanced concepts when excelling."
    },
    {
      id: 6,
      question: "Can I cancel anytime?",
      answer: "Absolutely. You can easily manage or cancel your subscription at any time directly through your account settings panel with no hidden termination fees or commitments."
    }
  ];
  

  const toggleAccordion = (id: number) => {
    if (openIds.includes(id)) {
      setOpenIds(openIds.filter(itemIds => itemIds !== id));
    } else {
      setOpenIds([...openIds, id]);
    }
  };  

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsModalOpen(false);
      setIsSubmitted(false);
      setFormData({ name: '', email: '', message: '' });
    }, 2000);
  };

  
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
          <TestimonialsSection />
          <FeaturesSectionTwo />
          <LearningPrograms />
          <HowItWorks />
          <SuccessStoryCard />
          <FAQSectionWithContact faqData={faqData} toggleAccordion={toggleAccordion} handleFormSubmit={handleFormSubmit} openIds={openIds} isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} formData={formData} setFormData={setFormData} isSubmitted={isSubmitted} /> 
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