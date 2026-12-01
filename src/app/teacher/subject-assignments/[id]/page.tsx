'use client';

import SubjectClassAssignmentsRoster from '@/components/ui/teacher/SubjectClassAssignmentsRoster';

export default function TeacherSubjectAssignment() {

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
        <SubjectClassAssignmentsRoster />
    </div>
  );
}
