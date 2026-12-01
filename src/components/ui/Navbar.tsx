'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { logout } from '@/helpers/auth';

const Navbar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { users: user, setUser } = useAuth();

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState<boolean>(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close desktop dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setAboutDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
    setAboutDropdownOpen(false);
  }, [pathname]);

  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.preventDefault();
    if (window.confirm('Are you sure you want to logout?')) {
      logout(setUser);
      setIsOpen(false);
      router.push('/');
    }
  };

  // Helper to check active route
  const isActive = (path: string): boolean => {
    if (path === '/') return pathname === '/';
    return pathname === path || Boolean(pathname?.startsWith(`${path}/`));
  };

  const desktopLinkClass = (path: string): string =>
    `transition-colors ${
      isActive(path)
        ? 'text-[#1B4332] font-semibold'
        : 'text-[#4A5568] hover:text-[#1B4332]'
    }`;

  const mobileLinkClass = (path: string): string =>
    `block px-3 py-2 rounded-md transition-colors ${
      isActive(path)
        ? 'text-[#1B4332] font-semibold bg-[#1B4332]/10'
        : 'text-[#4A5568] hover:text-[#1B4332] hover:bg-gray-50'
    }`;

  return (
    <nav className="relative bg-[#FAF7F0] border-b border-gray-100 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-2 flex-shrink-0">
            <Image
              src="/images/logo.png"
              alt="logo"
              width={56}
              height={56}
              className="w-14 h-14 object-cover"
              priority
            />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8 font-medium text-sm">
            <Link
              href="/"
              aria-current={isActive('/') ? 'page' : undefined}
              className={desktopLinkClass('/')}
            >
              Home
            </Link>

            {/* Nested Dropdown Menu (Desktop) */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setAboutDropdownOpen((prev) => !prev)}
                className={`flex items-center gap-1 focus:outline-none ${desktopLinkClass('/about')}`}
                aria-expanded={aboutDropdownOpen}
              >
                <span>About</span>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    aboutDropdownOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {aboutDropdownOpen && (
                <div className="absolute left-0 mt-3 w-48 rounded-lg bg-white shadow-lg border border-gray-100 py-2 z-50">
                  <Link
                    href="/about"
                    onClick={() => setAboutDropdownOpen(false)}
                    className={`block px-4 py-2 text-sm transition-colors ${
                      isActive('/about')
                        ? 'bg-[#FAF7F0] text-[#1B4332] font-semibold'
                        : 'text-[#4A5568] hover:bg-[#FAF7F0] hover:text-[#1B4332]'
                    }`}
                  >
                    About Us
                  </Link>
                  <Link
                    href="/#vision"
                    onClick={() => setAboutDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-[#4A5568] hover:bg-[#FAF7F0] hover:text-[#1B4332] transition-colors"
                  >
                    Vision &amp; Mission
                  </Link>
                  <Link
                    href="/#director"
                    onClick={() => setAboutDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-[#4A5568] hover:bg-[#FAF7F0] hover:text-[#1B4332] transition-colors"
                   >
                    Director
                  </Link>
                  <Link
                    href="/#OurTeam"
                    onClick={() => setAboutDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-[#4A5568] hover:bg-[#FAF7F0] hover:text-[#1B4332] transition-colors"
                  >
                    Our Team
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/contact"
              aria-current={isActive('/contact') ? 'page' : undefined}
              className={desktopLinkClass('/contact')}
            >
              Contact Us
            </Link>

            {user && (
              <Link
                href={`/${user.type}/dashboard`}
                aria-current={isActive(`/${user.role}/dashboard`) ? 'page' : undefined}
                className={desktopLinkClass(`/${user.role}/dashboard`)}
              >
                Dashboard
              </Link>
            )}
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="bg-[#1B4332] text-white px-5 py-2.5 rounded-full hover:bg-[#143225] transition-colors shadow-sm cursor-pointer"
              >
                LOGOUT
              </button>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  aria-current={isActive('/auth/login') ? 'page' : undefined}
                  className={desktopLinkClass('/auth/login')}
                >
                  Log in
                </Link>
                <Link
                  href="/auth/login/student"
                  className={`px-5 py-2.5 rounded-full transition-colors shadow-sm ${
                    isActive('/auth/login/student')
                      ? 'bg-[#143225] text-white ring-2 ring-[#1B4332]/40'
                      : 'bg-[#1B4332] text-white hover:bg-[#143225]'
                  }`}
                >
                  Student Portal
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="inline-flex items-center justify-center p-2 rounded-md text-[#4A5568] hover:text-[#1B4332] hover:bg-gray-100 focus:outline-none"
              aria-expanded={isOpen}
              aria-label="Toggle navigation menu"
            >
              {isOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="md:hidden bg-[#FAF7F0] border-t border-gray-100 px-4 pt-2 pb-4 space-y-1 text-sm font-medium">
          <Link href="/" className={mobileLinkClass('/')}>
            Home
          </Link>

          {/* Mobile About Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setMobileAboutOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors ${
                isActive('/about')
                  ? 'text-[#1B4332] font-semibold bg-[#1B4332]/10'
                  : 'text-[#4A5568] hover:text-[#1B4332] hover:bg-gray-50'
              }`}
            >
              <span>About</span>
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${
                  mobileAboutOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {mobileAboutOpen && (
              <div className="pl-4 mt-1 space-y-1 border-l-2 border-[#1B4332]/20 ml-3">
                <Link href="/about" className={mobileLinkClass('/about')}>
                  About Us
                </Link>
                <Link href="/#vision" className={mobileLinkClass('/#vision')}>
                  Vision &amp; Mission
                </Link>
                <Link href="/#director" className={mobileLinkClass('/#director')}>
                  Director
                </Link>
                <Link href="/#OurTeam" className={mobileLinkClass('/#OurTeam')}>
                  Our Team
                </Link>
              </div>
            )}
          </div>

          <Link href="/contact" className={mobileLinkClass('/contact')}>
            Contact Us
          </Link>

          {user && (
            <Link
              href={`/${user?.type}/dashboard`}
              className={mobileLinkClass(`/${user.role}/dashboard`)}
            >
              Dashboard
            </Link>
          )}

          {/* Mobile Auth Actions */}
          <div className="pt-3 border-t border-gray-200 flex flex-col space-y-2">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-center bg-[#1B4332] text-white px-5 py-2.5 rounded-full hover:bg-[#143225] transition-colors shadow-sm"
              >
                LOGOUT
              </button>
            ) : (
              <>
                <Link href="/auth/login" className={mobileLinkClass('/auth/login')}>
                  Log in
                </Link>
                <Link
                  href="/auth/login/student"
                  className="text-center bg-[#1B4332] text-white px-5 py-2.5 rounded-full hover:bg-[#143225] transition-colors shadow-sm"
                >
                  Student Portal
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
