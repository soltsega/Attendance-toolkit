import React, { useState } from 'react';
import { 
  UserCheck, 
  Search, 
  Check, 
  Clock, 
  FileText, 
  XCircle, 
  Phone, 
  AlertCircle,
  HelpCircle,
  BookOpen,
  Plus,
  Trash2
} from 'lucide-react';
import { Student, AttendanceRecord, CourseSession, AttendanceStatus } from '../types';
import { GRADE_GROUPS, STATUS_TRANSLATIONS } from '../lib/mockData';
import { playSuccessChime } from '../lib/sound';
import { CourseFormFields } from './CourseQuickAdd';
import { ConfirmRemoveAttendanceModal } from './ConfirmRemoveAttendanceModal';
import { getEligibleStudentsForSession, normalizeGradeGroup } from '../lib/storage';

interface ManualAttendanceProps {
  activeSession: CourseSession | undefined;
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  onRecordAttendance: (studentId: string, status: AttendanceStatus, notes?: string) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onSaveSession: (session: Partial<CourseSession>) => Promise<void>;
  onOpenAddCourse: () => void;
}

export const ManualAttendance: React.FC<ManualAttendanceProps> = ({
  activeSession,
  students,
  attendanceRecords,
  onRecordAttendance,
  onDeleteRecord,
  onSaveSession,
  onOpenAddCourse
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('ሁሉንም');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unmarked' | 'marked'>('all');
  const [studentNotes, setStudentNotes] = useState<Record<string, string>>({});
  const [showNoteInputId, setShowNoteInputId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    student: Student;
    record: AttendanceRecord;
  } | null>(null);

  const isSpecificGradeCourse = Boolean(
    activeSession && activeSession.grade_group && activeSession.grade_group !== 'ሁሉንም'
  );

  // Only show students eligible for the active course's grade level
  const eligibleStudents = activeSession
    ? getEligibleStudentsForSession(students, activeSession)
    : students;

  const sessionAttendance = attendanceRecords.filter(
    (r) => r.session_id === activeSession?.id
  );

  const attendanceMap = new Map<string, AttendanceRecord>();
  sessionAttendance.forEach((rec) => {
    attendanceMap.set(rec.student_id, rec);
  });

  // Filter students
  const filteredStudents = eligibleStudents.filter((student) => {
    // Additional manual grade filter when course is for all grades
    if (!isSpecificGradeCourse && selectedGrade !== 'ሁሉንም') {
      if (normalizeGradeGroup(student.grade_group) !== normalizeGradeGroup(selectedGrade)) {
        return false;
      }
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = student.full_name.toLowerCase().includes(q);
      const matchChristian = (student.christian_name || '').toLowerCase().includes(q);
      const matchCode = student.student_id_code.toLowerCase().includes(q);
      const matchPhone = (student.phone || '').includes(q) || (student.parent_phone || '').includes(q);
      if (!matchName && !matchChristian && !matchCode && !matchPhone) return false;
    }

    // Attended vs Absent/Unmarked filter
    const rec = attendanceMap.get(student.id);
    const isAttended = Boolean(rec && rec.status !== 'absent');
    if (filterStatus === 'unmarked' && isAttended) return false;
    if (filterStatus === 'marked' && !isAttended) return false;

    return true;
  });

  const handleMark = async (studentId: string, status: AttendanceStatus) => {
    if (!activeSession) {
      alert('እባክዎ መጀመሪያ የሚሰጠውን ኮርስ (ትምህርት) ያስገቡ!');
      return;
    }
    const note = studentNotes[studentId] || 'መታወቂያ ካርድ በመርሳት በእጅ የተመዘገበ';
    await onRecordAttendance(studentId, status, note);
    playSuccessChime();
    setShowNoteInputId(null);
  };

  const markedCount = eligibleStudents.filter((s) => {
    const rec = attendanceMap.get(s.id);
    return Boolean(rec && rec.status !== 'absent');
  }).length;
  const unmarkedCount = Math.max(0, eligibleStudents.length - markedCount);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Info Banner */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-[#58111A] text-[#E8C56A]">
              <UserCheck className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              በእጅ ማጽደቂያ እና መመዝገቢያ (መታወቂያ ለረሱ ተማሪዎች)
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            ተማሪዎችን በስም ፈልገው ያጽድቁ
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            የ QR መታወቂያ ካርዳቸውን የረሱ ወይም ያልያዙ ተማሪዎችን በስም ወይም በስልክ ፈልገው አቴንዳንሳቸውን ያጽድቁ።
          </p>
          {activeSession && (
            <p className="text-xs text-[#781A28] font-bold mt-1">
              ወቅታዊ ኮርስ: {activeSession.title} ({activeSession.grade_group})
            </p>
          )}
        </div>

        {/* Quick Summary Pill + Add Course */}
        <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
          <button
            onClick={onOpenAddCourse}
            className="px-3 py-2 bg-amber-50 text-[#781A28] border border-amber-300 hover:bg-amber-100 rounded-xl text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ኮርስ ጨምር</span>
          </button>
          <div className="flex-1 md:flex-initial bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-center">
            <span className="text-[11px] text-emerald-800 font-semibold block">የተገኙ</span>
            <span className="text-lg font-bold text-emerald-700">{markedCount}</span>
          </div>
          <div className="flex-1 md:flex-initial bg-rose-50 border border-rose-200 px-4 py-2 rounded-xl text-center">
            <span className="text-[11px] text-rose-800 font-semibold block">ቀርተዋል</span>
            <span className="text-lg font-bold text-rose-700">{unmarkedCount}</span>
          </div>
        </div>
      </div>

      {/* Inline Add Course Card if no active course exists */}
      {!activeSession && (
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border-2 border-[#C59B27]/40">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-gray-100">
            <div className="p-2.5 bg-[#58111A] text-[#E8C56A] rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900">
                መጀመሪያ አቴንዳንስ የሚወሰድበትን ኮርስ (ትምህርት) ያስገቡ
              </h3>
              <p className="text-xs text-gray-500">
                ተማሪዎችን በእጅ ከማጽደቅዎ በፊት የሚሰጠውን ኮርስ፣ መምህር እና የክፍል ደረጃ ይሙሉ
              </p>
            </div>
          </div>
          <CourseFormFields onSubmit={onSaveSession} compact />
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-900/10 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="በተማሪው ሙሉ ስም፣ ክርስትና ስም፣ መታወቂያ ቁጥር ወይም ስልክ ይፈልጉ..."
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:border-[#781A28] focus:ring-1 focus:ring-[#781A28] outline-none transition-all"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex rounded-xl bg-gray-100 p-1 border border-gray-200 shrink-0">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filterStatus === 'all'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              ሁሉንም ({eligibleStudents.length})
            </button>
            <button
              onClick={() => setFilterStatus('unmarked')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filterStatus === 'unmarked'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              ቀርተዋል ({unmarkedCount})
            </button>
            <button
              onClick={() => setFilterStatus('marked')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filterStatus === 'marked'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              የተገኙ ({markedCount})
            </button>
          </div>
        </div>

        {/* Grade Category Pills (Shown when course is for all grades; otherwise shows locked course grade badge) */}
        {isSpecificGradeCourse ? (
          <div className="flex items-center gap-2 pt-1 text-xs">
            <span className="bg-[#58111A] text-[#E8C56A] px-3 py-1 rounded-full font-bold">
              የሚታዩት: {activeSession?.grade_group} ተማሪዎች ብቻ ({eligibleStudents.length})
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
            {GRADE_GROUPS.map((grade) => (
              <button
                key={grade}
                onClick={() => setSelectedGrade(grade)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedGrade === grade
                    ? 'bg-[#781A28] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {grade}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Student List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredStudents.length === 0 ? (
          <div className="md:col-span-2 bg-white rounded-2xl p-12 text-center border border-dashed border-gray-300">
            <AlertCircle className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <h4 className="font-bold text-gray-700">ምንም ተማሪ አልተገኘም</h4>
            <p className="text-xs text-gray-500 mt-1">የፍለጋ ቃሉን ይቀይሩ ወይም ሁሉንም ተማሪዎች ያሳዩ</p>
          </div>
        ) : (
          filteredStudents.map((student) => {
            const attendance = attendanceMap.get(student.id);
            const isMarked = Boolean(attendance);
            const statusConfig = attendance ? STATUS_TRANSLATIONS[attendance.status] : null;

            return (
              <div
                key={student.id}
                className={`bg-white rounded-2xl p-4 shadow-sm border transition-all ${
                  isMarked
                    ? 'border-emerald-200 bg-emerald-50/15'
                    : 'border-amber-900/10 hover:border-[#781A28]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Left: Avatar and Names */}
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm shrink-0 border-2 border-white"
                      style={{ backgroundColor: student.avatar_color || '#781A28' }}
                    >
                      {student.full_name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-gray-900 text-sm md:text-base">
                          {student.full_name}
                        </h4>
                        <span className="text-[10px] font-mono bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                          {student.student_id_code}
                        </span>
                      </div>
                      {student.christian_name && (
                        <p className="text-xs text-[#781A28] font-medium">
                          የክርስትና: {student.christian_name}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-0.5">
                        ክፍል: <span className="font-medium text-gray-700">{student.grade_group}</span>
                      </p>
                    </div>
                  </div>

                  {/* Right: Current Status badge if already marked */}
                  {statusConfig && (
                    <div className="text-right">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold border ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border}`}
                      >
                        {statusConfig.label}
                      </span>
                      <span className="block text-[10px] text-gray-400 mt-0.5 font-mono">
                        {attendance?.check_in_time}
                      </span>
                    </div>
                  )}
                </div>

                {/* Contact Information */}
                {(student.phone || student.parent_phone) && (
                  <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center gap-3 text-xs text-gray-500">
                    {student.phone && (
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3 h-3 text-gray-400" />
                        {student.phone}
                      </span>
                    )}
                    {student.parent_phone && (
                      <span className="text-[11px] text-gray-400">
                        (ወላጅ: {student.parent_phone})
                      </span>
                    )}
                  </div>
                )}

                {/* Note input area if toggled */}
                {showNoteInputId === student.id && (
                  <div className="mt-3 p-2 bg-amber-50/50 rounded-xl border border-amber-200">
                    <input
                      type="text"
                      placeholder="ምክንያት / ማስታወሻ ይጻፉ (ምሳሌ፡ በሕመም ፈቃድ ጠይቀዋል)..."
                      value={studentNotes[student.id] || ''}
                      onChange={(e) =>
                        setStudentNotes({ ...studentNotes, [student.id]: e.target.value })
                      }
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg outline-none focus:border-[#781A28]"
                    />
                  </div>
                )}

                {/* Action Buttons Row */}
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-1.5 flex-wrap">
                  {/* Quick Note Toggle */}
                  <button
                    onClick={() =>
                      setShowNoteInputId(showNoteInputId === student.id ? null : student.id)
                    }
                    className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                    title="ማስታወሻ ጨምር"
                  >
                    <FileText className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5 flex-1 justify-end">
                    {/* Mark Present */}
                    <button
                      onClick={() => handleMark(student.id, 'present')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                        attendance?.status === 'present'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>ተገኝቷል</span>
                    </button>

                    {/* Mark Late */}
                    <button
                      onClick={() => handleMark(student.id, 'late')}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                        attendance?.status === 'late'
                          ? 'bg-amber-500 text-white shadow-sm'
                          : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>አርፍዷል</span>
                    </button>

                    {/* Mark Permission */}
                    <button
                      onClick={() => handleMark(student.id, 'permission')}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                        attendance?.status === 'permission'
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>ፈቃድ</span>
                    </button>

                    {/* Mark Absent */}
                    <button
                      onClick={() => handleMark(student.id, 'absent')}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                        attendance?.status === 'absent'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>ቀርቷል</span>
                    </button>

                    {/* Remove from Attendance List */}
                    {attendance && (
                      <button
                        onClick={() => setPendingDelete({ student, record: attendance })}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-xl transition-colors"
                        title="ከአቴንዳንስ ዝርዝር አስወግድ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Warning Modal before removing a student's attendance record */}
      <ConfirmRemoveAttendanceModal
        isOpen={Boolean(pendingDelete)}
        student={pendingDelete?.student || null}
        record={pendingDelete?.record || null}
        session={activeSession}
        onConfirm={onDeleteRecord}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
};

