'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

// --- TypeScript Interfaces ---
export interface RubricScores {
  hypothesis: number;
  pigment: number;
  analysis: number;
  graph: number;
}

export interface TeacherComments {
  hypothesis: string;
  general: string;
}

export interface GradingStudentItem {
  id: string;
  name: string;
  status: 'Late' | 'On Time' | 'Pending' | string;
  timeString: string;
  totalScore: number;
  graded: boolean;
  rubricScores: RubricScores;
  teacherComments: TeacherComments;
}

const INITIAL_STUDENTS: GradingStudentItem[] = [
  {
    id: '1',
    name: 'Amina Bello',
    status: 'Late',
    timeString: 'Submitted 4h late',
    totalScore: 70,
    graded: false,
    rubricScores: { hypothesis: 18, pigment: 10, analysis: 42, graph: 0 },
    teacherComments: {
      hypothesis:
        'Solid hypothesis, though you could clarify the independent variable slightly.',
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
    rubricScores: { hypothesis: 16, pigment: 10, analysis: 44, graph: 18 },
    teacherComments: {
      hypothesis: 'Good start, try using an If/Then/Because structure.',
      general: 'Well-organized lab report and clear data graph.',
    },
  },
  {
    id: '3',
    name: 'Carlos Vance',
    status: 'Pending',
    timeString: 'Submitted Oct 15',
    totalScore: 0,
    graded: false,
    rubricScores: { hypothesis: 0, pigment: 0, analysis: 0, graph: 0 },
    teacherComments: {
      hypothesis: '',
      general: '',
    },
  },
];

export default function TeacherStudentGradingView() {
  const searchParams = useSearchParams();
  const assignment = searchParams.get('assignment') || 'default';
  const grade = searchParams.get('class');
  const studentParam = searchParams.get('student');
  const subject = searchParams.get('subject');

  const storageKey = `grading_roster_${assignment}`;

  // Roster state persisted per assignment
  const [students, setStudents] =
    useState<GradingStudentItem[]>(INITIAL_STUDENTS);
  const [activeStudentId, setActiveStudentId] = useState<string>(
    studentParam || '1'
  );
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Load saved grades from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setStudents(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Failed to load saved grades:', error);
    }
  }, [storageKey]);

  // Sync active student if query param changes
  useEffect(() => {
    if (studentParam && students.some((s) => s.id === studentParam)) {
      setActiveStudentId(studentParam);
    }
  }, [studentParam, students]);

  const currentStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) || students[0],
    [students, activeStudentId]
  );

  // Local draft form states for the currently selected student
  const [rubricScores, setRubricScores] = useState<RubricScores>(
    currentStudent.rubricScores
  );
  const [teacherComments, setTeacherComments] = useState<TeacherComments>(
    currentStudent.teacherComments
  );

  // Sync draft form inputs whenever the active student changes
  useEffect(() => {
    if (currentStudent) {
      setRubricScores(currentStudent.rubricScores);
      setTeacherComments(currentStudent.teacherComments);
    }
  }, [currentStudent]);

  // Compute overall grade total reactively
  const totalCalculatedScore = useMemo(() => {
    return Object.values(rubricScores).reduce(
      (a, b) => Number(a) + Number(b),
      0
    );
  }, [rubricScores]);

  const handleScoreChange = (
    field: keyof RubricScores,
    value: string,
    max: number
  ) => {
    const parsed = Number(value) || 0;
    const clamped = Math.min(max, Math.max(0, parsed));
    setRubricScores((prev) => ({
      ...prev,
      [field]: clamped,
    }));
  };

  // Save handler: updates student record & persists to localStorage
  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedRoster = students.map((item) => {
      if (item.id !== currentStudent.id) return item;
      return {
        ...item,
        totalScore: totalCalculatedScore,
        graded: true,
        rubricScores: { ...rubricScores },
        teacherComments: { ...teacherComments },
      };
    });

    setStudents(updatedRoster);

    try {
      localStorage.setItem(storageKey, JSON.stringify(updatedRoster));
    } catch (error) {
      console.error('Failed to persist grades:', error);
    }

    setSaveBanner(`Saved grade (${totalCalculatedScore}/100) for ${currentStudent.name}`);
    setTimeout(() => setSaveBanner(null), 3500);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased flex flex-col">
      {/* SAVE CONFIRMATION TOAST BANNER */}
      {saveBanner && (
        <div className="bg-emerald-600 text-white px-6 py-2 text-xs font-bold flex items-center justify-between">
          <span>✓ {saveBanner}</span>
          <button
            type="button"
            onClick={() => setSaveBanner(null)}
            className="underline opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* LATE WARNING ROOT BANNER */}
      {currentStudent?.status === 'Late' && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center justify-between text-amber-900 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Image
              src="/images/alert.png"
              alt="Late submission warning"
              width={36}
              height={36}
              className="w-9 h-9 text-amber-600 animate-pulse object-contain"
            />
            <span>
              <strong>Late Submission:</strong> {currentStudent.name} submitted
              this assignment after the deadline ({currentStudent.timeString}).
              Late penalties may apply.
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
              Grading &amp; Review Workspace
            </h1>
            <p className="text-xs text-slate-500">
              Unit 3: Photosynthesis Lab Report
              {assignment !== 'default' ? ` • Assignment #${assignment}` : ''}
              {grade ? ` • Class ${grade}` : ''}
              {subject ? ` • ${subject}` : ''}
            </p>
          </div>
        </div>

        {/* Quick Student Roster Switcher */}
        <div className="flex items-center gap-2">
          {students.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveStudentId(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                s.id === activeStudentId
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{s.name}</span>
              {s.graded && (
                <span className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-full">
                  {s.totalScore}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      {/* WORKSPACE INTERFACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* STUDENT SUBMISSION READING CANVAS */}
        <main className="w-3/4 bg-slate-50 p-6 overflow-y-auto space-y-6">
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
                  {currentStudent?.graded ? ' • Graded' : ' • Needs Review'}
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
                <div className="h-4 w-4 bg-emerald-600 text-white rounded-full flex items-center justify-center shrink-0">
                  <Image
                    src="/images/check-circle.png"
                    alt="Correct selection"
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain"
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
                Question 3: Data Trends &amp; Analysis (Max 50 pts)
              </h4>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 leading-relaxed font-medium space-y-2">
                <p>
                  Our quantitative data matrix demonstrates a distinct positive
                  correlation between light proximity parameters and volumetric
                  gas displacements.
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
                  ⚠️ No file attached. The student skipped this element input
                  block.
                </div>
              ) : (
                <div className="border border-slate-200 bg-slate-50 rounded-xl p-3 text-xs font-medium text-slate-700 flex items-center gap-2">
                  📊 lab_chart_version2.pdf (1.4 MB)
                </div>
              )}
            </div>
          </div>
        </main>

        {/* LIVE GRADING & SCORE ENTRY WRAPPER */}
        <aside className="w-1/4 bg-white border-l border-slate-200 p-6 overflow-y-auto">
          <form
            onSubmit={handleSaveGrade}
            className="h-full flex flex-col justify-between"
          >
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

              {/* Rubric Score Inputs */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Rubric Breakdown
                </h3>
                {(
                  [
                    { key: 'hypothesis', label: 'Hypothesis', max: 20 },
                    { key: 'pigment', label: 'Core Target', max: 10 },
                    { key: 'analysis', label: 'Data Analysis', max: 50 },
                    { key: 'graph', label: 'Graph Attachment', max: 20 },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between text-xs"
                  >
                    <label
                      htmlFor={item.key}
                      className="font-semibold text-slate-700"
                    >
                      {item.label} (/{item.max})
                    </label>
                    <input
                      id={item.key}
                      type="number"
                      min={0}
                      max={item.max}
                      value={rubricScores[item.key]}
                      onChange={(e) =>
                        handleScoreChange(item.key, e.target.value, item.max)
                      }
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-right font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Feedback Comments */}
              <div className="space-y-2">
                <label
                  htmlFor="general-feedback"
                  className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
                >
                  <Image
                    src="/images/message-square.png"
                    alt="Feedback comments"
                    width={24}
                    height={24}
                    className="w-6 h-6 object-contain"
                  />
                  Feedback Comments
                </label>
                <textarea
                  id="general-feedback"
                  rows={4}
                  value={teacherComments.general}
                  onChange={(e) =>
                    setTeacherComments((prev) => ({
                      ...prev,
                      general: e.target.value,
                    }))
                  }
                  placeholder="Enter overall feedback for the student..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              {currentStudent?.graded ? 'Update Saved Grade' : 'Save & Submit Grade'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
