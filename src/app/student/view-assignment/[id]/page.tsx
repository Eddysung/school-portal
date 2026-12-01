'use client';

import StudentGradingView from '@/components/ui/student/StudentGradingView';

export default function StudentAssignmentView() {

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
        <StudentGradingView />
    </div>
  );
}
