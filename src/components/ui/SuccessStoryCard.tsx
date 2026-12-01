import React from 'react';

const SuccessStoryCard = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-6">
      {/* Main Container Card */}
      <div className="relative flex flex-col md:flex-row max-w-5xl w-full bg-[#F5EBE1] rounded-[32px] p-8 md:p-12 gap-8 md:gap-12 items-center shadow-sm font-sans">
        
        {/* Left Side: Image Content Area */}
        <div className="relative w-full md:w-1/2 aspect-[4/3] rounded-3xl overflow-visible">
          <img
            src="https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=800&q=80" 
            alt="Family learning together"
            className="w-full h-full object-cover rounded-3xl"
          />
          
          {/* Badge Overlapping Image */}
          <div className="absolute bottom-[-24px] left-6 bg-white rounded-2xl p-5 shadow-lg max-w-[200px] border border-gray-100">
            <div className="text-[28px] font-black text-[#1A2E22] leading-tight">
              18 months
            </div>
            <div className="text-xs text-[#5C6B61] font-medium mt-1 leading-snug">
              of reading growth in one term
            </div>
          </div>
        </div>

        {/* Right Side: Text Testimonial Area */}
        <div className="w-full md:w-1/2 flex flex-col justify-center pt-6 md:pt-0">
          {/* Label */}
          <span className="text-[11px] font-bold tracking-[0.15em] text-[#C45A3D] uppercase mb-4">
            Success Story
          </span>
          
          {/* Testimonial Quote */}
          <blockquote className="text-[22px] md:text-[26px] font-serif font-normal text-[#1A2E22] leading-[1.4] mb-8">
            “Maya went from dreading reading to hiding under the covers with a flashlight to finish ‘just one more chapter.’ Beanstalk gave her the confidence we couldn’t.”
          </blockquote>
          
          {/* Author Details Profile */}
          <div className="flex items-center gap-3">
            <img
              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80" 
              alt="Priya Sharma"
              className="w-10 h-10 rounded-full object-cover grayscale"
            />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-[#1A2E22]">
                Priya Sharma
              </span>
              <span className="text-xs text-[#5C6B61] mt-0.5">
                Parent of Maya, age 8 · Bristol, UK
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SuccessStoryCard;
