'use client';


import BranchCard from '@/components/ui/BranchCard';
import ContactForm from '@/components/ui/ContactForm';
import LogoSpinner from '@/components/ui/LogoSpinner';
import React, { useState, useEffect } from 'react';


export default function ContactPage() {
  
    const [isContactLoading, setIsContactLoading] = useState(true);

  const branches = [
    {
      title: "Okota Branch",
      address: "20 ohafia street Ago Palace Way, Okota Lagos",
      phone: "08038633231",
      email: "Alexahills.schools@gmail.com",
      // Embedded Google Maps iframe URL using explicit coordinates / search parameters
      embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3964.5024765352613!2d3.3150534!3d6.4578132!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b8956e1837651%3A0xe5a3f2b1d35a5ec3!2s20%20Ohafia%20St%2C%20Isolo%2C%20Lagos!5e0!3m2!1sen!2sng!4v1700000000000!5m2!1sen!2sng",
      mapsLink: "https://maps.google.com/?q=20+ohafia+street+Ago+Palace+Way,+Okota+Lagos"
    },
    {
      title: "Amuwo Branch",
      address: "22, Eke Olere Street, Off Enugu Ukwu Community Hall, Lakeview Estate Phase 2, Amuwo Odofin, Lagos.",
      phone: "09134701310",
      email: "Alexahills.schools@gmail.com",
      embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3964.6300444321045!2d3.295412!3d6.441512!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b88950d65ff9f%3A0x23a31c51d95a5f6e!2s22%20Eke%20Olere%20St%2C%20Amuwo%20Odofin%2C%20Lagos!5e0!3m2!1sen!2sng!4v1700000000001!5m2!1sen!2sng",
      mapsLink: "https://maps.google.com/?q=22+Eke+Olere+Street,+Off+Enugu+Ukwu+Community+Hall,+Lakeview+Estate+Phase+2,+Amuwo+Odofin,+Lagos"
    }
  ];
    // Load existing users from localStorage on component mount
  useEffect(() => {
    
    const timer = setTimeout(() => {
      setIsContactLoading(false);
    }, 1000);
  
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-white min-h-screen py-16 px-4 md:px-8 pb-40 max-w-7xl mx-auto font-sans">
    
        {isContactLoading ? 
            <LogoSpinner message="Fetching..." />
        :

        <>
            
            {/* Header Section */}
            <div className="text-center mb-12">
              <p className="text-xs uppercase tracking-[0.2em] text-[#b58255] font-bold mb-2">
                We'd Love To Hear From You
              </p>
              <h1 className="text-4xl font-semibold text-[#4a4a4a]">
                Stay Connected
              </h1>
              <div className="w-10 h-[2px] bg-[#b58255] mx-auto mt-4"></div>
            </div>

            {/* Layout Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-16">
              
              {/* Branches column */}
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                {branches.map((branch, index) => (
                  <BranchCard key={index} {...branch} />
                ))}
              </div>

              {/* Contact Form column */}
              <ContactForm />

            </div>
        </>

        }
    </div>
  );
}
