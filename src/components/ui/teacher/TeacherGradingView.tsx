'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

// --- TypeScript Interfaces ---
export type CanvasBlockType =
  | 'text'
  | 'media'
  | 'divider'
  | 'short-answer'
  | 'rich-text'
  | 'multiple-choice'
  | 'upload'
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
  awardedPoints?: number;
  maxPoints?: number;
  [key: string]: unknown;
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

export interface SubmissionRecord {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name?: string;
  point_earned: number;
  teacher_feedback: string;
  status: 'pending' | 'submitted' | 'graded' | string;
  submitted_at: string;
  points: number;
  created_at: string;
  canvasBlocks: CanvasBlock[];
}

export interface StudentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  grade: string;
  status: string;
}

export interface SchoolClass {
  id: string;
  class_name: string;
  section: string;
  academic_year: string;
  class_teacher: string;
}

interface PortalTeacher {
  id?: string;
  teacherId?: string;
  firstName?: string;
  lastName?: string;
}

interface RosterEntry {
  key: string; // submission.id if submitted, or `missing_${student.id}`
  studentId: string;
  displayName: string;
  studentNumber?: string;
  hasSubmitted: boolean;
  isLate: boolean;
  submission: SubmissionRecord | null;
}

const ASSIGNMENT_STORAGE_KEY = '@teacher_assignment_v1_data';
const SUBMISSION_STORAGE_KEY = '@student_submission_v1_data';
const STUDENT_STORAGE_KEY = '@student_v1_data';
const CLASS_STORAGE_KEY = '@class_v1_data';
const PORTAL_USER_KEY = 'portal_user';

const GRADABLE_TYPES: CanvasBlockType[] = [
  'multiple-choice',
  'short-answer',
  'rich-text',
  'upload',
];

function TeacherGradingContent() {
  const searchParams = useSearchParams();
  const assignmentParam = searchParams.get('assignment');
  const classParam = searchParams.get('class');
  const studentParam = searchParams.get('student');
  const subjectParam = searchParams.get('subject');

  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [studentsDir, setStudentsDir] = useState<StudentUser[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [teacherClassId, setTeacherClassId] = useState<string | null>(null);

  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');
  const [activeEntryKey, setActiveEntryKey] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'missing' | 'graded'>('all');
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  // Tracks submissions whose score or feedback was edited since being published
  const [dirtySubmissionIds, setDirtySubmissionIds] = useState<Set<string>>(
    () => new Set()
  );

  // Hydrate assignments, submissions, student directory, and teacher's assigned class
  useEffect(() => {
    try {
      const savedUserRaw = localStorage.getItem(PORTAL_USER_KEY);
      const parsedTeacher: PortalTeacher | null = savedUserRaw
        ? JSON.parse(savedUserRaw)
        : null;

      const rawClasses = localStorage.getItem(CLASS_STORAGE_KEY);
      const parsedClasses: SchoolClass[] = rawClasses ? JSON.parse(rawClasses) : [];
      const validClasses = Array.isArray(parsedClasses) ? parsedClasses : [];
      setClasses(validClasses);

      // Determine target class from query param or logged-in teacher's class_teacher link
      if (classParam) {
        const matchedClass = validClasses.find(
          (c) =>
            c.id === classParam ||
            `${c.class_name}${c.section}`.toLowerCase() === classParam.toLowerCase()
        );
        setTeacherClassId(matchedClass ? matchedClass.id : classParam);
      } else if (parsedTeacher?.teacherId && validClasses.length > 0) {
        const assignedClass = validClasses.find(
          (c) => c.class_teacher === parsedTeacher.teacherId
        );
        if (assignedClass) {
          setTeacherClassId(assignedClass.id);
        }
      }

      const rawStudents = localStorage.getItem(STUDENT_STORAGE_KEY);
      const parsedStudents: StudentUser[] = rawStudents
        ? JSON.parse(rawStudents)
        : [];
      setStudentsDir(Array.isArray(parsedStudents) ? parsedStudents : []);

      const rawAssignments = localStorage.getItem(ASSIGNMENT_STORAGE_KEY);
      const parsedAssignments: AssignmentItem[] = rawAssignments
        ? JSON.parse(rawAssignments)
        : [];
      const validAssignments = Array.isArray(parsedAssignments)
        ? parsedAssignments
        : [];
      setAssignments(validAssignments);

      const rawSubmissions = localStorage.getItem(SUBMISSION_STORAGE_KEY);
      const parsedSubmissions: SubmissionRecord[] = rawSubmissions
        ? JSON.parse(rawSubmissions)
        : [];
      const validSubmissions = Array.isArray(parsedSubmissions)
        ? parsedSubmissions
        : [];

      // Choose initial assignment
      let initialAssignmentId = '';
      if (assignmentParam) {
        const found = validAssignments.find(
          (a) =>
            a.id === assignmentParam ||
            a.title.toLowerCase() === assignmentParam.toLowerCase()
        );
        initialAssignmentId = found ? found.id : validAssignments[0]?.id || '';
      } else {
        initialAssignmentId = validAssignments[0]?.id || '';
      }
      setSelectedAssignmentId(initialAssignmentId);

      // Normalize blocks on submissions so every gradable block has awardedPoints & maxPoints
      const normalizedSubmissions = validSubmissions.map((sub) => {
        const targetAssignment = validAssignments.find(
          (a) => a.id === sub.assignment_id
        );
        const totalPoints = targetAssignment?.points ?? sub.points ?? 100;
        const gradableCount = sub.canvasBlocks.filter((b) =>
          GRADABLE_TYPES.includes(b.type)
        ).length;
        const defaultPerBlock =
          gradableCount > 0 ? Number((totalPoints / gradableCount).toFixed(2)) : 0;

        const hydratedBlocks = sub.canvasBlocks.map((block) => {
          const templateBlock = targetAssignment?.canvasBlocks.find(
            (tb) => tb.id === block.id
          );
          const correctIdx =
            block.correctOptionIndex !== undefined
              ? block.correctOptionIndex
              : templateBlock?.correctOptionIndex;

          const maxPts = block.maxPoints ?? defaultPerBlock;

          let initialAwarded = block.awardedPoints;
          if (initialAwarded === undefined) {
            if (block.type === 'multiple-choice') {
              initialAwarded =
                correctIdx !== undefined &&
                block.selectedOptionIndex === correctIdx
                  ? maxPts
                  : 0;
            } else {
              initialAwarded = 0;
            }
          }

          return {
            ...block,
            correctOptionIndex: correctIdx,
            maxPoints: maxPts,
            awardedPoints: initialAwarded,
          };
        });

        const computedEarned =
          sub.status === 'graded'
            ? sub.point_earned
            : Math.round(
                hydratedBlocks.reduce(
                  (sum, b) =>
                    GRADABLE_TYPES.includes(b.type)
                      ? sum + (Number(b.awardedPoints) || 0)
                      : sum,
                  0
                )
              );

        return {
          ...sub,
          points: totalPoints,
          point_earned: computedEarned,
          canvasBlocks: hydratedBlocks,
        };
      });

      setSubmissions(normalizedSubmissions);
    } catch (error) {
      console.error('Failed to load grading workspace data:', error);
    } finally {
      setIsHydrated(true);
    }
  }, [assignmentParam, classParam]);

  // Persist submission updates back to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(SUBMISSION_STORAGE_KEY, JSON.stringify(submissions));
    } catch (error) {
      console.error('Failed to save graded submissions:', error);
    }
  }, [submissions, isHydrated]);

  const currentAssignment = useMemo(
    () => assignments.find((a) => a.id === selectedAssignmentId) ?? null,
    [assignments, selectedAssignmentId]
  );

  // Build unified class roster combining submitted students + class students who haven't submitted yet
  const classRoster = useMemo<RosterEntry[]>(() => {
    const assignmentSubs = submissions.filter(
      (s) => s.assignment_id === selectedAssignmentId
    );

    const dueTime = currentAssignment?.due_date
      ? new Date(currentAssignment.due_date).getTime()
      : null;

    // Filter student directory to the assigned class (or all students if no class is bound)
    const enrolledStudents = teacherClassId
      ? studentsDir.filter((st) => st.grade === teacherClassId)
      : studentsDir;

    const matchedSubmissionIds = new Set<string>();
    const entries: RosterEntry[] = [];

    // 1. Map every enrolled student in the assigned class
    enrolledStudents.forEach((student) => {
      const sub = assignmentSubs.find(
        (s) => s.student_id === student.id || s.student_id === student.studentId
      );

      const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();

      if (sub) {
        matchedSubmissionIds.add(sub.id);
        const submittedTime = sub.submitted_at
          ? new Date(sub.submitted_at).getTime()
          : null;
        const isLate = Boolean(dueTime && submittedTime && submittedTime > dueTime);

        entries.push({
          key: sub.id,
          studentId: student.id,
          displayName: fullName || sub.student_name || `Student (${sub.student_id})`,
          studentNumber: student.studentId,
          hasSubmitted: true,
          isLate,
          submission: sub,
        });
      } else {
        entries.push({
          key: `missing_${student.id}`,
          studentId: student.id,
          displayName: fullName || `Student (${student.id})`,
          studentNumber: student.studentId,
          hasSubmitted: false,
          isLate: Boolean(dueTime && Date.now() > dueTime),
          submission: null,
        });
      }
    });

    // 2. Include any submissions from students outside the filtered class roster so nothing is lost
    assignmentSubs.forEach((sub) => {
      if (matchedSubmissionIds.has(sub.id)) return;

      const dirMatch = studentsDir.find(
        (st) => st.id === sub.student_id || st.studentId === sub.student_id
      );
      const dirName = dirMatch
        ? `${dirMatch.firstName || ''} ${dirMatch.lastName || ''}`.trim()
        : '';

      const submittedTime = sub.submitted_at
        ? new Date(sub.submitted_at).getTime()
        : null;
      const isLate = Boolean(dueTime && submittedTime && submittedTime > dueTime);

      entries.push({
        key: sub.id,
        studentId: sub.student_id,
        displayName:
          dirName ||
          sub.student_name ||
          (sub.student_id === 'unknown_student'
            ? 'Student Demo'
            : `Student (${sub.student_id})`),
        studentNumber: dirMatch?.studentId,
        hasSubmitted: true,
        isLate,
        submission: sub,
      });
    });

    return entries;
  }, [
    submissions,
    selectedAssignmentId,
    studentsDir,
    teacherClassId,
    currentAssignment,
  ]);

  // Keep activeEntryKey valid whenever assignment or roster changes
  useEffect(() => {
    if (classRoster.length === 0) {
      setActiveEntryKey('');
      return;
    }

    if (studentParam) {
      const byParam = classRoster.find(
        (entry) =>
          entry.studentId === studentParam ||
          entry.studentNumber === studentParam ||
          entry.key === studentParam
      );
      if (byParam) {
        setActiveEntryKey(byParam.key);
        return;
      }
    }

    if (!classRoster.some((entry) => entry.key === activeEntryKey)) {
      setActiveEntryKey(classRoster[0].key);
    }
  }, [classRoster, activeEntryKey, studentParam]);

  const currentEntry = useMemo(
    () => classRoster.find((e) => e.key === activeEntryKey) ?? classRoster[0] ?? null,
    [classRoster, activeEntryKey]
  );

  const currentSubmission = currentEntry?.submission ?? null;

  const isCurrentDirty = currentSubmission
    ? dirtySubmissionIds.has(currentSubmission.id)
    : false;

  const isPublishLocked =
    !currentSubmission ||
    (currentSubmission.status === 'graded' && !isCurrentDirty);

  const filteredRoster = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return classRoster.filter((entry) => {
      const matchesSearch =
        !query ||
        entry.displayName.toLowerCase().includes(query) ||
        entry.studentId.toLowerCase().includes(query) ||
        (entry.studentNumber || '').toLowerCase().includes(query);

      if (!matchesSearch) return false;

      if (statusFilter === 'submitted') return entry.hasSubmitted;
      if (statusFilter === 'missing') return !entry.hasSubmitted;
      if (statusFilter === 'graded')
        return entry.hasSubmitted && entry.submission?.status === 'graded';

      return true;
    });
  }, [classRoster, searchTerm, statusFilter]);

  const currentIndex = useMemo(
    () => filteredRoster.findIndex((e) => e.key === currentEntry?.key),
    [filteredRoster, currentEntry]
  );

  // Roster summary counts & Class Average
  const { classAverage, gradedCount, submittedCount, missingCount } = useMemo(() => {
    const submittedEntries = classRoster.filter((e) => e.hasSubmitted && e.submission);
    const missing = classRoster.length - submittedEntries.length;
    const gradedSubs = submittedEntries
      .map((e) => e.submission!)
      .filter((s) => s.status === 'graded');

    if (gradedSubs.length === 0) {
      return {
        classAverage: null,
        gradedCount: 0,
        submittedCount: submittedEntries.length,
        missingCount: missing,
      };
    }

    const avgPercent =
      gradedSubs.reduce((acc, s) => {
        const max = s.points || 100;
        return acc + (s.point_earned / max) * 100;
      }, 0) / gradedSubs.length;

    return {
      classAverage: avgPercent.toFixed(1),
      gradedCount: gradedSubs.length,
      submittedCount: submittedEntries.length,
      missingCount: missing,
    };
  }, [classRoster]);

  const totalCalculatedScore = useMemo(() => {
    if (!currentSubmission) return 0;
    return Math.round(
      currentSubmission.canvasBlocks.reduce(
        (sum, b) =>
          GRADABLE_TYPES.includes(b.type)
            ? sum + (Number(b.awardedPoints) || 0)
            : sum,
        0
      )
    );
  }, [currentSubmission]);

  const markSubmissionDirty = (submissionId: string) => {
    setDirtySubmissionIds((prev) => {
      if (prev.has(submissionId)) return prev;
      const next = new Set(prev);
      next.add(submissionId);
      return next;
    });
  };

  const handleBlockScoreChange = (blockId: string, rawVal: string) => {
    if (!currentSubmission) return;

    markSubmissionDirty(currentSubmission.id);

    setSubmissions((prev) =>
      prev.map((sub) => {
        if (sub.id !== currentSubmission.id) return sub;

        const updatedBlocks = sub.canvasBlocks.map((block) => {
          if (block.id !== blockId) return block;
          const maxPts = block.maxPoints ?? sub.points ?? 100;
          const numericVal = Math.min(maxPts, Math.max(0, Number(rawVal) || 0));
          return { ...block, awardedPoints: numericVal };
        });

        const updatedTotal = Math.round(
          updatedBlocks.reduce(
            (sum, b) =>
              GRADABLE_TYPES.includes(b.type)
                ? sum + (Number(b.awardedPoints) || 0)
                : sum,
            0
          )
        );

        return {
          ...sub,
          canvasBlocks: updatedBlocks,
          point_earned: updatedTotal,
        };
      })
    );
  };

  const handleFeedbackChange = (val: string) => {
    if (!currentSubmission) return;

    markSubmissionDirty(currentSubmission.id);

    setSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === currentSubmission.id ? { ...sub, teacher_feedback: val } : sub
      )
    );
  };

  const publishGrade = () => {
    if (!currentSubmission || !currentEntry || isPublishLocked) return;

    setSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === currentSubmission.id
          ? {
              ...sub,
              point_earned: totalCalculatedScore,
              status: 'graded',
            }
          : sub
      )
    );

    setDirtySubmissionIds((prev) => {
      const next = new Set(prev);
      next.delete(currentSubmission.id);
      return next;
    });

    alert(
      `Grade for ${currentEntry.displayName} (${totalCalculatedScore} / ${
        currentAssignment?.points ?? currentSubmission.points
      } pts) published!`
    );
  };

  // Allows teacher to record a 0 (or custom score) for a student who hasn't submitted
  const handleGradeMissingAsZero = () => {
    if (!currentEntry || currentEntry.hasSubmitted || !currentAssignment) return;

    const now = new Date().toISOString();
    const newRecord: SubmissionRecord = {
      id: `sub_missing_${Date.now()}`,
      assignment_id: currentAssignment.id,
      student_id: currentEntry.studentId,
      student_name: currentEntry.displayName,
      point_earned: 0,
      teacher_feedback: 'No submission received.',
      status: 'graded',
      submitted_at: '',
      created_at: now,
      points: currentAssignment.points,
      canvasBlocks: currentAssignment.canvasBlocks.map((b) => ({
        ...b,
        content: null,
        awardedPoints: 0,
      })),
    };

    setSubmissions((prev) => [...prev, newRecord]);
    setActiveEntryKey(newRecord.id);
  };

  const handleNavigateStudent = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentIndex > 0) {
      setActiveEntryKey(filteredRoster[currentIndex - 1].key);
    } else if (direction === 'next' && currentIndex < filteredRoster.length - 1) {
      setActiveEntryKey(filteredRoster[currentIndex + 1].key);
    }
  };

  const formatTimestamp = (isoString: string) => {
    if (!isoString) return 'Not submitted';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const assignedClassObj = useMemo(
    () => classes.find((c) => c.id === teacherClassId) ?? null,
    [classes, teacherClassId]
  );

  const gradableBlocks = useMemo(
    () =>
      currentSubmission?.canvasBlocks.filter((b) =>
        GRADABLE_TYPES.includes(b.type)
      ) ?? [],
    [currentSubmission]
  );

  const maxAssignmentPoints =
    currentAssignment?.points ?? currentSubmission?.points ?? 100;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased flex flex-col">
      {/* LATE SUBMISSION BANNER */}
      {currentEntry?.hasSubmitted && currentEntry.isLate && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center justify-between text-amber-900 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <Image
              src="/images/alert.png"
              alt="Late submission alert"
              width={28}
              height={28}
              className="w-7 h-7"
            />
            <span>
              <strong>Late Submission:</strong> {currentEntry.displayName}{' '}
              submitted after the due date (
              {formatTimestamp(currentSubmission?.submitted_at || '')}).
            </span>
          </div>
        </div>
      )}

      {/* TOP HEADER MENU */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-indigo-600 text-white px-2.5 py-1 rounded-md text-xs font-bold tracking-wide shrink-0">
            TEACHER CONSOLE
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-slate-900 text-sm truncate">
              Grading & Review Workspace
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {currentAssignment?.title || assignmentParam || 'Select an Assignment'}
              {assignedClassObj &&
                ` • ${assignedClassObj.class_name}${assignedClassObj.section}`}
              {subjectParam && ` • ${subjectParam}`}
              {!assignedClassObj && classParam && ` (${classParam})`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {assignments.length > 0 && (
            <select
              value={selectedAssignmentId}
              onChange={(e) => setSelectedAssignmentId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer max-w-[220px]"
            >
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.points} pts)
                </option>
              ))}
            </select>
          )}

          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 font-medium bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <span>
              Submitted:{' '}
              <strong className="text-slate-800">
                {submittedCount}/{classRoster.length}
              </strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Missing: <strong className="text-rose-600">{missingCount}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Avg:{' '}
              <strong className="text-slate-800">
                {classAverage !== null ? `${classAverage}%` : '—'}
              </strong>{' '}
              <span className="text-[11px] text-slate-400">
                ({gradedCount} graded)
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={publishGrade}
            disabled={isPublishLocked}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm transition cursor-pointer disabled:bg-slate-400 disabled:hover:bg-slate-400 disabled:cursor-not-allowed"
          >
            <Image
              src="/images/paperplane.png"
              alt="Publish grade"
              width={20}
              height={20}
              className="w-5 h-5"
            />
            {currentSubmission?.status === 'graded' && !isCurrentDirty
              ? 'Grade Published'
              : currentSubmission?.status === 'graded'
              ? 'Update Published Grade'
              : 'Publish & Release Grade'}
          </button>
        </div>
      </header>

      {/* THREE COLUMN GRID INTERFACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* COLUMN 1: CLASS ROSTER SIDEBAR (SUBMITTED + NOT SUBMITTED) */}
        <aside className="w-1/4 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-100 space-y-2.5">
            <div className="relative">
              <Image
                src="/images/search.png"
                alt="Search icon"
                width={16}
                height={16}
                className="w-4 h-4 absolute left-3 top-2.5 opacity-60 pointer-events-none"
              />
              <input
                type="text"
                placeholder="Search class roster..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: 'all', label: `All (${classRoster.length})` },
                  { id: 'submitted', label: `Submitted (${submittedCount})` },
                  { id: 'missing', label: `Missing (${missingCount})` },
                  { id: 'graded', label: `Graded (${gradedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {filteredRoster.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No students match the current filter.
              </div>
            ) : (
              filteredRoster.map((entry) => {
                const sub = entry.submission;
                const isGraded = sub?.status === 'graded';

                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => setActiveEntryKey(entry.key)}
                    className={`w-full p-4 text-left flex items-center justify-between transition border-l-4 cursor-pointer ${
                      currentEntry?.key === entry.key
                        ? 'bg-indigo-50/40 border-indigo-600'
                        : 'border-transparent hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0 pr-2">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {entry.displayName}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {entry.studentNumber ? `${entry.studentNumber} • ` : ''}
                        {entry.hasSubmitted
                          ? sub?.submitted_at
                            ? formatTimestamp(sub.submitted_at)
                            : 'Recorded by teacher'
                          : 'Not submitted yet'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {!entry.hasSubmitted ? (
                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          Not Submitted
                        </span>
                      ) : isGraded ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                          {sub?.point_earned} pts
                        </span>
                      ) : entry.isLate ? (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100 flex items-center gap-1">
                          <Image
                            src="/images/clock.png"
                            alt="Late clock"
                            width={14}
                            height={14}
                            className="w-3.5 h-3.5"
                          />
                          Late
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                          Needs Review
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* COLUMN 2: STUDENT SUBMISSION READING CANVAS */}
        <main className="w-2/4 bg-slate-50 p-6 overflow-y-auto space-y-6">
          {!currentEntry ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-400">
              Select a student from the left roster to inspect their submission status.
            </div>
          ) : !currentEntry.hasSubmitted || !currentSubmission ? (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-8 space-y-5">
              <div className="border-b border-slate-100 pb-4 flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Class Roster Student
                  </span>
                  <h2 className="text-lg font-black text-slate-900">
                    {currentEntry.displayName}
                  </h2>
                  {currentEntry.studentNumber && (
                    <span className="text-[11px] font-mono text-slate-400">
                      ID: {currentEntry.studentNumber}
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  Not Submitted
                </span>
              </div>

              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center space-y-3 bg-slate-50/50">
                <p className="text-sm font-bold text-slate-700">
                  {currentEntry.displayName} has not submitted this assignment yet.
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Once the student submits their work, their responses will appear here automatically for review and grading.
                </p>

                {currentAssignment && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleGradeMissingAsZero}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Mark Missing & Assign 0 pts
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 space-y-6">
              <div className="border-b border-slate-100 pb-4 flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Reviewing Submission
                  </span>
                  <h2 className="text-lg font-black text-slate-900">
                    {currentEntry.displayName}
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {currentEntry.studentNumber &&
                      `ID: ${currentEntry.studentNumber} • `}
                    Submitted: {formatTimestamp(currentSubmission.submitted_at)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    Status
                  </span>
                  <span
                    className={`text-xs font-bold capitalize ${
                      currentSubmission.status === 'graded'
                        ? 'text-emerald-600'
                        : currentEntry.isLate
                        ? 'text-amber-600'
                        : 'text-indigo-600'
                    }`}
                  >
                    {currentSubmission.status === 'graded'
                      ? 'Graded'
                      : currentEntry.isLate
                      ? 'Late'
                      : 'On Time'}
                  </span>
                </div>
              </div>

              <div className="space-y-5">
                {currentSubmission.canvasBlocks.map((block, idx) => {
                  const isCorrectMc =
                    block.type === 'multiple-choice' &&
                    block.correctOptionIndex !== undefined &&
                    block.selectedOptionIndex === block.correctOptionIndex;

                  return (
                    <div key={block.id} className="space-y-2">
                      {block.type === 'text' && (
                        <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 whitespace-pre-line">
                          {block.content || 'Static instruction block'}
                        </p>
                      )}

                      {block.type === 'media' && block.content && (
                        <div className="rounded-xl overflow-hidden border border-slate-200">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={block.content}
                            alt="Assignment reference media"
                            className="max-h-72 w-full object-contain bg-slate-50"
                          />
                        </div>
                      )}

                      {block.type === 'divider' && (
                        <hr className="border-slate-200 my-2" />
                      )}

                      {block.type === 'multiple-choice' && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                              Question {idx + 1}: {block.question || block.label}
                            </h4>
                            {block.correctOptionIndex !== undefined && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isCorrectMc
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {isCorrectMc ? 'Auto-Graded: Correct' : 'Incorrect'}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            {block.options?.map((opt, oIdx) => {
                              const isStudentChoice =
                                block.selectedOptionIndex === oIdx;
                              const isTeacherCorrect =
                                block.correctOptionIndex === oIdx;

                              let rowStyle =
                                'bg-slate-50 border-slate-200 text-slate-600';
                              if (isStudentChoice && isTeacherCorrect) {
                                rowStyle =
                                  'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold';
                              } else if (isStudentChoice && !isTeacherCorrect) {
                                rowStyle =
                                  'bg-rose-50 border-rose-300 text-rose-900 font-semibold';
                              } else if (isTeacherCorrect) {
                                rowStyle =
                                  'bg-emerald-50/40 border-emerald-200 text-emerald-800';
                              }

                              return (
                                <div
                                  key={oIdx}
                                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${rowStyle}`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                        isStudentChoice
                                          ? 'border-indigo-600 bg-indigo-600'
                                          : 'border-slate-300'
                                      }`}
                                    >
                                      {isStudentChoice && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                      )}
                                    </span>
                                    <span>{opt}</span>
                                  </div>

                                  <div className="flex items-center gap-2 text-[10px] font-bold">
                                    {isStudentChoice && (
                                      <span className="text-indigo-700">
                                        Student Pick
                                      </span>
                                    )}
                                    {isTeacherCorrect && (
                                      <span className="text-emerald-700">
                                        ✓ Answer Key
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {(block.type === 'short-answer' ||
                        block.type === 'rich-text') && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                            Question {idx + 1}: {block.question || block.label}
                          </h4>
                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-800 leading-relaxed font-medium whitespace-pre-line">
                            {block.content ? (
                              block.content
                            ) : (
                              <span className="text-slate-400 italic">
                                No response entered by student.
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {block.type === 'upload' && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                            Question {idx + 1}: {block.question || block.label}
                          </h4>
                          {block.content ? (
                            <div className="border border-slate-200 bg-slate-50 rounded-xl p-3 text-xs font-medium text-slate-700 flex items-center gap-2">
                              📎 {block.content}
                            </div>
                          ) : (
                            <div className="border border-dashed border-red-300 bg-red-50/30 rounded-xl p-4 text-center text-xs text-red-600 font-medium">
                              ⚠️ No file attached. The student skipped this upload block.
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        {/* COLUMN 3: LIVE GRADING & SCORE ENTRY WRAPPER */}
        <aside className="w-1/4 bg-white border-l border-slate-200 p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-4 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Awarded Score
              </p>
              <div className="text-3xl font-black mt-1">
                {currentSubmission ? totalCalculatedScore : '—'}{' '}
                <span className="text-xs font-normal text-slate-500">
                  / {maxAssignmentPoints} pts
                </span>
              </div>
            </div>

            {currentSubmission ? (
              <>
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Question Breakdown
                  </h3>

                  {gradableBlocks.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No gradable question blocks in this assignment.
                    </p>
                  ) : (
                    gradableBlocks.map((block, idx) => (
                      <div
                        key={block.id}
                        className="flex items-center justify-between gap-2"
                      >
                        <div className="flex-1 min-w-0">
                          <label className="block text-xs font-bold text-slate-700 truncate">
                            Q{idx + 1}: {block.question || block.label}
                          </label>
                          <span className="text-[10px] text-slate-400 capitalize">
                            {block.type.replace('-', ' ')} • Max{' '}
                            {block.maxPoints ?? 0} pts
                          </span>
                        </div>
                        <input
                          type="number"
                          step="any"
                          min={0}
                          max={block.maxPoints ?? maxAssignmentPoints}
                          value={block.awardedPoints ?? 0}
                          onChange={(e) =>
                            handleBlockScoreChange(block.id, e.target.value)
                          }
                          className="w-16 border border-slate-200 rounded-lg p-1.5 text-center text-xs font-bold outline-none focus:border-indigo-600"
                        />
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Image
                      src="/images/message-square.png"
                      alt="Comment icon"
                      width={20}
                      height={20}
                      className="w-5 h-5"
                    />
                    Feedback Comments
                  </label>
                  <textarea
                    rows={4}
                    value={currentSubmission.teacher_feedback ?? ''}
                    onChange={(e) => handleFeedbackChange(e.target.value)}
                    placeholder="Type qualitative feedback for the student..."
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none"
                  />
                </div>
              </>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-500 text-center">
                Rubric scoring and feedback will unlock once a submission exists for this student.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex gap-2">
            <button
              type="button"
              onClick={() => handleNavigateStudent('prev')}
              disabled={currentIndex <= 0}
              className="flex-1 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-700 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <Image
                src="/images/back.png"
                alt="Previous"
                width={18}
                height={18}
                className="w-4 h-4"
              />
              Previous
            </button>
            <button
              type="button"
              onClick={() => handleNavigateStudent('next')}
              disabled={
                currentIndex < 0 || currentIndex >= filteredRoster.length - 1
              }
              className="flex-1 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              Next Student
              <Image
                src="/images/forward.png"
                alt="Next"
                width={18}
                height={18}
                className="w-4 h-4"
              />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function TeacherGradingView() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-xs text-slate-500">
          Loading grading workspace...
        </div>
      }
    >
      <TeacherGradingContent />
    </Suspense>
  );
}
