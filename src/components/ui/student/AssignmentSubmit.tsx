'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter, useParams, useSearchParams } from 'next/navigation';

// --- TypeScript Interfaces ---
interface PortalUser {
  id?: string;
  firstName?: string;
  lastName?: string;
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
  content?: string | File | null;
  options?: string[];
  correctOptionIndex?: number;
  selectedOptionIndex?: number;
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

interface SubmissionFormData {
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

const STORAGE_KEY = '@teacher_assignment_v1_data';
const SUBMISSION_STORAGE_KEY = '@student_submission_v1_data';

export default function AssignmentSubmit(): React.JSX.Element {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';
  const searchParams = useSearchParams();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [assignment, setAssignment] = useState<AssignmentItem[]>([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [user, setUser] = useState<PortalUser | null>(null);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Assignment Details State
  const [formData, setFormData] = useState<AssignmentItem>({
    id,
    title: 'Example Assignment title',
    instructions: 'Example Assignment Instruction',
    due_date: '',
    points: 100,
    teacher_id: '',
    subject_id: '',
    created_at: '',
    canvasBlocks: [],
  });

  // Center Canvas Blocks State
  const [canvasBlocks, setCanvasBlocks] = useState<CanvasBlock[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Student Submission State
  const [formSubData, setFormSubData] = useState<SubmissionFormData>({
    id: '',
    assignment_id: id,
    student_id: '',
    point_earned: 0,
    teacher_feedback: '',
    status: 'pending',
    submitted_at: '',
    points: 100,
    created_at: '',
    canvasBlocks: [],
  });

  const isLocked = isSubmitting || formSuccess;

  // Load existing data safely on client mount
  useEffect(() => {
    setIsLoading(true);

    const savedUserRaw = localStorage.getItem('portal_user');
    const parsedUser: PortalUser | null = savedUserRaw
      ? JSON.parse(savedUserRaw)
      : null;
    setUser(parsedUser);

    const currentStudentId = parsedUser?.id ?? 'unknown_student';

    const storedAssignment = localStorage.getItem(STORAGE_KEY);
    if (storedAssignment) {
      const parsedAssignment: AssignmentItem[] = JSON.parse(storedAssignment);
      setAssignment(parsedAssignment);

      if (id) {
        const targetAssignment = parsedAssignment.find((u) => u.id === id);

        if (targetAssignment) {
          setIsEditing(true);
          setFormData({
            id: targetAssignment.id,
            title: targetAssignment.title,
            instructions: targetAssignment.instructions,
            due_date: targetAssignment.due_date,
            points: targetAssignment.points,
            teacher_id: targetAssignment.teacher_id,
            subject_id: targetAssignment.subject_id,
            created_at: targetAssignment.created_at,
            canvasBlocks: targetAssignment.canvasBlocks ?? [],
          });

          // Check if this student has already submitted this assignment
          const storedSubmissionsRaw = localStorage.getItem(
            SUBMISSION_STORAGE_KEY
          );
          const parsedSubmissions: SubmissionFormData[] = storedSubmissionsRaw
            ? JSON.parse(storedSubmissionsRaw)
            : [];

          const existingSubmission = parsedSubmissions.find(
            (sub) =>
              sub.assignment_id === id && sub.student_id === currentStudentId
          );

          if (existingSubmission) {
            setFormSubData(existingSubmission);
            setCanvasBlocks(
              existingSubmission.canvasBlocks ??
                targetAssignment.canvasBlocks ??
                []
            );
            setFormSuccess(true);
          } else {
            setCanvasBlocks(targetAssignment.canvasBlocks ?? []);
          }
        } else {
          alert('Assignment not found!');
          router.push('/teacher/assignments');
        }
      }
    }

    setIsLoading(false);
  }, [id, router]);

  // State content updater function
  const handleBlockChange = (
    blockId: string,
    newContent: string | File | null
  ): void => {
    if (isLocked) return;
    setCanvasBlocks((prevBlocks) =>
      prevBlocks.map((block) =>
        block.id === blockId ? { ...block, content: newContent } : block
      )
    );
  };

  // File capture input handler
  const handleFileChange = (blockId: string, file: File | undefined): void => {
    if (isLocked || !file) return;
    handleBlockChange(blockId, file);
  };

  // Helper to save current state to localStorage
  const saveToStorage = (updatedAssignment: AssignmentItem[]): void => {
    setAssignment(updatedAssignment);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAssignment));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    if (isLocked) return;

    setIsSubmitting(true);

    const mcBlocks = canvasBlocks.filter((b) => b.type === 'multiple-choice');
    const hasManualBlocks = canvasBlocks.some((b) =>
      ['short-answer', 'rich-text', 'upload'].includes(b.type)
    );

    let autoEarnedPoints = 0;
    if (mcBlocks.length > 0 && !hasManualBlocks) {
      const pointsPerQuestion = formData.points / mcBlocks.length;
      mcBlocks.forEach((b) => {
        if (
          b.correctOptionIndex !== undefined &&
          b.selectedOptionIndex === b.correctOptionIndex
        ) {
          autoEarnedPoints += pointsPerQuestion;
        }
      });
    }

    const now = new Date().toISOString();
    const submissionRecord: SubmissionFormData = {
      ...formSubData,
      id: formSubData.id || `sub_${Date.now()}`,
      assignment_id: formData.id,
      student_id: user?.id ?? 'unknown_student',
      point_earned: Math.round(autoEarnedPoints),
      status: !hasManualBlocks && mcBlocks.length > 0 ? 'graded' : 'submitted',
      submitted_at: now,
      created_at: formSubData.created_at || now,
      points: formData.points,
      canvasBlocks: canvasBlocks.map((block) => ({
        ...block,
        content:
          block.content instanceof File ? block.content.name : block.content,
      })),
    };

    const existingRaw = localStorage.getItem(SUBMISSION_STORAGE_KEY);
    const existingList: SubmissionFormData[] = existingRaw
      ? JSON.parse(existingRaw)
      : [];
    localStorage.setItem(
      SUBMISSION_STORAGE_KEY,
      JSON.stringify([...existingList, submissionRecord])
    );

    setFormSubData(submissionRecord);
    setFormSuccess(true);
    setIsSubmitting(false);
    alert('Assignment submitted successfully!');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col">
      {/* GLOBAL TOP ACTION BAR */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
            <Image
              className="w-8 h-8"
              src="/images/bookopen.png"
              alt="Assignment icon"
              width={32}
              height={32}
            />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900">Workspace</h1>
            <p className="text-xs text-slate-500">Assignment Submission Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {formSuccess && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              Submitted{' '}
              {formSubData.submitted_at
                ? `on ${new Date(formSubData.submitted_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </span>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 shadow-xs transition cursor-pointer"
          >
            <Image
              className="w-8 h-8"
              src="/images/download.png"
              alt="Print assignment"
              width={32}
              height={32}
            />
            Print
          </button>
        </div>
      </header>

      {/* THREE-COLUMN WORKSPACE FRAMEWORK */}
      <div className="flex-1 flex overflow-hidden">
        <div className="bg-slate-100 w-full rounded-2xl shadow-2xl flex flex-col">
          <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center">
            <div className="w-full bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
              <div className="grid grid-cols-3 gap-2 text-xs font-medium text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  👤 Name: {user?.firstName} {user?.lastName}
                </div>
                <div>
                  📅 Due Date:{' '}
                  <span className="font-normal text-slate-500">
                    {formData.due_date
                      ? new Date(formData.due_date).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'N/A'}
                  </span>
                </div>
                <div>
                  📅 Today Date:{' '}
                  <span className="font-normal text-slate-500">
                    {new Date().toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-xl font-bold text-slate-900">{formData?.title}</h3>
                <p className="text-xs mt-1 bg-indigo-50 text-indigo-800 p-2.5 rounded-lg border border-indigo-100">
                  {formData?.instructions}
                </p>
              </div>

              <form
                onSubmit={handleFormSubmit}
                className="w-full mx-auto p-6 bg-white rounded-xl shadow-sm border border-slate-100 space-y-6"
              >
                {canvasBlocks.map((block) => (
                  <div key={block.id} className="space-y-2">
                    {/* Text Block */}
                    {block.type === 'text' && (
                      <p className="text-sm bg-slate-50 border border-slate-200 p-3 rounded-lg text-slate-700 leading-relaxed">
                        {typeof block.content === 'string' && block.content
                          ? block.content
                          : 'Static context text frame empty...'}
                      </p>
                    )}

                    {/* Media Block */}
                    {block.type === 'media' &&
                      typeof block.content === 'string' &&
                      block.content && (
                        <div className="rounded-xl overflow-hidden border border-slate-200">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={block.content}
                            alt="Embedded assignment media"
                            className="max-h-80 w-full object-contain bg-slate-50"
                          />
                        </div>
                      )}

                    {/* Short Answer Block */}
                    {block.type === 'short-answer' && (
                      <div>
                        <label
                          htmlFor={`input-${block.id}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          {block.question || block.label}
                        </label>
                        <input
                          id={`input-${block.id}`}
                          type="text"
                          disabled={isLocked}
                          value={typeof block.content === 'string' ? block.content : ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleBlockChange(block.id, e.target.value)
                          }
                          placeholder={block.placeholder}
                          className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    )}

                    {/* Rich Text Block */}
                    {block.type === 'rich-text' && (
                      <div>
                        <label
                          htmlFor={`textarea-${block.id}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          {block.question || block.label}
                        </label>
                        <textarea
                          id={`textarea-${block.id}`}
                          rows={4}
                          disabled={isLocked}
                          value={typeof block.content === 'string' ? block.content : ''}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                            handleBlockChange(block.id, e.target.value)
                          }
                          placeholder={block.placeholder}
                          className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    )}

                    {/* Multiple Choice Block */}
                    {block.type === 'multiple-choice' && (
                      <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-200/60">
                        <p className="text-xs font-semibold text-slate-800 mb-2">
                          {block.question}
                        </p>
                        <div className="space-y-1.5">
                          {block.options?.map((opt, oIdx) => (
                            <label
                              key={oIdx}
                              className={`flex items-center gap-2 text-xs text-slate-600 ${
                                isLocked ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`mc-group-${block.id}`}
                                disabled={isLocked}
                                checked={block.selectedOptionIndex === oIdx}
                                onChange={() => {
                                  if (isLocked) return;
                                  setCanvasBlocks((prev) =>
                                    prev.map((b) =>
                                      b.id === block.id
                                        ? {
                                            ...b,
                                            content: opt,
                                            selectedOptionIndex: oIdx,
                                          }
                                        : b
                                    )
                                  );
                                }}
                                className="text-indigo-600 focus:ring-indigo-400 disabled:cursor-not-allowed"
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Upload Block */}
                    {block.type === 'upload' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {block.question || block.label}
                        </label>

                        {/* Hidden HTML input file node hook */}
                        <input
                          type="file"
                          disabled={isLocked}
                          ref={(el) => {
                            fileInputRefs.current[block.id] = el;
                          }}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleFileChange(block.id, e.target.files?.[0])
                          }
                          className="hidden"
                        />

                        <div
                          onClick={() => {
                            if (!isLocked) {
                              fileInputRefs.current[block.id]?.click();
                            }
                          }}
                          className={`border-2 border-dashed rounded-xl p-6 text-center transition flex flex-col items-center justify-center ${
                            isLocked
                              ? 'cursor-not-allowed opacity-75 bg-slate-100 border-slate-300'
                              : block.content
                              ? 'border-emerald-400 bg-emerald-50/20 cursor-pointer'
                              : 'border-slate-300 hover:bg-slate-50 cursor-pointer'
                          }`}
                        >
                          {block.content ? (
                            <>
                              <svg
                                className="w-8 h-8 mb-2 text-emerald-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              <span className="text-xs font-medium text-emerald-700 truncate max-w-full px-4">
                                Selected:{' '}
                                {block.content instanceof File
                                  ? block.content.name
                                  : typeof block.content === 'string' && block.content
                                  ? block.content
                                  : 'File attached'}
                              </span>
                            </>
                          ) : (
                            <>
                              <Image
                                className="w-8 h-8 mb-2"
                                src="/images/upload.png"
                                alt="Upload file"
                                width={32}
                                height={32}
                              />
                              <span className="text-xs font-medium text-slate-600">
                                {isLocked
                                  ? 'No file uploaded'
                                  : 'Select files to upload'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Divider Block */}
                    {block.type === 'divider' && (
                      <hr className="border-slate-200 my-4" />
                    )}
                  </div>
                ))}

                {/* Form Submission Action UI Row */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLocked}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm py-2.5 px-4 rounded-lg transition disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                  >
                    {isSubmitting
                      ? 'Submitting Form Assets...'
                      : formSuccess
                      ? 'Submitted'
                      : 'Submit Entry'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="bg-white px-6 py-4 rounded-b-2xl border-t border-slate-200 flex justify-end"></div>
        </div>
      </div>
    </div>
  );
}
