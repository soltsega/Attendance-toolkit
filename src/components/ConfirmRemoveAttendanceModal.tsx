import React, { useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { AttendanceRecord, CourseSession, Student } from '../types';
import { STATUS_TRANSLATIONS } from '../lib/mockData';

interface ConfirmRemoveAttendanceModalProps {
  isOpen: boolean;
  student: Student | null;
  record: AttendanceRecord | null;
  session?: CourseSession;
  onConfirm: (recordId: string) => Promise<void>;
  onClose: () => void;
}

export const ConfirmRemoveAttendanceModal: React.FC<ConfirmRemoveAttendanceModalProps> = ({
  isOpen,
  student,
  record,
  session,
  onConfirm,
  onClose
}) => {
  const [removing, setRemoving] = useState(false);

  if (!isOpen || !student || !record) return null;

  const statusInfo = STATUS_TRANSLATIONS[record.status] || {
    label: record.status,
    color: 'text-gray-700',
    bg: 'bg-gray-100',
    border: 'border-gray-200'
  };

  const handleConfirm = async () => {
    setRemoving(true);
    try {
      await onConfirm(record.id);
      onClose();
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border-2 border-rose-200">
        {/* Warning Header */}
        <div className="bg-rose-700 text-white p-5 flex justify-between items-center border-b-4 border-amber-400">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/15 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">ማስጠንቀቂያ: ከአቴንዳንስ ዝርዝር መሰረዝ</h3>
              <p className="text-[11px] text-rose-100">Confirm Attendance Removal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={removing}
            className="text-white/75 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl text-xs text-amber-950 leading-relaxed flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-800 mb-0.5">
                እርግጠኛ ነዎት ይህን የአቴንዳንስ ምዝገባ ማስወገድ ይፈልጋሉ?
              </p>
              <p>
                ይህን ምዝገባ ሲያስወግዱ ከኮርሱ የአቴንዳንስ ዝርዝር እና ከውሂብ ጎታ (Supabase) ላይ በቋሚነት ይሰረዛል፤ የተማሪው ስታቲስቲክስም ወዲያውኑ ይታደሳል። ይህን እርምጃ ወደኋላ መመለስ አይቻልም።
              </p>
            </div>
          </div>

          {/* Instance details */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-500">ተማሪ:</span>
              <span className="font-bold text-gray-900">
                {student.full_name} ({student.student_id_code})
              </span>
            </div>
            {session && (
              <div className="flex justify-between items-center pb-2 border-b border-gray-200 gap-2">
                <span className="text-gray-500 shrink-0">ኮርስ:</span>
                <span className="font-semibold text-gray-800 text-right truncate">
                  {session.title}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-500">የተመዘገበበት ሁኔታ:</span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold border ${statusInfo.bg} ${statusInfo.color} ${statusInfo.border}`}
              >
                {statusInfo.label}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">የተመዘገበበት ሰዓት:</span>
              <span className="font-mono font-semibold text-gray-800">
                {record.check_in_time}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={removing}
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-bold transition-colors"
          >
            ተመለስ / ሰርዝ
          </button>
          <button
            type="button"
            disabled={removing}
            onClick={handleConfirm}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition-colors disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4" />
            <span>{removing ? 'በማስወገድ ላይ...' : 'አዎ፣ ከዝርዝሩ አስወግድ'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
