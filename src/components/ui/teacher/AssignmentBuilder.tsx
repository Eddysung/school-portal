'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter, useParams } from 'next/navigation';

// --- TypeScript Interfaces ---
export type BlockType =
  | 'text'
  | 'media'
  | 'divider'
  | 'short-answer'
  | 'rich-text'
  | 'multiple-choice'
  | 'upload';

export type BlockGroup = 'static' | 'interactive';

export interface BlockTemplate {
  type: BlockType;
  label: string;
  icon: string;
  group: BlockGroup;
  question?: string;
  options?: string[];
}

export interface CanvasBlock {
  id: string;
  type: BlockType;
  label: string;
  content: string;
  placeholder: string;
  question?: string;
  options?: string[];
  correctOptionIndex?: number;
}

export interface AssignmentItem {
  id: string;
  title: string;
  instructions: string;
  due_date: string;
  points: number;
  teacher_id: string | null;
  subject_id: string;
  created_at: string;
  canvasBlocks: CanvasBlock[];
}

const STORAGE_KEY = '@teacher_assignment_v1_data';

const BLOCK_TEMPLATES: BlockTemplate[] = [
  { type: 'text', label: 'Question', icon: '/images/type.png', group: 'static' },
  { type: 'media', label: 'Media Embed', icon: '/images/image.png', group: 'static' },
  { type: 'divider', label: 'Divider Line', icon: '/images/layers.png', group: 'static' },
  { type: 'short-answer', label: 'Short Answer', icon: '/images/align-left.png', group: 'interactive' },
  { type: 'rich-text', label: 'Long Answer', icon: '/images/file-text.png', group: 'interactive' },
  { type: 'multiple-choice', label: 'Multiple Choice', icon: '/images/check-square.png', group: 'interactive' },
  { type: 'upload', label: 'File Upload Dropzone', icon: '/images/upload.png', group: 'interactive' },
];

export default function AssignmentBuilder() {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const subjectId = typeof params?.id === 'string' ? params.id : '';

  const searchParams = useSearchParams();
  const teacherId = searchParams.get('teacherId');
  const editId = searchParams.get('editId');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

  // Manual Form States
  const [formData, setFormData] = useState<AssignmentItem>({
    id: '',
    title: 'Example Assignment title',
    instructions: 'Example Assignment Instruction',
    due_date: '',
    points: 100,
    teacher_id: teacherId,
    subject_id: subjectId,
    created_at: '',
    canvasBlocks: [],
  });

  // Center Canvas Blocks State
  const [canvasBlocks, setCanvasBlocks] = useState<CanvasBlock[]>([]);

  const handleInputChange = <K extends keyof AssignmentItem>(
    field: K,
    value: AssignmentItem[K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Load existing assignments from localStorage on client mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedAssignment = localStorage.getItem(STORAGE_KEY);
      if (storedAssignment) {
        const parsedAssignment = JSON.parse(storedAssignment) as AssignmentItem[];
        setAssignments(parsedAssignment);

        if (editId) {
          const targetAssignment = parsedAssignment.find((u) => u.id === editId);
          if (targetAssignment) {
            setIsEditing(true);
            setFormData({
              id: targetAssignment.id,
              title: targetAssignment.title,
              instructions: targetAssignment.instructions,
              due_date: targetAssignment.due_date,
              points: targetAssignment.points,
              teacher_id: teacherId ?? targetAssignment.teacher_id,
              subject_id: subjectId || targetAssignment.subject_id,
              created_at: targetAssignment.created_at,
              canvasBlocks: targetAssignment.canvasBlocks || [],
            });
            setCanvasBlocks(targetAssignment.canvasBlocks || []);
          } else {
            alert('Assignment not found!');
            router.push('/teacher/assignments');
          }
        }
      }
    } catch (error) {
      console.error('Failed to parse assignments from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, [editId, router, subjectId, teacherId]);

  const saveToStorage = (updatedAssignments: AssignmentItem[]) => {
    setAssignments(updatedAssignments);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAssignments));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.instructions || !formData.due_date) {
      alert('Please fill in the title, instructions, and due date.');
      return;
    }

    const unansweredMc = canvasBlocks.find(
      (b) => b.type === 'multiple-choice' && b.correctOptionIndex === undefined
    );

    if (unansweredMc) {
      alert(
        `Please select a correct answer for "${
          unansweredMc.question || 'Multiple Choice'
        }" before publishing.`
      );
      return;
    }

    setIsLoading(true);

    const date = new Date();
    const formattedDate = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      weekday: 'long',
    }).format(date);

    const parts = formattedDate.split(', ');
    const finalFormat = `${parts[1]}, ${parts[0]}`;

    const newAssignment: AssignmentItem = {
      id: editId ? editId : Date.now().toString(),
      title: formData.title,
      instructions: formData.instructions,
      due_date: formData.due_date,
      points: Number(formData.points) || 0,
      teacher_id: formData.teacher_id || teacherId,
      subject_id: formData.subject_id || subjectId,
      created_at: editId ? formData.created_at : finalFormat,
      canvasBlocks,
    };

    if (editId) {
      const updatedAssignments = assignments.map((item) =>
        item.id === editId ? { ...item, ...newAssignment } : item
      );
      saveToStorage(updatedAssignments);
      setIsEditing(false);
    } else {
      saveToStorage([...assignments, newAssignment]);
    }

    setFormSuccess(true);
    setTimeout(() => {
      setFormSuccess(false);
      setIsLoading(false);
      router.push('/teacher/assignments');
    }, 1000);
  };

  const addBlockToCanvas = (template: BlockTemplate) => {
    const newBlock: CanvasBlock = {
      id: Date.now().toString(),
      type: template.type,
      label: template.label,
      content: '',
      placeholder: `Enter student response for ${template.label.toLowerCase()}...`,
      ...(template.group === 'interactive' && {
        question: template.question || '',
      }),
      ...(template.type === 'multiple-choice' && {
        question: template.question || 'New Question Pool',
        options:
          template.options && template.options.length > 0
            ? template.options
            : ['Option 1', 'Option 2'],
        correctOptionIndex: undefined,
      }),
    };
    setCanvasBlocks((prevBlocks) => [...prevBlocks, newBlock]);
  };

  const deleteBlock = (blockId: string) => {
    setCanvasBlocks((prev) => prev.filter((block) => block.id !== blockId));
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const updated = [...canvasBlocks];
    if (direction === 'up' && index > 0) {
      [updated[index], updated[index - 1]] = [updated[index - 1], updated[index]];
    } else if (direction === 'down' && index < updated.length - 1) {
      [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
    }
    setCanvasBlocks(updated);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setFormData({
      id: '',
      title: '',
      instructions: '',
      due_date: '',
      points: 100,
      teacher_id: teacherId,
      subject_id: subjectId,
      created_at: '',
      canvasBlocks: [],
    });
    setCanvasBlocks([]);
    router.push('/teacher/assignments');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col">
      {/* GLOBAL TOP ACTION BAR */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-lg">
            <Image
              src="/images/bookopen.png"
              alt="Workspace icon"
              width={32}
              height={32}
              className="w-8 h-8 object-contain"
            />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900">Workspace</h1>
            <p className="text-xs text-slate-500">
              {isEditing ? 'Editing Assignment Template' : 'Assignment Template Creator'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {formSuccess && (
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              Assignment saved successfully!
            </span>
          )}

          {isEditing && (
            <button
              type="button"
              onClick={cancelEdit}
              className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 bg-white hover:bg-slate-50 shadow-xs transition cursor-pointer"
            >
              <Image
                src="/images/close.png"
                alt="Cancel edit"
                width={20}
                height={20}
                className="w-5 h-5 object-contain"
              />
              Cancel
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 shadow-xs transition cursor-pointer"
          >
            <Image
              src="/images/eye.png"
              alt="Preview"
              width={24}
              height={24}
              className="w-6 h-6 object-contain"
            />
            Preview as Student
          </button>

          {/* <button
            type="button"
            onClick={handleFormSubmit}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            {isEditing ? 'Update & Assign' : 'Publish & Assign'}
          </button> */}

          <button
            type="button"
            onClick={handleFormSubmit}
            disabled={isLoading || formSuccess}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading
              ? 'Saving...'
              : formSuccess
              ? 'Published!'
              : isEditing
              ? 'Update & Assign'
              : 'Publish & Assign'}
          </button>
        </div>
      </header>

      {/* THREE-COLUMN WORKSPACE FRAMEWORK */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1600px] w-full mx-auto">
        {/* COLUMN 1: LEFT SIDEBAR (METADATA FORM) */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-6 h-fit shadow-xs">
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              General Attributes
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Assignment Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Teacher Instructions
              </label>
              <textarea
                rows={3}
                value={formData.instructions}
                onChange={(e) => handleInputChange('instructions', e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Logistics & Grading
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                value={formData.due_date}
                onChange={(e) => handleInputChange('due_date', e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Max Points
              </label>
              <input
                type="number"
                value={formData.points}
                onChange={(e) =>
                  handleInputChange('points', Number(e.target.value) || 0)
                }
                className="w-full text-sm border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </aside>

        {/* COLUMN 2: CENTER CANVAS (THE LIVE STUDENT VIEW BUILDER) */}
        <main className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-8 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-2xl font-bold text-slate-900">
              {formData.title || 'Untitled Assignment'}
            </h2>
            <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">
              {formData.instructions || 'No instructions provided.'}
            </p>
          </div>

          {canvasBlocks.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400 text-sm">
              Your student template workspace is empty. Click block tools from the right panel to construct your canvas layout.
            </div>
          ) : (
            <div className="space-y-4">
              {canvasBlocks.map((block, index) => (
                <div
                  key={block.id}
                  className="group relative border border-slate-200 rounded-xl p-4 bg-white hover:border-indigo-300 transition shadow-2xs"
                >
                  {/* Hover Manipulation Tool Bar Controls */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                      {block.label}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 'up')}
                        disabled={index === 0}
                        className="p-1 hover:bg-slate-100 rounded text-slate-500 cursor-pointer disabled:opacity-30 text-xs"
                        title="Move Up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 'down')}
                        disabled={index === canvasBlocks.length - 1}
                        className="p-1 hover:bg-slate-100 rounded text-slate-500 cursor-pointer disabled:opacity-30 text-xs"
                        title="Move Down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlock(block.id)}
                        className="p-1 hover:bg-red-50 text-red-500 rounded cursor-pointer text-xs"
                        title="Delete Block"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {block.type === 'text' && (
                    <textarea
                      className="w-full text-sm border-0 font-normal text-slate-700 bg-slate-50 p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-400 outline-none"
                      rows={2}
                      value={block.content}
                      onChange={(e) =>
                        setCanvasBlocks((prev) =>
                          prev.map((b, i) =>
                            i === index ? { ...b, content: e.target.value } : b
                          )
                        )
                      }
                      placeholder="Type instruction text details for your student to read here..."
                    />
                  )}

                  {block.type === 'media' && (
                    <input
                      type="url"
                      className="w-full text-sm border border-slate-200 bg-slate-50 p-2.5 rounded-lg focus:ring-1 focus:ring-indigo-400 outline-none"
                      value={block.content}
                      onChange={(e) =>
                        setCanvasBlocks((prev) =>
                          prev.map((b, i) =>
                            i === index ? { ...b, content: e.target.value } : b
                          )
                        )
                      }
                      placeholder="Paste image or media URL to embed..."
                    />
                  )}

                  {block.type === 'short-answer' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={block.question || ''}
                        onChange={(e) =>
                          setCanvasBlocks((prev) =>
                            prev.map((b, i) =>
                              i === index ? { ...b, question: e.target.value } : b
                            )
                          )
                        }
                        placeholder="Enter short answer question..."
                        className="w-full text-sm font-semibold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none pb-0.5"
                      />
                      <input
                        type="text"
                        disabled
                        placeholder="Student single-line short response box..."
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-400"
                      />
                    </div>
                  )}

                  {block.type === 'rich-text' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={block.question || ''}
                        onChange={(e) =>
                          setCanvasBlocks((prev) =>
                            prev.map((b, i) =>
                              i === index ? { ...b, question: e.target.value } : b
                            )
                          )
                        }
                        placeholder="Enter long answer / essay question..."
                        className="w-full text-sm font-semibold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none pb-0.5"
                      />
                      <div className="w-full h-24 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-400">
                        Dynamic expandable responsive student writing space field canvas...
                      </div>
                    </div>
                  )}

                  {block.type === 'multiple-choice' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={block.question || ''}
                        onChange={(e) =>
                          setCanvasBlocks((prev) =>
                            prev.map((b, i) =>
                              i === index ? { ...b, question: e.target.value } : b
                            )
                          )
                        }
                        placeholder="Enter multiple choice question..."
                        className="w-full text-sm font-semibold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none pb-0.5"
                      />

                      <div className="space-y-1.5 pl-2">
                        {block.options?.map((opt, oIdx) => {
                          const isCorrect = block.correctOptionIndex === oIdx;
                          return (
                            <div
                              key={oIdx}
                              className={`flex items-center gap-2 group/opt px-2 py-1 rounded-lg transition ${
                                isCorrect ? 'bg-emerald-50 border border-emerald-200' : ''
                              }`}
                            >
                              <input
                                type="radio"
                                name={`correct-${block.id}`}
                                checked={isCorrect}
                                onChange={() =>
                                  setCanvasBlocks((prev) =>
                                    prev.map((b, i) =>
                                      i === index ? { ...b, correctOptionIndex: oIdx } : b
                                    )
                                  )
                                }
                                title="Mark as correct answer"
                                className="accent-emerald-600 cursor-pointer shrink-0"
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) =>
                                  setCanvasBlocks((prev) =>
                                    prev.map((b, i) =>
                                      i === index
                                        ? {
                                            ...b,
                                            options: b.options?.map((o, idx) =>
                                              idx === oIdx ? e.target.value : o
                                            ),
                                          }
                                        : b
                                    )
                                  )
                                }
                                className="flex-1 text-xs text-slate-700 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-indigo-400 outline-none py-0.5"
                                placeholder={`Option ${oIdx + 1}`}
                              />
                              {isCorrect && (
                                <span className="text-[10px] font-bold uppercase text-emerald-600">
                                  Correct
                                </span>
                              )}
                              {(block.options?.length ?? 0) > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCanvasBlocks((prev) =>
                                      prev.map((b, i) => {
                                        if (i !== index) return b;
                                        const filteredOptions = b.options?.filter(
                                          (_, idx) => idx !== oIdx
                                        );
                                        let nextCorrectIndex = b.correctOptionIndex;
                                        if (nextCorrectIndex !== undefined) {
                                          if (nextCorrectIndex === oIdx) {
                                            nextCorrectIndex = undefined;
                                          } else if (nextCorrectIndex > oIdx) {
                                            nextCorrectIndex -= 1;
                                          }
                                        }
                                        return {
                                          ...b,
                                          options: filteredOptions,
                                          correctOptionIndex: nextCorrectIndex,
                                        };
                                      })
                                    )
                                  }
                                  className="opacity-0 group-hover/opt:opacity-100 text-slate-400 hover:text-rose-500 transition-opacity text-xs px-1 cursor-pointer"
                                  title="Delete option"
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setCanvasBlocks((prev) =>
                            prev.map((b, i) =>
                              i === index
                                ? {
                                    ...b,
                                    options: [
                                      ...(b.options || []),
                                      `Option ${(b.options?.length ?? 0) + 1}`,
                                    ],
                                  }
                                : b
                            )
                          )
                        }
                        className="text-[11px] text-indigo-600 hover:text-indigo-700 font-medium pl-6 block hover:underline cursor-pointer"
                      >
                        + Add Option
                      </button>
                    </div>
                  )}

                  {block.type === 'upload' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={block.question || ''}
                        onChange={(e) =>
                          setCanvasBlocks((prev) =>
                            prev.map((b, i) =>
                              i === index ? { ...b, question: e.target.value } : b
                            )
                          )
                        }
                        placeholder="Enter file upload prompt (e.g., Upload your lab report PDF)..."
                        className="w-full text-sm font-semibold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none pb-0.5"
                      />
                      <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center text-xs text-slate-400 bg-slate-50">
                        Drag & drop student attachments / image uploads here
                      </div>
                    </div>
                  )}

                  {block.type === 'divider' && <hr className="border-slate-200 my-2" />}
                </div>
              ))}
            </div>
          )}
        </main>

        {/* COLUMN 3: RIGHT PANEL (COMPONENT DRAWER TOOLBOX) */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-6 h-fit shadow-xs">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Building Blocks</h2>
            <p className="text-xs text-slate-500 mt-1">
              Click any building block module down below to instantiate it automatically into your center interactive sheet canvas.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Static Information
            </h3>
            {BLOCK_TEMPLATES.filter((b) => b.group === 'static').map((tmpl) => (
              <button
                key={tmpl.type}
                type="button"
                onClick={() => addBlockToCanvas(tmpl)}
                className="flex items-center gap-3 w-full p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 text-left transition text-slate-700 cursor-pointer text-sm font-medium"
              >
                <Image
                  src={tmpl.icon}
                  alt={tmpl.label}
                  width={20}
                  height={20}
                  className="w-5 h-5 object-contain"
                />
                {tmpl.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Student Actions
            </h3>
            {BLOCK_TEMPLATES.filter((b) => b.group === 'interactive').map((tmpl) => (
              <button
                key={tmpl.type}
                type="button"
                onClick={() => addBlockToCanvas(tmpl)}
                className="flex items-center gap-3 w-full p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 text-left transition text-slate-700 cursor-pointer text-sm font-medium"
              >
                <Image
                  src={tmpl.icon}
                  alt={tmpl.label}
                  width={20}
                  height={20}
                  className="w-5 h-5 object-contain"
                />
                {tmpl.label}
              </button>
            ))}
          </div>
        </aside>
      </div>

      {/* STUDENT PREVIEW MODAL */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Student Mock Environment Preview
                </h3>
                <p className="text-xs text-slate-500">
                  This layout mimics exactly how your class views the file canvas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="p-1.5 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-700 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="flex flex-wrap gap-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span>👤 Name: Student Demo</span>
                <span>📅 Date: {new Date().toLocaleDateString()}</span>
                <span>⏰ Period: Period 4</span>
              </div>

              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-xl font-bold text-slate-900">{formData.title}</h2>
                <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">
                  {formData.instructions}
                </p>
              </div>

              <div className="space-y-5">
                {canvasBlocks.map((block) => (
                  <div key={block.id} className="space-y-2">
                    {block.type === 'text' && (
                      <p className="text-sm text-slate-800 whitespace-pre-line">
                        {block.content || 'Static context text frame empty...'}
                      </p>
                    )}

                    {block.type === 'media' && block.content && (
                      <div className="rounded-xl overflow-hidden border border-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={block.content}
                          alt="Embedded assignment media"
                          className="max-h-80 w-full object-contain bg-slate-50"
                        />
                      </div>
                    )}

                    {block.type === 'short-answer' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {block.question || block.label}
                        </label>
                        <input
                          type="text"
                          placeholder={block.placeholder}
                          className="w-full text-sm border border-slate-300 rounded-lg p-2.5"
                        />
                      </div>
                    )}

                    {block.type === 'rich-text' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {block.question || block.label}
                        </label>
                        <textarea
                          rows={4}
                          placeholder={block.placeholder}
                          className="w-full text-sm border border-slate-300 rounded-lg p-2.5"
                        />
                      </div>
                    )}

                    {block.type === 'multiple-choice' && (
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {block.question}
                        </p>
                        <div className="space-y-1.5">
                          {block.options?.map((opt, oIdx) => (
                            <label
                              key={oIdx}
                              className="flex items-center gap-2.5 text-sm text-slate-700 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                            >
                              <input
                                type="radio"
                                name={`preview-${block.id}`}
                                className="accent-indigo-600"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {block.type === 'upload' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {block.question || block.label}
                        </label>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center">
                          <span className="text-xs font-semibold text-indigo-600">
                            Select files to upload
                          </span>
                        </div>
                      </div>
                    )}

                    {block.type === 'divider' && <hr className="border-slate-200" />}
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-900 transition cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
