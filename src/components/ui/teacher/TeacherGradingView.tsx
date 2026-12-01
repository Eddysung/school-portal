'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

// TypeScript Interfaces & Types
type SubmissionStatus = 'Late' | 'On Time' | 'Pending';
type RubricCriteria = 'hypothesis' | 'pigment' | 'analysis' | 'graph';

type RubricScores = Record<RubricCriteria, number>;

interface TeacherComments {
  hypothesis: string;
  general: string;
}

interface Student {
  id: string;
  name: string;
  status: SubmissionStatus;
  timeString: string;
  totalScore: number;
  graded: boolean;
  rubricScores: RubricScores;
  teacherComments: TeacherComments;
}

const STORAGE_KEY = 'teacher_grading_roster_v1';

const INITIAL_STUDENTS: Student[] = [
  {
    id: '1',
    name: 'Amina Bello',
    status: 'Late',
    timeString: 'Submitted 4h late',
    totalScore: 70,
    graded: false,
    rubricScores: {
      hypothesis: 18,
      pigment: 10,
      analysis: 42,
      graph: 0,
    },
    teacherComments: {
      hypothesis: 'Solid hypothesis, though you could clarify the independent variable slightly.',
      general:
        'Great overall analytical depth. Please make sure to upload your graph chart next time to receive full visual documentation credits.',
    },
  },
  {
    id: '2',
    name: 'John Doe',
    status: 'On Time',
    timeString: 'Submitted Oct 14',
    totalScore: 88,
    graded: true,
    rubricScores: {
      hypothesis: 15,
      pigment: 10,
      analysis: 45,
      graph: 18,
    },
    teacherComments: {
      hypothesis: 'Try framing your hypothesis using a clearer "If... then... because..." structure.',
      general: 'Well-organized lab chart and strong data measurements.',
    },
  },
  {
    id: '3',
    name: 'Carlos Vance',
    status: 'Pending',
    timeString: 'Submitted Oct 15',
    totalScore: 0,
    graded: false,
    rubricScores: {
      hypothesis: 0,
      pigment: 0,
      analysis: 0,
      graph: 0,
    },
    teacherComments: {
      hypothesis: '',
      general: '',
    },
  },
];

function TeacherGradingContent() {
  const searchParams = useSearchParams();
  const assignment = searchParams.get('assignment');
  const grade = searchParams.get('class');
  const studentParam = searchParams.get('student');
  const subject = searchParams.get('subject');

  // Mock Data: Class Roster with per-student rubric & comment persistence
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  const [activeStudentId, setActiveStudentId] = useState<string>(studentParam || '1');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Hydrate roster state from localStorage on client mount
  useEffect(() => {
    try {
      const savedRoster = localStorage.getItem(STORAGE_KEY);
      if (savedRoster) {
        const parsed = JSON.parse(savedRoster) as Student[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setStudents(parsed);
        }
      }
    } catch (error) {
      console.error('Failed to load saved grades from localStorage:', error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Sync roster updates back to localStorage after initial hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch (error) {
      console.error('Failed to persist grades to localStorage:', error);
    }
  }, [students, isHydrated]);

  // Keep activeStudentId aligned if query parameter changes
  useEffect(() => {
    if (studentParam && students.some((s) => s.id === studentParam)) {
      setActiveStudentId(studentParam);
    }
  }, [studentParam, students]);

  // Maximum caps defined by the template assignment design
  const maxScores: RubricScores = {
    hypothesis: 20,
    pigment: 10,
    analysis: 50,
    graph: 20,
  };

  const currentStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) ?? students[0],
    [students, activeStudentId]
  );

  const currentIndex = useMemo(
    () => students.findIndex((s) => s.id === currentStudent?.id),
    [students, currentStudent]
  );

  // Dynamically calculate Class Average across all graded students
  const { classAverage, gradedCount } = useMemo(() => {
    const gradedStudents = students.filter((s) => s.graded);
    if (gradedStudents.length === 0) {
      return { classAverage: null, gradedCount: 0 };
    }
    const sum = gradedStudents.reduce((acc, s) => acc + s.totalScore, 0);
    return {
      classAverage: (sum / gradedStudents.length).toFixed(1),
      gradedCount: gradedStudents.length,
    };
  }, [students]);

  const totalCalculatedScore = useMemo(() => {
    if (!currentStudent) return 0;
    return Object.values(currentStudent.rubricScores).reduce(
      (a, b) => Number(a) + Number(b),
      0
    );
  }, [currentStudent]);

  const handleScoreChange = (criteria: RubricCriteria, val: string) => {
    if (!currentStudent) return;
    const numericVal = Math.min(maxScores[criteria], Math.max(0, Number(val) || 0));

    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== currentStudent.id) return student;

        const updatedScores: RubricScores = {
          ...student.rubricScores,
          [criteria]: numericVal,
        };
        const updatedTotal = Object.values(updatedScores).reduce(
          (a, b) => Number(a) + Number(b),
          0
        );

        return {
          ...student,
          rubricScores: updatedScores,
          totalScore: updatedTotal,
        };
      })
    );
  };

  const handleCommentChange = (field: keyof TeacherComments, val: string) => {
    if (!currentStudent) return;

    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== currentStudent.id) return student;

        return {
          ...student,
          teacherComments: {
            ...student.teacherComments,
            [field]: val,
          },
        };
      })
    );
  };

  const submitFinalGrade = () => {
    if (!currentStudent) return;

    setStudents((prev) =>
      prev.map((s) =>
        s.id === currentStudent.id
          ? { ...s, graded: true, totalScore: totalCalculatedScore }
          : s
      )
    );
    alert(`Grade for ${currentStudent.name} (${totalCalculatedScore} pts) successfully published to gradebook!`);
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStudents(INITIAL_STUDENTS);
  };

  const handleNavigateStudent = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentIndex > 0) {
      setActiveStudentId(students[currentIndex - 1].id);
    } else if (direction === 'next' && currentIndex < students.length - 1) {
      setActiveStudentId(students[currentIndex + 1].id);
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
              src="/images/alert.png"
              alt="Late submission alert"
              width={36}
              height={36}
              className="w-9 h-9 animate-pulse"
            />
            <span>
              <strong>Late Submission:</strong> {currentStudent.name} submitted this assignment after the deadline ({currentStudent.timeString}). Late penalties may apply.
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
            <h1 className="font-bold text-slate-900 text-sm">Grading & Review Workspace</h1>
            <p className="text-xs text-slate-500">
              {assignment || 'Unit 3: Photosynthesis Lab Report'}
              {subject && ` • ${subject}`}
              {grade && ` (${grade})`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs text-slate-500 font-medium">
            Class Average:{' '}
            <span className="font-bold text-slate-800">
              {classAverage !== null ? `${classAverage}%` : '—'}
            </span>{' '}
            <span className="text-[11px] text-slate-400">
              ({gradedCount}/{students.length} graded)
            </span>
          </div>

          <button
            onClick={handleResetDemoData}
            title="Clear saved localStorage progress and restore defaults"
            className="px-3 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Reset Saved
          </button>

          <button
            onClick={submitFinalGrade}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm transition cursor-pointer"
          >
            <Image src="/images/paperplane.png" alt="Publish grade" width={20} height={20} className="w-5 h-5" />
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
                src="/images/search.png"
                alt="Search icon"
                width={16}
                height={16}
                className="w-4 h-4 absolute left-3 top-2.5"
              />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {filteredStudents.map((student) => (
              <button
                key={student.id}
                onClick={() => setActiveStudentId(student.id)}
                className={`w-full p-4 text-left flex items-center justify-between transition border-l-4 cursor-pointer ${
                  currentStudent?.id === student.id
                    ? 'bg-indigo-50/40 border-indigo-600'
                    : 'border-transparent hover:bg-slate-50/70'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-900">{student.name}</p>
                  <p className="text-[10px] text-slate-400">{student.timeString}</p>
                </div>
                <div className="flex items-center gap-2">
                  {student.graded ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                      {student.totalScore} pts
                    </span>
                  ) : student.totalScore > 0 ? (
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                      Draft: {student.totalScore} pts
                    </span>
                  ) : student.status === 'Late' ? (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100 flex items-center gap-1">
                      <Image src="/images/clock.png" alt="Late clock" width={20} height={20} className="w-5 h-5" />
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
                <h2 className="text-lg font-black text-slate-900">{currentStudent?.name}</h2>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                  Status
                </span>
                <span
                  className={`text-xs font-bold ${
                    currentStudent?.status === 'Late' ? 'text-amber-600' : 'text-emerald-600'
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
                  <Image src="/images/check-circle.png" alt="Checked" width={20} height={20} className="w-5 h-5" />
                </div>
                Selected Answer: <span className="underline decoration-emerald-500 font-bold">Chlorophyll a</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 tracking-wide uppercase">
                Question 3: Data Trends & Analysis (Max 50 pts)
              </h4>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 leading-relaxed font-medium space-y-2">
                <p>
                  Our quantitative data matrix demonstrates a distinct positive correlation between light proximity parameters and volumetric gas displacements.
                </p>
                <p>
                  At 10cm distance, bubble production maximized at 48 counts per minute. Conversely, shifting to 30cm degraded yield output performance metrics down to 12 counts per minute.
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
                {totalCalculatedScore} <span className="text-xs font-normal text-slate-500">/ 100 pts</span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Itemized Criteria Rubric
              </h3>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">Hypothesis</label>
                  <span className="text-[10px] text-slate-400">Max {maxScores.hypothesis} pts</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={maxScores.hypothesis}
                  value={currentStudent?.rubricScores.hypothesis ?? 0}
                  onChange={(e) => handleScoreChange('hypothesis', e.target.value)}
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">Target Check</label>
                  <span className="text-[10px] text-slate-400">Max {maxScores.pigment} pts</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={maxScores.pigment}
                  value={currentStudent?.rubricScores.pigment ?? 0}
                  onChange={(e) => handleScoreChange('pigment', e.target.value)}
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">Data Review</label>
                  <span className="text-[10px] text-slate-400">Max {maxScores.analysis} pts</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={maxScores.analysis}
                  value={currentStudent?.rubricScores.analysis ?? 0}
                  onChange={(e) => handleScoreChange('analysis', e.target.value)}
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-700">Graph Media</label>
                  <span className="text-[10px] text-slate-400">Max {maxScores.graph} pts</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={maxScores.graph}
                  value={currentStudent?.rubricScores.graph ?? 0}
                  onChange={(e) => handleScoreChange('graph', e.target.value)}
                  className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Image src="/images/message-square.png" alt="Comment icon" width={24} height={24} className="w-6 h-6" />
                Feedback Comments
              </label>
              <textarea
                rows={4}
                value={currentStudent?.teacherComments.general ?? ''}
                onChange={(e) => handleCommentChange('general', e.target.value)}
                placeholder="Type structured qualitative observations here..."
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex gap-2">
            <button
              onClick={() => handleNavigateStudent('prev')}
              disabled={currentIndex <= 0}
              className="flex-1 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <Image src="/images/back.png" alt="Previous" width={20} height={20} className="w-5 h-5" />
              Previous
            </button>
            <button
              onClick={() => handleNavigateStudent('next')}
              disabled={currentIndex >= students.length - 1}
              className="flex-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              Next Student
              <Image src="/images/forward.png" alt="Next" width={20} height={20} className="w-5 h-5" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

// Wrapped in Suspense to support useSearchParams() during Next.js static generation
export default function TeacherGradingView() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Loading grading workspace...</div>}>
      <TeacherGradingContent />
    </Suspense>
  );
}
