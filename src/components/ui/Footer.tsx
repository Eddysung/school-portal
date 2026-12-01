"use client";
import { useState, useEffect } from "react"
import Image from "next/image";

const Footer = () => {
  
  const [year, setYear] = useState<number | string>("");

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);
  

  const programLinks = [
    { label: "Story Explorers", href: "#" },
    { label: "Number Quest", href: "#" },
    { label: "Maker Studio", href: "#" },
    { label: "World Voices", href: "#" },
    { label: "Calm & Focus", href: "#" },
  ];

  const companyLinks = [
    { label: "About us", href: "/about" },
    { label: "Our teachers", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Press", href: "#" },
    { label: "Research", href: "#" },
  ];

  const supportLinks = [
    { label: "Help centre", href: "#" },
    { label: "Family safety", href: "#" },
    { label: "Contact us", href: "/contact" },
    { label: "System status", href: "#" },
  ];

  const legalLinks = [
    { label: "Privacy", href: "#" },
    { label: "Terms", href: "#" },
    { label: "Cookies", href: "#" },
  ];

  return (
    <footer className="w-full bg-[#FAF7F0] text-[#2C3E2B] font-sans antialiased selection:bg-[#2C3E2B]/10">
      {/* Top Footer Content */}
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-12 md:px-12 lg:px-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-6">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 max-w-sm flex flex-col justify-between">
            <div>
              {/* Logo */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-9 h-9 bg-[#2C3E2B] rounded-xl flex items-center justify-center text-[#FAF7F0] font-bold text-xl tracking-tight shadow-sm">
                  B
                </div>
                <span className="text-xl font-bold tracking-tight text-[#1E291B]">Beanstalk</span>
              </div>
              
              {/* Description */}
              <p className="text-[#556B52] text-[15px] leading-relaxed mb-6 font-medium">
                A joyful, teacher-guided learning world helping curious kids grow tall — one small win at a time.
              </p>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4 mt-2">
              <a href="#" className="w-8 h-8 rounded-full border border-[#D5DDD3] flex items-center justify-center text-[#556B52] hover:bg-[#2C3E2B] hover:text-[#FAF7F0] transition-colors duration-200" aria-label="Twitter">
                
                  <Image
                    src="/images/twitter.png"
                    alt="image"
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
              </a>
              <a href="#" className="w-8 h-8 rounded-full border border-[#D5DDD3] flex items-center justify-center text-[#556B52] hover:bg-[#2C3E2B] hover:text-[#FAF7F0] transition-colors duration-200" aria-label="tiktok">
                
                  <Image
                    src="/images/tiktok.png"
                    alt="image"
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
              </a>
              <a href="#" className="w-8 h-8 rounded-full border border-[#D5DDD3] flex items-center justify-center text-[#556B52] hover:bg-[#2C3E2B] hover:text-[#FAF7F0] transition-colors duration-200" aria-label="email">
                
                  <Image
                    src="/images/email.png"
                    alt="image"
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
              </a>
              <a href="#" className="w-8 h-8 rounded-full border border-[#D5DDD3] flex items-center justify-center text-[#556B52] hover:bg-[#2C3E2B] hover:text-[#FAF7F0] transition-colors duration-200" aria-label="phone">
               
                  <Image
                    src="/images/phone.png"
                    alt="image"
                    width={24}
                    height={24}
                    className="w-6 h-6"
                  />
              </a>
            </div>
          </div>

          {/* Programs Links Column */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold tracking-widest text-[#768C73] uppercase mb-1">Programs</h3>
            <ul className="flex flex-col gap-3">
              {programLinks.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="text-[14px] text-[#4A5D47] font-medium hover:text-[#1E291B] transition-colors duration-150">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links Column */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold tracking-widest text-[#768C73] uppercase mb-1">Company</h3>
            <ul className="flex flex-col gap-3">
              {companyLinks.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="text-[14px] text-[#4A5D47] font-medium hover:text-[#1E291B] transition-colors duration-150">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links Column */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold tracking-widest text-[#768C73] uppercase mb-1">Support</h3>
            <ul className="flex flex-col gap-3">
              {supportLinks.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="text-[14px] text-[#4A5D47] font-medium hover:text-[#1E291B] transition-colors duration-150">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom Footer Border & Legal */}
      <div className="w-full border-t border-[#E6EDE4] px-6 py-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[13px] text-[#768C73] font-medium">
          
          {/* Copyright */}
          <div>
            © {year} Beanstalk Learning Ltd. Made for curious kids.
          </div>

          {/* Legal Meta Links */}
          <div className="flex items-center gap-6">
            {legalLinks.map((link, idx) => (
              <a key={idx} href={link.href} className="hover:text-[#1E291B] transition-colors duration-150">
                {link.label}
              </a>
            ))}
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
