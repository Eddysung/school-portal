'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useParams, useSearchParams } from 'next/navigation';

// --- TypeScript Interfaces ---
interface PortalUser {
  id?: string | number;
  studentId?: string;
  firstName?: string;
  lastName?: string;
  grade?: string;
  [key: string]: unknown;
}

export type CanvasBlockType =
  | 'text'
  | 'media'
  | 'short-answer'
  | 'rich-text'
  | 'multiple-choice'
  | 'upload'
  | 'divider'
  | string;

export interface CanvasBlock {
  id: string;
  type: CanvasBlockType;
  label?: string;
  placeholder?: string;
  question?: string;
  content?: string | null;
  options?: string[];
  correctOptionIndex?: number;
  selectedOptionIndex?: number;
  earnedPoints?: number;
  maxPoints?: number;
  [key: string]: unknown;
}

interface AssignmentItem {
  id: string;
  title: string;
  instructions: string;
  due_date: string;
  points: number;
  teacher_id: string;
  subject_id: string;
  created_at: string;
  canvasBlocks: CanvasBlock[];
}

interface SubmissionRecord {
  id: string;
  assignment_id: string;
  student_id: string;
  point_earned: number;
  teacher_feedback: string;
  status: 'pending' | 'submitted' | 'graded' | string;
  submitted_at: string;
  points: number;
  created_at: string;
  canvasBlocks: CanvasBlock[];
}

const ASSIGNMENT_STORAGE_KEY = '@teacher_assignment_v1_data';
const SUBMISSION_STORAGE_KEY = '@student_submission_v1_data';
const PORTAL_USER_KEY = 'portal_user';

function StudentResultContent(): React.JSX.Element {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const searchParams = useSearchParams();

  const assignmentId =
    (typeof params?.id === 'string' && params.id) ||
    searchParams.get('assignmentId') ||
    searchParams.get('assignment') ||
    '';

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<PortalUser | null>(null);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(assignmentId);

  useEffect(() => {
    try {
      const savedUserRaw = localStorage.getItem(PORTAL_USER_KEY);
      const parsedUser: PortalUser | null = savedUserRaw
        ? JSON.parse(savedUserRaw)
        : null;
      setUser(parsedUser);

      const storedAssignmentsRaw = localStorage.getItem(ASSIGNMENT_STORAGE_KEY);
      const parsedAssignments: AssignmentItem[] = storedAssignmentsRaw
        ? JSON.parse(storedAssignmentsRaw)
        : [];
      const validAssignments = Array.isArray(parsedAssignments)
        ? parsedAssignments
        : [];
      setAssignments(validAssignments);

      const storedSubmissionsRaw = localStorage.getItem(SUBMISSION_STORAGE_KEY);
      const parsedSubmissions: SubmissionRecord[] = storedSubmissionsRaw
        ? JSON.parse(storedSubmissionsRaw)
        : [];
      const validSubmissions = Array.isArray(parsedSubmissions)
        ? parsedSubmissions
        : [];
      setSubmissions(validSubmissions);

      // Filter submissions belonging to the logged-in student
      const userIdentifiers = [
        parsedUser?.id !== undefined ? String(parsedUser.id) : '',
        parsedUser?.studentId ? String(parsedUser.studentId) : '',
      ].filter(Boolean);

      const studentSubs =
        userIdentifiers.length > 0
          ? validSubmissions.filter((sub) =>
              userIdentifiers.includes(String(sub.student_id))
            )
          : validSubmissions;

      if (!assignmentId && studentSubs.length > 0) {
        setSelectedAssignmentId(studentSubs[0].assignment_id);
      } else if (!assignmentId && validAssignments.length > 0) {
        setSelectedAssignmentId(validAssignments[0].id);
      }
    } catch (error) {
      console.error('Failed to load student assignment results:', error);
    } finally {
      setIsLoading(false);
    }
  }, [assignmentId]);

  // All submissions belonging to the logged-in student
  const studentSubmissions = useMemo(() => {
    const userIdentifiers = [
      user?.id !== undefined ? String(user.id) : '',
      user?.studentId ? String(user.studentId) : '',
    ].filter(Boolean);

    if (userIdentifiers.length === 0) return submissions;
    return submissions.filter((sub) =>
      userIdentifiers.includes(String(sub.student_id))
    );
  }, [submissions, user]);

  // Active assignment & matching submission
  const activeAssignment = useMemo(
    () =>
      assignments.find((a) => a.id === selectedAssignmentId) ??
      assignments[0] ??
      null,
    [assignments, selectedAssignmentId]
  );

  const activeSubmission = useMemo(
    () =>
      studentSubmissions.find(
        (sub) => sub.assignment_id === activeAssignment?.id
      ) ?? null,
    [studentSubmissions, activeAssignment]
  );

  // Merge template blocks with student submission blocks so correctOptionIndex & question prompts are always present
  const mergedBlocks = useMemo(() => {
    const templateBlocks = activeAssignment?.canvasBlocks ?? [];
    const subBlocks = activeSubmission?.canvasBlocks ?? [];

    if (templateBlocks.length === 0) return subBlocks;

    return templateBlocks.map((tmpl) => {
      const match = subBlocks.find((sb) => sb.id === tmpl.id);
      return {
        ...tmpl,
        ...match,
        question: tmpl.question || match?.question,
        options: tmpl.options || match?.options,
        correctOptionIndex:
          tmpl.correctOptionIndex !== undefined
            ? tmpl.correctOptionIndex
            : match?.correctOptionIndex,
      };
    });
  }, [activeAssignment, activeSubmission]);

  const isGraded = activeSubmission?.status === 'graded';
  const maxPoints = activeSubmission?.points ?? activeAssignment?.points ?? 100;
  const earnedPoints = activeSubmission?.point_earned ?? 0;
  const percentage =
    maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;

  // Multiple choice summary stats
  const mcStats = useMemo(() => {
    const mcBlocks = mergedBlocks.filter((b) => b.type === 'multiple-choice');
    const correct = mcBlocks.filter(
      (b) =>
        b.correctOptionIndex !== undefined &&
        b.selectedOptionIndex === b.correctOptionIndex
    ).length;
    return { total: mcBlocks.length, correct };
  }, [mergedBlocks]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs font-medium text-slate-500">
        Loading your assignment results...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col">
      {/* TOP NAVIGATION HEADER */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
            <Image
              src="/images/bookopen.png"
              alt="Results icon"
              width={28}
              height={28}
              className="w-7 h-7 object-contain"
            />
          </div>
          <div>
            <h1 className="font-bold text-base text-slate-900">
              Assignment Results & Feedback
            </h1>
            <p className="text-xs text-slate-500">
              {user?.firstName
                ? `${user.firstName} ${user.lastName || ''}`
                : 'Student Portal'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Assignment Switcher if multiple submissions exist */}
          {studentSubmissions.length > 1 && (
            <select
              value={activeAssignment?.id || ''}
              onChange={(e) => setSelectedAssignmentId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
            >
              {studentSubmissions.map((sub) => {
                const matchAssign = assignments.find(
                  (a) => a.id === sub.assignment_id
                );
                return (
                  <option key={sub.id} value={sub.assignment_id}>
                    {matchAssign?.title || `Assignment #${sub.assignment_id}`}
                  </option>
                );
              })}
            </select>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 shadow-xs transition cursor-pointer"
          >
            <Image
              src="/images/download.png"
              alt="Print results"
              width={18}
              height={18}
              className="w-4 h-4 object-contain"
            />
            Print Report
          </button>

          <button
            type="button"
            onClick={() => router.back()}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
          >
            Back
          </button>
        </div>
      </header>

      {/* MAIN CONTENT BODY */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 space-y-6">
        {!activeSubmission ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-xs">
            <p className="text-sm font-bold text-slate-800">
              No submission found for this assignment yet.
            </p>
            <p className="text-xs text-slate-500">
              Once you submit your work and your teacher publishes your grade, your score and feedback will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* PENDING REVIEW NOTICE BANNER */}
            {!isGraded && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between text-amber-900 text-xs">
                <div className="flex items-center gap-2.5">
                  <Image
                    src="/images/clock.png"
                    alt="Pending review"
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain"
                  />
                  <span>
                    <strong>Awaiting Final Teacher Review:</strong> Your assignment has been submitted. Final score and comments will unlock once your teacher publishes the grade.
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] uppercase shrink-0">
                  Submitted
                </span>
              </div>
            )}

            {/* SCORE & SUMMARY HEADER CARD */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      isGraded
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    }`}
                  >
                    {isGraded ? 'Graded & Published' : 'Submitted'}
                  </span>
                  <span className="text-xs text-slate-400">
                    Submitted on{' '}
                    {new Date(activeSubmission.submitted_at).toLocaleDateString(
                      'en-GB',
                      {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      }
                    )}
                  </span>
                </div>

                <h2 className="text-2xl font-black text-slate-900">
                  {activeAssignment?.title || 'Assignment Result'}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeAssignment?.instructions}
                </p>

                {mcStats.total > 0 && (
                  <div className="pt-2 flex items-center gap-4 text-xs text-slate-600">
                    <span className="bg-slate-100 px-3 py-1 rounded-lg font-semibold">
                      Multiple Choice: {mcStats.correct} / {mcStats.total} Correct
                    </span>
                  </div>
                )}
              </div>

              {/* SCORE BADGE BOX */}
              <div className="md:col-span-4 bg-slate-900 text-white rounded-2xl p-5 text-center space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {isGraded ? 'Final Published Score' : 'Provisional Score'}
                </p>
                {isGraded ? (
                  <>
                    <div className="text-3xl font-black">
                      {earnedPoints}{' '}
                      <span className="text-sm font-normal text-slate-400">
                        / {maxPoints} pts
                      </span>
                    </div>
                    <div className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                      {percentage}%
                    </div>
                  </>
                ) : (
                  <div className="py-2 text-sm font-bold text-amber-300">
                    Pending Grade
                  </div>
                )}
              </div>
            </section>

            {/* TEACHER FEEDBACK CALLOUT */}
            {isGraded && activeSubmission.teacher_feedback && (
              <section className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs uppercase tracking-wider">
                  <Image
                    src="/images/message-square.png"
                    alt="Teacher feedback"
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain"
                  />
                  Teacher Feedback
                </div>
                <p className="text-sm text-indigo-950 leading-relaxed whitespace-pre-line">
                  {activeSubmission.teacher_feedback}
                </p>
              </section>
            )}

            {/* ANSWER BREAKDOWN SECTION */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Question-by-Question Breakdown
                </h3>
                <span className="text-xs text-slate-400">
                  {mergedBlocks.filter((b) => b.type !== 'divider').length} items
                </span>
              </div>

              <div className="space-y-5">
                {mergedBlocks.map((block, index) => {
                  if (block.type === 'divider') {
                    return <hr key={block.id} className="border-slate-200" />;
                  }

                  if (block.type === 'text') {
                    return (
                      <div
                        key={block.id}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 whitespace-pre-line"
                      >
                        {block.content}
                      </div>
                    );
                  }

                  if (block.type === 'media' && block.content) {
                    return (
                      <div
                        key={block.id}
                        className="rounded-xl overflow-hidden border border-slate-200"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={block.content}
                          alt="Assignment reference media"
                          className="max-h-72 w-full object-contain bg-slate-50"
                        />
                      </div>
                    );
                  }

                  // Multiple Choice Breakdown
                  if (block.type === 'multiple-choice') {
                    const hasAnswerKey = block.correctOptionIndex !== undefined;
                    const isCorrect =
                      hasAnswerKey &&
                      block.selectedOptionIndex === block.correctOptionIndex;

                    return (
                      <div
                        key={block.id}
                        className="border border-slate-200 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-bold text-slate-900">
                            {index + 1}. {block.question || block.label}
                          </p>
                          {isGraded && hasAnswerKey && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                                isCorrect
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {isCorrect ? '✓ Correct' : '✕ Incorrect'}
                            </span>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          {block.options?.map((opt, oIdx) => {
                            const isSelected =
                              block.selectedOptionIndex === oIdx ||
                              (block.selectedOptionIndex === undefined &&
                                block.content === opt);
                            const isActualCorrect =
                              isGraded && block.correctOptionIndex === oIdx;

                            let optionStyle =
                              'border-slate-200 bg-white text-slate-700';
                            if (isGraded) {
                              if (isActualCorrect) {
                                optionStyle =
                                  'border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold';
                              } else if (isSelected && !isActualCorrect) {
                                optionStyle =
                                  'border-rose-300 bg-rose-50 text-rose-900';
                              }
                            } else if (isSelected) {
                              optionStyle =
                                'border-indigo-300 bg-indigo-50 text-indigo-900 font-semibold';
                            }

                            return (
                              <div
                                key={oIdx}
                                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs ${optionStyle}`}
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                                      isSelected
                                        ? 'border-indigo-600 bg-indigo-600'
                                        : 'border-slate-300'
                                    }`}
                                  >
                                    {isSelected && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                    )}
                                  </span>
                                  <span>{opt}</span>
                                </div>

                                <div className="flex items-center gap-2 text-[10px] font-bold uppercase">
                                  {isSelected && (
                                    <span className="text-slate-500">
                                      Your Choice
                                    </span>
                                  )}
                                  {isActualCorrect && (
                                    <span className="text-emerald-700">
                                      Correct Answer
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  // Short Answer / Rich Text Breakdown
                  if (
                    block.type === 'short-answer' ||
                    block.type === 'rich-text'
                  ) {
                    return (
                      <div
                        key={block.id}
                        className="border border-slate-200 rounded-xl p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {index + 1}. {block.question || block.label}
                          </p>
                          {isGraded && typeof block.earnedPoints === 'number' && (
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                              {block.earnedPoints}
                              {block.maxPoints ? ` / ${block.maxPoints}` : ''} pts
                            </span>
                          )}
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 whitespace-pre-line">
                          {block.content ? (
                            block.content
                          ) : (
                            <span className="italic text-slate-400">
                              No answer submitted.
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // File Upload Breakdown
                  if (block.type === 'upload') {
                    return (
                      <div
                        key={block.id}
                        className="border border-slate-200 rounded-xl p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {index + 1}. {block.question || block.label}
                          </p>
                          {isGraded && typeof block.earnedPoints === 'number' && (
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                              {block.earnedPoints}
                              {block.maxPoints ? ` / ${block.maxPoints}` : ''} pts
                            </span>
                          )}
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-medium text-slate-700">
                          {block.content ? (
                            <>📎 Submitted File: {block.content}</>
                          ) : (
                            <span className="italic text-slate-400">
                              No file uploaded.
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default function StudentAssignmentResults(): React.JSX.Element {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-xs text-slate-500">
          Loading assignment results...
        </div>
      }
    >
      <StudentResultContent />
    </Suspense>
  );
}
