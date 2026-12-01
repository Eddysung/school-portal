'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';

interface AudienceItem {
  id: string;
  label: string;
  imageSrc: string;
  imageAlt: string;
}

const audienceItems: AudienceItem[] = [
  {
    id: 'food-service',
    label: 'Food Service Provider',
    imageSrc: '/images/food-service-provider.jpg',
    imageAlt: 'Food Service Provider in a supermarket aisle',
  },
  {
    id: 'caterer',
    label: 'Industrial/Commercial Caterer',
    imageSrc: '/images/commercial-caterer.jpg',
    imageAlt: 'Chefs preparing food in a commercial kitchen',
  },
  {
    id: 'restaurant-owner',
    label: 'Cafeteria/Restaurant Owner/Manager',
    imageSrc: '/images/restaurant-owner.jpg',
    imageAlt: 'Restaurant owner standing in a dining area',
  },
  {
    id: 'exporter',
    label: 'Exporter of Fresh produce',
    imageSrc: '/images/fresh-produce-exporter.jpg',
    imageAlt: 'Workers handling crates of fresh produce near a dock',
  },
];

interface SourcingSectionProps {
  onCreateAccount?: () => void;
  autoPlayInterval?: number; // Default: 3500ms
}

export default function SourcingSection({
  onCreateAccount,
  autoPlayInterval = 3500,
}: SourcingSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Scroll smoothly to a specific card index
  const scrollToSlide = useCallback((index: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const cardWidth = container.offsetWidth * 0.8 + 16; // 80% card width + 16px gap
    container.scrollTo({
      left: index * cardWidth,
      behavior: 'smooth',
    });
    setActiveIndex(index);
  }, []);

  // Next and Previous handlers with wrap-around
  const handlePrev = () => {
    const prevIndex =
      activeIndex === 0 ? audienceItems.length - 1 : activeIndex - 1;
    scrollToSlide(prevIndex);
  };

  const handleNext = useCallback(() => {
    const nextIndex =
      activeIndex === audienceItems.length - 1 ? 0 : activeIndex + 1;
    scrollToSlide(nextIndex);
  }, [activeIndex, scrollToSlide]);

  // Update active dot on manual touch swipe
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollLeft = container.scrollLeft;
    const cardWidth = container.offsetWidth * 0.8 + 16;
    const newIndex = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(Math.max(newIndex, 0), audienceItems.length - 1));
  };

  // Auto-play on mobile screens (< 640px) when not paused
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      // Only auto-advance when in mobile carousel view
      if (window.innerWidth < 640) {
        handleNext();
      }
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [isPaused, handleNext, autoPlayInterval]);

  return (
    <section className="rounded-2xl text-white w-full bg-green-900 py-4 md:py-6 px-0 sm:px-8 md:px-12 overflow-hidden">
      {/* <span className="text-xs uppercase tracking-widest font-semibold px-3 py-1 rounded-full bg-white/15 mb-6">
          Direct Freight Store - B2B Global Commodity Desk
        </span> */}
      <div className="max-w-6xl mx-auto flex flex-col items-center mt-10">
        {/* Top Heading */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 md:mb-12 px-6 tracking-tight">
          Are you any of the following:
        </h2>

        {/* Carousel Wrapper (handles touch/hover pause) */}
        <div
          className="relative w-full"
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Left Arrow Button (Mobile Only) */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous role"
            className="sm:hidden absolute left-2 top-[38%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center active:scale-95 transition"
          >
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          {/* Swipeable Track on Mobile / Grid on Tablet & Desktop */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="
              flex sm:grid sm:grid-cols-2 lg:grid-cols-4 
              gap-4 sm:gap-6 md:gap-8 
              w-full 
              overflow-x-auto sm:overflow-visible 
              snap-x snap-mandatory 
              px-6 sm:px-0 
              pb-4 sm:pb-0 
              mb-2 sm:mb-16
              [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden
            "
          >
            {audienceItems.map((item) => (
              <div
                key={item.id}
                className="flex-none w-[80%] sm:w-auto snap-center flex flex-col"
              >
                <div className="w-full aspect-[4/3] overflow-hidden rounded-md shadow-sm bg-gray-200 mb-3">
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="text-sm md:text-base font-medium leading-snug">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          {/* Right Arrow Button (Mobile Only) */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next role"
            className="sm:hidden absolute right-2 top-[38%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#067A5B] shadow-md flex items-center justify-center active:scale-95 transition"
          >
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        {/* Mobile Pagination Dots */}
        <div className="flex sm:hidden items-center justify-center gap-2 mb-10">
          {audienceItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeIndex === index
                  ? 'w-6 bg-[#067A5B]'
                  : 'w-2 bg-[#067A5B]/30'
              }`}
            />
          ))}
        </div>

        {/* Bottom Tagline */}
        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-6 md:mb-8 px-6 tracking-tight">
          Sourcing has never been so{' '}
          <span className="text-[#169C6B]">easy!</span>
        </h3>

        {/* Call to Action Button */}
        <div className="w-full px-6 sm:px-0 flex justify-center">
          <button
            type="button"
            onClick={onCreateAccount}
            className="w-full max-w-md bg-[#067A5B] hover:bg-[#05634A] active:scale-[0.99] text-white font-semibold py-3.5 px-8 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    </section>
  );
}
