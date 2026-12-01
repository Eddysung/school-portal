'use client';

import AssignmentBuilder from '@/components/ui/teacher/AssignmentBuilder';

export default function CreateAssignment() {

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
        <AssignmentBuilder />
    </div>
  );
}
