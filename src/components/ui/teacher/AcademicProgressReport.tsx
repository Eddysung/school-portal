'use client';

import React, { useState, useMemo } from 'react';

// --- TypeScript Interfaces ---
export interface SubjectProgressRow {
  id: number;
  subject: string;
  currentGrade: string;
  previousGrade: string;
  comments: string;
}

export interface ProgressReportFormData {
  studentName: string;
  studentId: string;
  gradeClass: string;
  section: string;
  academicYear: string;
  reportDate: string;
  workingDays: string;
  daysPresent: string;
  daysAbsent: string;
  attendancePercentage: string;
  subjects: SubjectProgressRow[];
  teacherComments: string;
  parentComments: string;
  classTeacher: string;
  parentGuardian: string;
  signatureDate: string;
}

const INITIAL_FORM_DATA: ProgressReportFormData = {
  studentName: '',
  studentId: '',
  gradeClass: '',
  section: '',
  academicYear: '',
  reportDate: '',
  workingDays: '',
  daysPresent: '',
  daysAbsent: '',
  attendancePercentage: '',
  subjects: [
    { id: 1, subject: '', currentGrade: '', previousGrade: '', comments: '' },
    { id: 2, subject: '', currentGrade: '', previousGrade: '', comments: '' },
    { id: 3, subject: '', currentGrade: '', previousGrade: '', comments: '' },
    { id: 4, subject: '', currentGrade: '', previousGrade: '', comments: '' },
  ],
  teacherComments: '',
  parentComments: '',
  classTeacher: '',
  parentGuardian: '',
  signatureDate: '',
};

const LETTER_GRADE_POINTS: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  'D-': 0.7,
  F: 0.0,
};

function calculateGradeSummary(grades: string[]): string {
  const numericValues: number[] = [];
  const gpaValues: number[] = [];

  for (const raw of grades) {
    const trimmed = raw.trim().toUpperCase();
    if (!trimmed) continue;

    // Check for numeric score (e.g., "88" or "88.5%")
    const cleanedNum = trimmed.replace(/%$/, '');
    if (/^\d+(\.\d+)?$/.test(cleanedNum)) {
      numericValues.push(parseFloat(cleanedNum));
      continue;
    }

    // Check for standard letter grade (e.g., "A", "B+")
    if (trimmed in LETTER_GRADE_POINTS) {
      gpaValues.push(LETTER_GRADE_POINTS[trimmed]);
    }
  }

  if (numericValues.length > 0 && gpaValues.length === 0) {
    const avg = numericValues.reduce((acc, n) => acc + n, 0) / numericValues.length;
    return `${avg.toFixed(1).replace(/\.0$/, '')}%`;
  }

  if (gpaValues.length > 0 && numericValues.length === 0) {
    const gpa = gpaValues.reduce((acc, n) => acc + n, 0) / gpaValues.length;
    return `${gpa.toFixed(2)} GPA`;
  }

  if (numericValues.length > 0 && gpaValues.length > 0) {
    const avg = numericValues.reduce((acc, n) => acc + n, 0) / numericValues.length;
    const gpa = gpaValues.reduce((acc, n) => acc + n, 0) / gpaValues.length;
    return `${avg.toFixed(1)}% / ${gpa.toFixed(2)} GPA`;
  }

  return '—';
}

export default function AcademicProgressReport() {
  const [formData, setFormData] = useState<ProgressReportFormData>(INITIAL_FORM_DATA);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Auto-calculate Attendance Percentage & Days Absent
      if (name === 'workingDays' || name === 'daysPresent') {
        const total = parseFloat(name === 'workingDays' ? value : prev.workingDays);
        const present = parseFloat(name === 'daysPresent' ? value : prev.daysPresent);

        if (!isNaN(total) && total > 0 && !isNaN(present) && present >= 0) {
          const clampedPresent = Math.min(present, total);
          const pct = ((clampedPresent / total) * 100).toFixed(1).replace(/\.0$/, '');
          updated.attendancePercentage = `${pct}%`;
          updated.daysAbsent = Math.max(0, total - clampedPresent).toString();
        } else {
          updated.attendancePercentage = '';
        }
      }

      return updated;
    });
  };

  const handleSubjectChange = (
    id: number,
    field: keyof Omit<SubjectProgressRow, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const addSubjectRow = () => {
    setFormData((prev) => {
      const nextId =
        prev.subjects.length > 0
          ? Math.max(...prev.subjects.map((s) => s.id)) + 1
          : 1;
      return {
        ...prev,
        subjects: [
          ...prev.subjects,
          { id: nextId, subject: '', currentGrade: '', previousGrade: '', comments: '' },
        ],
      };
    });
  };

  const removeSubjectRow = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      subjects:
        prev.subjects.length > 1
          ? prev.subjects.filter((row) => row.id !== id)
          : prev.subjects,
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  const currentSummary = useMemo(
    () => calculateGradeSummary(formData.subjects.map((s) => s.currentGrade)),
    [formData.subjects]
  );

  const previousSummary = useMemo(
    () => calculateGradeSummary(formData.subjects.map((s) => s.previousGrade)),
    [formData.subjects]
  );

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col justify-center items-center font-sans print:bg-white print:p-0">
      {/* Top Action Bar (Hidden when printing) */}
      <div className="w-full max-w-4xl mb-4 flex justify-end space-x-3 print:hidden">
        <button
          type="button"
          onClick={() => setFormData(INITIAL_FORM_DATA)}
          className="px-4 py-2 text-sm font-semibold text-[#004466] bg-white border border-[#006699] rounded-sm hover:bg-cyan-50 transition-colors shadow-sm cursor-pointer"
        >
          Reset Form
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="px-4 py-2 text-sm font-semibold text-white bg-[#004466] hover:bg-[#006699] rounded-sm transition-colors shadow-sm flex items-center space-x-2 cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
            />
          </svg>
          <span>Print / Export PDF</span>
        </button>
      </div>

      {/* Main Report Container */}
      <div className="w-full max-w-4xl bg-[#E6F4F8] shadow-2xl rounded-sm overflow-hidden border border-cyan-200 relative pb-12 print:shadow-none print:border-none print:max-w-full">
        {/* Top Decorative Bars */}
        <div className="absolute top-0 right-0 left-0 h-4 flex justify-between pointer-events-none">
          <div className="w-1/3 bg-[#006699] transform -skew-x-12 -translate-y-1"></div>
          <div className="w-1/4 bg-[#004466] transform -skew-x-12 -translate-y-1"></div>
        </div>

        {/* Header Section */}
        <div className="px-6 pt-10 pb-6 flex items-center space-x-4">
          {/* Logo Icon */}
          <div className="flex flex-col items-center bg-[#006699] p-3 rounded-tr-xl rounded-bl-xl text-white shadow-md">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 14l9-5-9-5-9 5 9 5z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
              />
            </svg>
            <div className="flex items-end space-x-0.5 mt-1">
              <div className="w-1 h-3 bg-white"></div>
              <div className="w-1 h-5 bg-white"></div>
              <div className="w-1 h-4 bg-white"></div>
            </div>
          </div>

          {/* Title Text */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#004466]">
              ACADEMIC
            </h1>
            <h2 className="text-3xl sm:text-4xl font-black tracking-wider text-[#33A2CC] -mt-1">
              PROGRESS REPORT
            </h2>
          </div>
        </div>

        {/* Form Body Wrap */}
        <div className="px-6 space-y-6">
          {/* 1. Student Information */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Student Information
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Student Name:
                </label>
                <input
                  type="text"
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Student ID / Roll No.:
                </label>
                <input
                  type="text"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Grade / Class / Program:
                </label>
                <input
                  type="text"
                  name="gradeClass"
                  value={formData.gradeClass}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-cyan-200">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Section:
                </label>
                <input
                  type="text"
                  name="section"
                  value={formData.section}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Academic Year / Term:
                </label>
                <input
                  type="text"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Report Date:
                </label>
                <input
                  type="date"
                  name="reportDate"
                  value={formData.reportDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
            </div>
          </section>

          {/* 2. Attendance Summary */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Attendance Summary
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Total Working Days:
                </label>
                <input
                  type="number"
                  min="0"
                  name="workingDays"
                  value={formData.workingDays}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Days Present:
                </label>
                <input
                  type="number"
                  min="0"
                  name="daysPresent"
                  value={formData.daysPresent}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-cyan-200">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Days Absent:
                </label>
                <input
                  type="number"
                  min="0"
                  name="daysAbsent"
                  value={formData.daysAbsent}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Attendance Percentage (Auto-calculated):
                </label>
                <input
                  type="text"
                  name="attendancePercentage"
                  placeholder="Auto-fills from days"
                  value={formData.attendancePercentage}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm font-semibold text-[#004466] bg-cyan-50/40 focus:outline-none focus:bg-cyan-50"
                />
              </div>
            </div>
          </section>

          {/* 3. Academic Performance Overview Table */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white py-1.5 px-3 font-bold tracking-wider text-sm flex justify-between items-center">
              <span className="w-16 hidden sm:inline"></span>
              <span>Academic Performance Overview</span>
              <button
                type="button"
                onClick={addSubjectRow}
                className="bg-[#33A2CC] hover:bg-cyan-500 text-white text-xs font-semibold px-2.5 py-1 rounded-sm transition-colors cursor-pointer print:hidden"
              >
                + Add Subject
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#33A2CC] text-white text-xs font-semibold">
                    <th className="py-2 px-3 border-r border-cyan-200 w-1/3">
                      Subject / Course
                    </th>
                    <th className="py-2 px-3 border-r border-cyan-200 w-1/6 text-center">
                      Current Grade
                    </th>
                    <th className="py-2 px-3 border-r border-cyan-200 w-1/6 text-center">
                      Previous Grade
                    </th>
                    <th className="py-2 px-3 w-1/3">Teacher Comments</th>
                    <th className="py-2 px-2 w-10 text-center print:hidden"></th>
                  </tr>
                </thead>
                <tbody>
                  {formData.subjects.map((row) => (
                    <tr key={row.id} className="border-t border-cyan-200">
                      <td className="border-r border-cyan-200">
                        <input
                          type="text"
                          value={row.subject}
                          onChange={(e) =>
                            handleSubjectChange(row.id, 'subject', e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                        />
                      </td>
                      <td className="border-r border-cyan-200">
                        <input
                          type="text"
                          placeholder="e.g. A or 92"
                          value={row.currentGrade}
                          onChange={(e) =>
                            handleSubjectChange(row.id, 'currentGrade', e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm text-center focus:outline-none focus:bg-cyan-50"
                        />
                      </td>
                      <td className="border-r border-cyan-200">
                        <input
                          type="text"
                          placeholder="e.g. B+ or 88"
                          value={row.previousGrade}
                          onChange={(e) =>
                            handleSubjectChange(row.id, 'previousGrade', e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm text-center focus:outline-none focus:bg-cyan-50"
                        />
                      </td>
                      <td className="border-r border-cyan-200 print:border-r-0">
                        <input
                          type="text"
                          value={row.comments}
                          onChange={(e) =>
                            handleSubjectChange(row.id, 'comments', e.target.value)
                          }
                          className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                        />
                      </td>
                      <td className="text-center print:hidden">
                        <button
                          type="button"
                          onClick={() => removeSubjectRow(row.id)}
                          disabled={formData.subjects.length <= 1}
                          title="Remove subject row"
                          className="text-red-500 hover:text-red-700 disabled:text-gray-300 font-bold text-sm px-2 py-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          &times;
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#006699] bg-[#E6F4F8] text-xs font-bold text-[#004466]">
                    <td className="py-2.5 px-3 border-r border-cyan-200 text-right uppercase tracking-wider">
                      Overall Average / GPA:
                    </td>
                    <td className="py-2.5 px-3 border-r border-cyan-200 text-center text-sm font-extrabold text-[#004466]">
                      {currentSummary}
                    </td>
                    <td className="py-2.5 px-3 border-r border-cyan-200 text-center text-sm font-extrabold text-[#006699]">
                      {previousSummary}
                    </td>
                    <td className="py-2.5 px-3 text-[11px] font-normal text-gray-600 border-r border-cyan-200 print:border-r-0">
                      Auto-calculated from numeric scores or letter grades (A–F)
                    </td>
                    <td className="print:hidden"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* 4. Remarks / Comments Split Sections */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Teacher's Comments */}
            <div className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
              <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
                Teacher&apos;s Comments
              </div>
              <textarea
                name="teacherComments"
                rows={4}
                value={formData.teacherComments}
                onChange={handleInputChange}
                className="w-full p-3 text-sm focus:outline-none focus:bg-cyan-50 resize-none"
              />
            </div>

            {/* Parent / Guardian Comments */}
            <div className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
              <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
                Parent / Guardian Comments
              </div>
              <textarea
                name="parentComments"
                rows={4}
                value={formData.parentComments}
                onChange={handleInputChange}
                className="w-full p-3 text-sm focus:outline-none focus:bg-cyan-50 resize-none"
              />
            </div>
          </section>

          {/* 5. Footer Signatures Section */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3">
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Class Teacher:
                </label>
                <input
                  type="text"
                  name="classTeacher"
                  value={formData.classTeacher}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Parent / Guardian:
                </label>
                <input
                  type="text"
                  name="parentGuardian"
                  value={formData.parentGuardian}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Date:
                </label>
                <input
                  type="date"
                  name="signatureDate"
                  value={formData.signatureDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Decorative Bars */}
        <div className="absolute bottom-0 right-0 left-0 h-4 flex justify-between pointer-events-none">
          <div className="w-1/4 bg-[#004466] transform -skew-x-12 translate-y-1"></div>
          <div className="w-1/3 bg-[#006699] transform -skew-x-12 translate-y-1"></div>
        </div>
      </div>
    </div>
  );
}
