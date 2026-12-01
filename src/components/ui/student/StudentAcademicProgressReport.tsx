'use client';

import React, { useState } from 'react';
import Image from 'next/image';

// --- TypeScript Interfaces ---
interface AcademicRow {
  subject: string;
  currentGrade: string;
  previousGrade: string;
  comments: string;
}

interface SkillRow {
  skillArea: string;
  rating: string;
  remarks: string;
}

interface ProgressReportFormData {
  studentName?: string;
  studentId?: string;
  gradeClass?: string;
  section?: string;
  academicYear?: string;
  reportDate?: string;
  workingDays?: string;
  daysPresent?: string;
  daysAbsent?: string;
  attendancePercentage?: string;
  teacherComments?: string;
  parentComments?: string;
  classTeacher?: string;
  parentGuardian?: string;
  signatureDate?: string;
}

export default function StudentAcademicProgressReport(): React.JSX.Element {
  const [formData, setFormData] = useState<ProgressReportFormData>({});

  const [academicRows, setAcademicRows] = useState<AcademicRow[]>(
    Array.from({ length: 4 }, () => ({
      subject: '',
      currentGrade: '',
      previousGrade: '',
      comments: '',
    }))
  );

  const [skillRows, setSkillRows] = useState<SkillRow[]>(
    Array.from({ length: 4 }, () => ({
      skillArea: '',
      rating: '',
      remarks: '',
    }))
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAcademicRowChange = (
    index: number,
    field: keyof AcademicRow,
    value: string
  ): void => {
    setAcademicRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const handleSkillRowChange = (
    index: number,
    field: keyof SkillRow,
    value: string
  ): void => {
    setSkillRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const handlePrint = (): void => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col justify-center items-center font-sans">
      {/* Action Bar (hidden when printing) */}
      <div className="flex flex-row mb-3 print:hidden">
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer mr-2"
        >
          <Image
            className="w-8 h-8"
            src="/images/download.png"
            alt="Download or print report"
            width={32}
            height={32}
          />
          Download/Print Report
        </button>
      </div>

      {/* Main Report Container */}
      <div className="w-full max-w-4xl bg-[#E6F4F8] shadow-2xl rounded-sm overflow-hidden border border-cyan-200 relative pb-12 print:shadow-none">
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
                <h2 className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50">
                  {formData.studentName || 'PROGRESS REPORT'}
                </h2>
              </div>
              <div className="border-b md:border-b-0 md:border-r border-cyan-200">
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Student ID / Roll No.:
                </label>
                <h2 className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50">
                  {formData.studentId || 'STU-9402'}
                </h2>
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Grade / Class / Program:
                </label>
                <h2 className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50">
                  {formData.gradeClass || '11th - B'}
                </h2>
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
                  value={formData.section ?? ''}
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
                  value={formData.academicYear ?? ''}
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
                  value={formData.reportDate ?? ''}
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
                  name="workingDays"
                  value={formData.workingDays ?? ''}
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
                  name="daysPresent"
                  value={formData.daysPresent ?? ''}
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
                  name="daysAbsent"
                  value={formData.daysAbsent ?? ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Attendance Percentage:
                </label>
                <input
                  type="text"
                  name="attendancePercentage"
                  value={formData.attendancePercentage ?? ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none focus:bg-cyan-50"
                  placeholder="%"
                />
              </div>
            </div>
          </section>

          {/* 3. Academic Performance Overview Table */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Academic Performance Overview
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#33A2CC] text-white text-xs font-semibold">
                    <th className="p-2 border-r border-cyan-200 w-1/3">
                      Subject / Course
                    </th>
                    <th className="p-2 border-r border-cyan-200 text-center w-24">
                      Current Grade
                    </th>
                    <th className="p-2 border-r border-cyan-200 text-center w-24">
                      Previous Grade
                    </th>
                    <th className="p-2">Teacher Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {academicRows.map((row, index) => (
                    <tr key={index}>
                      <td className="p-1 border-r border-cyan-200">
                        <input
                          type="text"
                          value={row.subject}
                          onChange={(e) =>
                            handleAcademicRowChange(index, 'subject', e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm focus:outline-none"
                        />
                      </td>
                      <td className="p-1 border-r border-cyan-200">
                        <input
                          type="text"
                          value={row.currentGrade}
                          onChange={(e) =>
                            handleAcademicRowChange(
                              index,
                              'currentGrade',
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 text-sm text-center uppercase focus:outline-none"
                        />
                      </td>
                      <td className="p-1 border-r border-cyan-200">
                        <input
                          type="text"
                          value={row.previousGrade}
                          onChange={(e) =>
                            handleAcademicRowChange(
                              index,
                              'previousGrade',
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 text-sm text-center uppercase focus:outline-none"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={row.comments}
                          onChange={(e) =>
                            handleAcademicRowChange(index, 'comments', e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm focus:outline-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Skills & Competencies Assessment Table */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="bg-[#004466] text-white text-center py-1.5 font-bold tracking-wider text-sm">
              Skills & Competencies Assessment
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#33A2CC] text-white text-xs font-semibold">
                    <th className="p-2 border-r border-cyan-200 w-1/3">
                      Skill Area
                    </th>
                    <th className="p-2 border-r border-cyan-200 text-center w-32">
                      Rating
                    </th>
                    <th className="p-2">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {skillRows.map((row, index) => (
                    <tr key={index}>
                      <td className="p-1 border-r border-cyan-200">
                        <input
                          type="text"
                          value={row.skillArea}
                          onChange={(e) =>
                            handleSkillRowChange(index, 'skillArea', e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm focus:outline-none"
                        />
                      </td>
                      <td className="p-1 border-r border-cyan-200">
                        <input
                          type="text"
                          value={row.rating}
                          onChange={(e) =>
                            handleSkillRowChange(index, 'rating', e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm text-center focus:outline-none"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={row.remarks}
                          onChange={(e) =>
                            handleSkillRowChange(index, 'remarks', e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm focus:outline-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 5. Remarks/Comments Split Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Teacher's Comments */}
            <div className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
              <div className="bg-[#004466] text-white text-center py-1 font-bold text-xs tracking-wider">
                Teacher&apos;s Comments
              </div>
              <textarea
                rows={4}
                name="teacherComments"
                value={formData.teacherComments ?? ''}
                onChange={handleInputChange}
                className="w-full p-3 text-sm focus:outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Parent / Guardian Comments */}
            <div className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
              <div className="bg-[#004466] text-white text-center py-1 font-bold text-xs tracking-wider">
                Parent / Guardian Comments
              </div>
              <textarea
                rows={4}
                name="parentComments"
                value={formData.parentComments ?? ''}
                onChange={handleInputChange}
                className="w-full p-3 text-sm focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* 6. Footer Signatures Section */}
          <section className="border border-[#006699] rounded-sm overflow-hidden bg-white shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-cyan-200">
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Class Teacher:
                </label>
                <input
                  type="text"
                  name="classTeacher"
                  value={formData.classTeacher ?? ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Parent / Guardian:
                </label>
                <input
                  type="text"
                  name="parentGuardian"
                  value={formData.parentGuardian ?? ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block bg-[#33A2CC] text-white text-xs px-3 py-1 font-semibold">
                  Date:
                </label>
                <input
                  type="date"
                  name="signatureDate"
                  value={formData.signatureDate ?? ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 text-sm focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Decorative Bars */}
        <div className="absolute bottom-0 right-0 left-0 h-4 flex justify-between pointer-events-none">
          <div className="w-1/4 bg-[#004466] transform skew-x-12 translate-y-1"></div>
          <div className="w-1/3 bg-[#006699] transform skew-x-12 translate-y-1"></div>
        </div>
      </div>
    </div>
  );
}
