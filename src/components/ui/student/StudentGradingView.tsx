'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

// --- TypeScript Interfaces ---
type SubmissionStatus = 'Late' | 'On Time' | 'Pending';

interface StudentRosterItem {
  id: string;
  name: string;
  status: SubmissionStatus;
  timeString: string;
  totalScore: number;
  graded: boolean;
}

type RubricCriteria = 'hypothesis' | 'pigment' | 'analysis' | 'graph';

type RubricScores = Record<RubricCriteria, number>;

interface TeacherComments {
  hypothesis: string;
  general: string;
}

export default function StudentGradingView(): React.JSX.Element {
  // Mock Data: Class Roster
  const [students, setStudents] = useState<StudentRosterItem[]>([
    {
      id: '1',
      name: 'Amina Bello',
      status: 'Late',
      timeString: 'Submitted 4h late',
      totalScore: 0,
      graded: false,
    },
    {
      id: '2',
      name: 'John Doe',
      status: 'On Time',
      timeString: 'Submitted Oct 14',
      totalScore: 88,
      graded: true,
    },
    {
      id: '3',
      name: 'Carlos Vance',
      status: 'Pending',
      timeString: 'Submitted Oct 15',
      totalScore: 0,
      graded: false,
    },
  ]);

  const [activeStudentId, setActiveStudentId] = useState<string>('1');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Active Student Form Scoring States
  const [rubricScores, setRubricScores] = useState<RubricScores>({
    hypothesis: 18,
    pigment: 10,
    analysis: 42,
    graph: 0,
  });

  const [teacherComments, setTeacherComments] = useState<TeacherComments>({
    hypothesis:
      'Solid hypothesis, though you could clarify the independent variable slightly.',
    general:
      'Great overall analytical depth. Please make sure to upload your graph chart next time to receive full visual documentation credits.',
  });

  const currentStudent = students.find((s) => s.id === activeStudentId);
  const currentStudentIndex = students.findIndex((s) => s.id === activeStudentId);

  // Maximum caps defined by the template assignment design
  const maxScores: RubricScores = {
    hypothesis: 20,
    pigment: 10,
    analysis: 50,
    graph: 20,
  };

  const [totalCalculatedScore, setTotalCalculatedScore] = useState<number>(0);

  // Compute overall grade total reactively
  useEffect(() => {
    const sum = Object.values(rubricScores).reduce(
      (a, b) => Number(a) + Number(b),
      0
    );
    setTotalCalculatedScore(sum);
  }, [rubricScores]);

  const handleScoreChange = (
    criteria: RubricCriteria,
    val: string | number
  ): void => {
    const numericVal = Math.min(maxScores[criteria], Math.max(0, Number(val)));
    setRubricScores((prev) => ({ ...prev, [criteria]: numericVal }));
  };

  const submitFinalGrade = (): void => {
    if (!currentStudent) return;

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === activeStudentId) {
          return { ...s, graded: true, totalScore: totalCalculatedScore };
        }
        return s;
      })
    );
    alert(`Grade for ${currentStudent.name} successfully published to gradebook!`);
  };

  const handlePreviousStudent = (): void => {
    if (currentStudentIndex > 0) {
      setActiveStudentId(students[currentStudentIndex - 1].id);
    }
  };

  const handleNextStudent = (): void => {
    if (currentStudentIndex < students.length - 1) {
      setActiveStudentId(students[currentStudentIndex + 1].id);
    }
  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased flex flex-col">
      {/* LATE WARNING ROOT BANNER */}
      {currentStudent?.status === 'Late' && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center justify-between text-amber-900 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Image
              className="w-9 h-9 text-amber-600 animate-pulse"
              src="/images/alert.png"
              alt="Late submission alert"
              width={36}
              height={36}
            />
            <span>
              <strong>Late Submission:</strong> {currentStudent.name} submitted this
              assignment after the deadline ({currentStudent.timeString}). Late
              penalties may apply.
            </span>
          </div>
        </div>
      )}

      {/* TOP HEADER MENU */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white px-2.5 py-1 rounded-md text-xs font-bold tracking-wide">
            TEACHER CONSOLE
          </div>
          <div>
            <h1 className="font-bold text-slate-900 text-sm">
              Grading & Review Workspace
            </h1>
            <p className="text-xs text-slate-500">
              Unit 3: Photosynthesis Lab Report
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs text-slate-500 font-medium">
            Class Average: <span className="font-bold text-slate-800">82.4%</span>
          </div>
          <button
            type="button"
            onClick={submitFinalGrade}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm transition cursor-pointer"
          >
            <Image
              className="w-5 h-5"
              src="/images/paperplane.png"
              alt="Publish grade"
              width={20}
              height={20}
            />
            Publish & Release Grade
          </button>
        </div>
      </header>

      {/* THREE COLUMN GRID INTERFACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* COLUMN 1: STUDENT ROSTER VIEW SIDEBAR */}
        <aside className="w-1/4 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Image
                className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
                src="/images/search.png"
                alt="Search students"
                width={16}
                height={16}
              />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchTerm(e.target.value)
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {filteredStudents.map((student) => (
              <button
                type="button"
                key={student.id}
                onClick={() => setActiveStudentId(student.id)}
                className={`w-full p-4 text-left flex items-center justify-between transition border-l-4 cursor-pointer ${
                  activeStudentId === student.id
                    ? 'bg-indigo-50/40 border-indigo-600'
                    : 'border-transparent hover:bg-slate-50/70'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-900">
                    {student.name}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {student.timeString}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {student.graded ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      {student.totalScore} pts
                    </span>
                  ) : student.status === 'Late' ? (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100 flex items-center gap-1">
                      <Image
                        className="w-5 h-5"
                        src="/images/clock.png"
                        alt="Late status"
                        width={20}
                        height={20}
                      />
                      Late
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      Needs Review
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* COLUMN 2: STUDENT SUBMISSION READING CANVAS */}
        <main className="w-2/4 bg-slate-50 p-6 overflow-y-auto space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4 flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Reviewing Submission
                </span>
                <h2 className="text-lg font-black text-slate-900">
                  {currentStudent?.name}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                  Status
                </span>
                <span
                  className={`text-xs font-bold ${
                    currentStudent?.status === 'Late'
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {currentStudent?.status}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 tracking-wide uppercase">
                Question 1: Hypothesis Formulation (Max 20 pts)
              </h4>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 leading-relaxed font-medium">
                {currentStudent?.id === '1'
                  ? 'If the light intensity increases, then the speed of oxygen gas bubbles produced will increase exponentially because chloroplasts will absorb photons at a much faster rate up to an optimal saturation baseline.'
                  : 'I think that light will make the bubbles go up faster because plants like light to make food.'}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 tracking-wide uppercase">
                Question 2: Core Functional Target (Max 10 pts)
              </h4>
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800">
                <div className="h-4 w-4 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                  <Image
                    className="w-5 h-5"
                    src="/images/check-circle.png"
                    alt="Correct selection"
                    width={20}
                    height={20}
                  />
                </div>
                Selected Answer:{' '}
                <span className="underline decoration-emerald-500 font-bold">
                  Chlorophyll a
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 tracking-wide uppercase">
                Question 3: Data Trends & Analysis (Max 50 pts)
              </h4>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 leading-relaxed font-medium space-y-2">
                <p>
                  Our quantitative data matrix demonstrates a distinct positive
                  correlation between light proximity parameters and volumetric gas
                  displacements.
                </p>
                <p>
                  At 10cm distance, bubble production maximized at 48 counts per
                  minute. Conversely, shifting to 30cm degraded yield output
                  performance metrics down to 12 counts per minute.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 tracking-wide uppercase">
                Question 4: Graph Image Attachment (Max 20 pts)
              </h4>
              {currentStudent?.id === '1' ? (
                <div className="border border-dashed border-red-300 bg-red-50/30 rounded-xl p-4 text-center text-xs text-red-600 font-medium">
                  ⚠️ No file attached. The student skipped this element input block.
                </div>
              ) : (
                <div className="border border-slate-200 bg-slate-50 rounded-xl p-3 text-xs font-medium text-slate-700 flex items-center gap-2">
                  📊 lab_chart_version2.pdf (1.4 MB)
                </div>
              )}
            </div>
          </div>
        </main>

        {/* COLUMN 3: LIVE GRADING & SCORE ENTRY WRAPPER */}
        <aside className="w-1/4 bg-white border-l border-slate-200 p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-4 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Awarded Score
              </p>
              <div className="text-3xl font-black mt-1">
                {totalCalculatedScore}{' '}
                <span className="text-xs font-normal text-slate-500">
                  / 100 pts
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Itemized Criteria Rubric
              </h3>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Hypothesis
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Max {maxScores.hypothesis} pts
                  </span>
                </div>
                <input
                  type="number"
                  value={rubricScores.hypothesis}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleScoreChange('hypothesis', e.target.value)
                  }
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Target Check
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Max {maxScores.pigment} pts
                  </span>
                </div>
                <input
                  type="number"
                  value={rubricScores.pigment}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleScoreChange('pigment', e.target.value)
                  }
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Data Review
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Max {maxScores.analysis} pts
                  </span>
                </div>
                <input
                  type="number"
                  value={rubricScores.analysis}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleScoreChange('analysis', e.target.value)
                  }
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Graph Media
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Max {maxScores.graph} pts
                  </span>
                </div>
                <input
                  type="number"
                  value={rubricScores.graph}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleScoreChange('graph', e.target.value)
                  }
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Image
                  className="w-6 h-6"
                  src="/images/message-square.png"
                  alt="Feedback comments"
                  width={24}
                  height={24}
                />
                Feedback Comments
              </label>
              <textarea
                rows={4}
                value={teacherComments.general}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setTeacherComments({
                    ...teacherComments,
                    general: e.target.value,
                  })
                }
                placeholder="Type structured qualitative observations here..."
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex gap-2">
            <button
              type="button"
              onClick={handlePreviousStudent}
              disabled={currentStudentIndex <= 0}
              className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Image
                className="w-5 h-5"
                src="/images/back.png"
                alt="Previous student"
                width={20}
                height={20}
              />
              Previous
            </button>
            <button
              type="button"
              onClick={handleNextStudent}
              disabled={currentStudentIndex >= students.length - 1}
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next Student
              <Image
                className="w-5 h-5"
                src="/images/forward.png"
                alt="Next student"
                width={20}
                height={20}
              />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
