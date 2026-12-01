import React from 'react';
import { FormButtonsProps } from "@/types/product";

const FormButtons = ({
  onAmuwoClick,
  onOkotaClick,
}: FormButtonsProps) => {
  return (
    <div className="flex">
      {/* CTA Buttons */}
      <div className="flex flex-wrap gap-4 pt-4">
        <button
          type="button"
          onClick={onAmuwoClick}
          className="bg-emerald-800 hover:bg-emerald-900 text-white font-medium px-8 py-4 rounded-full transition-all duration-200 transform hover:-translate-y-0.5 shadow-md flex items-center gap-2 cursor-pointer"
        >
          Amuwo Admission Form
        </button>

        <button
          type="button"
          onClick={onOkotaClick}
          className="bg-white hover:bg-gray-50 text-gray-800 font-medium px-8 py-4 rounded-full transition-all duration-200 shadow-sm border border-gray-200 flex items-center gap-2 cursor-pointer"
        >
          Okota Admission Form
        </button>
      </div>
    </div>
  );
};

export default FormButtons;
