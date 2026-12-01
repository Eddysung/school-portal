'use client';

import StudentClassAssignmentsRoster from '@/components/ui/teacher/StudentClassAssignmentsRoster';

export default function TeacherStudentAssignment() {

  return (
    <div className="w-full bg-[#FFFBEB] font-sans antialiased text-gray-900 selection:bg-amber-200">
        <StudentClassAssignmentsRoster />
    </div>
  );
}
