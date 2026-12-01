'use client';

import SubjectSelectionPortal from '@/components/ui/admin/SubjectSelectionPortal';

export default function ClassSubjects() {

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
        <SubjectSelectionPortal />
    </div>
  );
}
