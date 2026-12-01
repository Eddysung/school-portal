import React from 'react';
import Image from 'next/image';
import { BranchCardProps } from "@/types/product";

const BranchCard = ({
  title,
  address,
  phone,
  email,
  embedUrl,
  mapsLink
}: BranchCardProps) => {
  return (
    <div className="flex flex-col">
      {/* Live Interactive Google Maps Embed */}
      <div className="relative h-64 w-full bg-gray-100 border border-gray-300 rounded mb-6 overflow-hidden shadow-sm">
        <iframe
          title={`${title} Map`}
          src={embedUrl}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full"
        />
        <a
          href={mapsLink}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-3 left-3 bg-white text-[11px] font-semibold text-blue-600 px-3 py-1.5 border border-gray-300 shadow-sm rounded-sm hover:bg-gray-50 transition-colors z-10"
        >
          Open in Maps ↗
        </a>
      </div>

      <h2 className="text-sm font-bold text-gray-600 tracking-wider mb-4 uppercase">
        {title}
      </h2>

      <div className="space-y-3 text-sm text-gray-500">
        <div className="flex items-start gap-3">
          <Image
            className="text-[#b58255] w-4 h-4 mt-0.5 flex-shrink-0 object-contain"
            src="/images/map.png"
            alt="Location pin"
            width={16}
            height={16}
          />
          <p>{address}</p>
        </div>

        <div className="flex items-center gap-3">
          <Image
            className="text-[#b58255] w-4 h-4 flex-shrink-0 object-contain"
            src="/images/phone.png"
            alt="Phone icon"
            width={16}
            height={16}
          />
          <a
            href={`tel:${phone.replace(/\s+/g, '')}`}
            className="hover:underline"
          >
            {phone}
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Image
            className="text-[#b58255] w-4 h-4 flex-shrink-0 object-contain"
            src="/images/mail.png"
            alt="Email icon"
            width={16}
            height={16}
          />
          <a href={`mailto:${email}`} className="hover:underline">
            {email}
          </a>
        </div>
      </div>
    </div>
  );
};

export default BranchCard;
