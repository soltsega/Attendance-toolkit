import React, { useState } from 'react';
import { BookOpen, Plus, X } from 'lucide-react';
import { CourseSession } from '../types';
import { GRADE_GROUPS } from '../lib/mockData';
import { getTodayDateString } from '../lib/ethiopianCalendar';

interface CourseFormFieldsProps {
  initialData?: Partial<CourseSession>;
  onSubmit: (session: Partial<CourseSession>) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
  compact?: boolean;
}

export const CourseFormFields: React.FC<CourseFormFieldsProps> = ({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'ኮርሱን ጨምር እና አቴንዳንስ ጀምር',
  compact = false
}) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [instructor, setInstructor] = useState(initialData?.instructor || '');
  const [courseCode, setCourseCode] = useState(initialData?.course_code || '');
  const [gradeGroup, setGradeGroup] = useState(initialData?.grade_group || 'ሁሉንም');
  const [sessionDate, setSessionDate] = useState(initialData?.session_date || getTodayDateString());
  const [startTime, setStartTime] = useState(initialData?.start_time || '09:00');
  const [endTime, setEndTime] = useState(initialData?.end_time || '11:30');
  const [status, setStatus] = useState<'active' | 'completed' | 'scheduled'>(
    initialData?.status || 'active'
  );
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !instructor.trim()) {
      alert('እባክዎ የሚሰጠውን የትምህርት (ኮርስ) ስም እና የመምህሩን ስም ያስገቡ!');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        ...initialData,
        title: title.trim(),
        instructor: instructor.trim(),
        course_code: courseCode.trim(),
        grade_group: gradeGroup,
        session_date: sessionDate,
        start_time: startTime,
        end_time: endTime,
        status,
        notes: notes.trim()
      });

      if (!initialData?.id) {
        setTitle('');
        setInstructor('');
        setCourseCode('');
        setNotes('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-800 mb-1">
            ለአቴንዳንስ የሚሰጠው ኮርስ / የትምህርቱ ስም *
          </label>
          <input
            type="text"
            required
            placeholder="የሚሰጠውን ትምህርት ስም እዚህ ይጻፉ (ምሳሌ፡ ትምህርተ ሃይማኖት)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] focus:ring-1 focus:ring-[#781A28] outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-800 mb-1">
            የመምህሩ / የአስተማሪው ስም *
          </label>
          <input
            type="text"
            required
            placeholder="የመምህሩን ስም ያስገቡ..."
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-800 mb-1">
            የሚሰጥበት የክፍል ደረጃ
          </label>
          <select
            value={gradeGroup}
            onChange={(e) => setGradeGroup(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none font-semibold"
          >
            {GRADE_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-800 mb-1">ቀን</label>
          <input
            type="date"
            value={sessionDate}
            onChange={(e) => setSessionDate(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1">መጀመሪያ ሰዓት</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-2.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1">ማብቂያ ሰዓት</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-2.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none"
            />
          </div>
        </div>

        {!compact && (
          <>
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1">
                የኮርስ ኮድ (አማራጭ)
              </label>
              <input
                type="text"
                placeholder="ምሳሌ፡ COURSE-01"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1">ሁኔታ</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'completed' | 'scheduled')}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none"
              >
                <option value="active">ቀጥታ በመካሄድ ላይ</option>
                <option value="scheduled">የታቀደ</option>
                <option value="completed">የተጠናቀቀ</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-800 mb-1">ማስታወሻ (አማራጭ)</label>
              <textarea
                rows={2}
                placeholder="ስለ ትምህርቱ ተጨማሪ ማስታወሻ..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:border-[#781A28] outline-none"
              />
            </div>
          </>
        )}
      </div>

      <div className="pt-2 flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold hover:bg-gray-50"
          >
            ሰርዝ
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-xs md:text-sm font-bold shadow-md flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#E8C56A]" />
          <span>{submitting ? 'በማስቀመጥ ላይ...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
};

interface QuickAddCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCourse: (session: Partial<CourseSession>) => Promise<void>;
  editingCourse?: CourseSession | null;
}

export const QuickAddCourseModal: React.FC<QuickAddCourseModalProps> = ({
  isOpen,
  onClose,
  onSaveCourse,
  editingCourse
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-amber-900/10">
        <div className="bg-[#58111A] text-white p-5 flex justify-between items-center border-b-4 border-[#C59B27]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#E8C56A]" />
            <h3 className="font-bold text-base md:text-lg">
              {editingCourse ? 'የኮርሱን መረጃ ማስተካከያ' : 'ለአቴንዳንስ የሚሰጥ አዲስ ኮርስ ጨምር'}
            </h3>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          <CourseFormFields
            initialData={editingCourse || undefined}
            submitLabel={editingCourse ? 'ለውጦችን አስቀምጥ' : 'ኮርሱን ጨምር እና ምረጥ'}
            onCancel={onClose}
            onSubmit={async (data) => {
              await onSaveCourse(data);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
