"use client";


import Image from "next/image";

const CtaButtons = () => {
  return (
    <div className="flex">
        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 pt-4">
            <button className="bg-emerald-800 hover:bg-emerald-900 text-white font-medium px-8 py-4 rounded-full transition-all duration-200 transform hover:-translate-y-0.5 shadow-md flex items-center gap-2">
            Enroll Now
            <Image
                src="/images/forward.png"
                alt="forward thumbnail" 
                width={16}
                height={16}
                className="w-4 h-4 [filter:invert(1)_brightness(100)]"
            />
            {/* <ArrowRight className="w-4 h-4" /> */}
            </button>
            <button className="bg-white hover:bg-gray-50 text-gray-800 font-medium px-8 py-4 rounded-full transition-all duration-200 shadow-sm border border-gray-200 flex items-center gap-2">
            <span className="bg-orange-500 p-1.5 rounded-full text-white">
                <Image
                    src="/images/play.png"
                    alt="play thumbnail"
                    width={13}
                    height={13}
                    className="w-3 h-3 [filter:invert(1)_brightness(100)]"
                    />
            </span>
            Contact Us
            </button>
        </div>
    </div>
  );
};

export default CtaButtons;
