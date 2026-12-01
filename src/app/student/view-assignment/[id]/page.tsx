'use client';

import StudentAssignmentResults from '@/components/ui/student/StudentAssignmentResults';

export default function StudentAssignmentView() {

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
        <StudentAssignmentResults />
    </div>
  );
}
