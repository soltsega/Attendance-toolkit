import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Edit3, 
  Save, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  HelpCircle, 
  FileText,
  Search,
  Filter,
  Check,
  Plus,
  Trash2
} from 'lucide-react';
import { CourseSession, Student, AttendanceRecord, AttendanceStatus } from '../types';
import { STATUS_TRANSLATIONS } from '../lib/mockData';
import { getCurrentTimeString } from '../lib/ethiopianCalendar';
import { ConfirmRemoveAttendanceModal } from './ConfirmRemoveAttendanceModal';
import { isStudentEligibleForSession } from '../lib/storage';

interface AttendanceEditorProps {
  sessions: CourseSession[];
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  onUpdateRecord: (record: AttendanceRecord) => Promise<void>;
  onCreateRecord: (sessionId: string, studentId: string, status: AttendanceStatus, time?: string, notes?: string) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onOpenAddCourse: () => void;
}

export const AttendanceEditor: React.FC<AttendanceEditorProps> = ({
  sessions,
  students,
  attendanceRecords,
  onUpdateRecord,
  onCreateRecord,
  onDeleteRecord,
  onOpenAddCourse
}) => {
  const [selectedSessionId, setSelectedSessionId] = useState<string>(sessions[0]?.id || '');

  useEffect(() => {
    if (sessions.length > 0 && !sessions.some((s) => s.id === selectedSessionId)) {
      setSelectedSessionId(sessions[0].id);
    }
  }, [sessions, selectedSessionId]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all');
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  
  // Local edit inputs
  const [tempStatus, setTempStatus] = useState<AttendanceStatus>('present');
  const [tempTime, setTempTime] = useState<string>('');
  const [tempNote, setTempNote] = useState<string>('');

  // Pending deletion target for warning modal
  const [pendingDelete, setPendingDelete] = useState<{
    student: Student;
    record: AttendanceRecord;
  } | null>(null);

  const currentSession = sessions.find((s) => s.id === selectedSessionId);

  // Map attendance records for current session
  const currentAttendance = attendanceRecords.filter((r) => r.session_id === selectedSessionId);
  const attendanceMap = new Map<string, AttendanceRecord>();
  currentAttendance.forEach((r) => attendanceMap.set(r.student_id, r));

  const startEdit = (record: AttendanceRecord) => {
    setEditingRecordId(record.id);
    setTempStatus(record.status);
    setTempTime(record.check_in_time);
    setTempNote(record.notes || '');
  };

  const handleSaveEdit = async (record: AttendanceRecord) => {
    await onUpdateRecord({
      ...record,
      status: tempStatus,
      check_in_time: tempTime,
      notes: tempNote
    });
    setEditingRecordId(null);
  };

  const handleQuickStatusChange = async (studentId: string, newStatus: AttendanceStatus) => {
    const existing = attendanceMap.get(studentId);
    if (existing) {
      await onUpdateRecord({
        ...existing,
        status: newStatus
      });
    } else {
      if (!selectedSessionId) return;
      await onCreateRecord(selectedSessionId, studentId, newStatus, getCurrentTimeString(), 'በአስተዳዳሪ በእጅ የተመዘገበ');
    }
  };

  const eligibleStudents = students.filter(
    (student) => isStudentEligibleForSession(student, currentSession) || attendanceMap.has(student.id)
  );

  const filteredStudents = eligibleStudents.filter((student) => {
    const rec = attendanceMap.get(student.id);
    const status: AttendanceStatus = rec ? rec.status : 'absent';

    if (statusFilter !== 'all' && status !== statusFilter) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = student.full_name.toLowerCase().includes(q);
      const matchCode = student.student_id_code.toLowerCase().includes(q);
      const matchChristian = (student.christian_name || '').toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchChristian) return false;
    }

    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-[#58111A] text-[#E8C56A]">
              <Edit3 className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              የአቴንዳንስ መዝገብ ማስተካከያ (Admin Attendance Editor)
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            የተማሪዎችን አቴንዳንስ ወደኋላ ተመልሰው ያስተካክሉ
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            የተማሪዎች ሁኔታ ሲቀየር (ምሳሌ፡ የቀሩበት በፈቃድ ሲተካ ወይም ሰዓት ሲስተካከል) በቀላሉ ያስተካክሉ።
          </p>
          {currentSession && (
            <p className="text-xs text-[#781A28] font-bold mt-1">
              የሚታዩት: {currentSession.grade_group === 'ሁሉንም' ? 'ሁሉም ክፍሎች' : `${currentSession.grade_group} ብቻ`} ({eligibleStudents.length} ተማሪዎች)
            </p>
          )}
        </div>

        {/* Select Course Dropdown or Add Button */}
        {sessions.length > 0 ? (
          <div className="flex items-center gap-2 bg-[#F8F4EB] p-2 rounded-xl border border-amber-900/15">
            <Calendar className="w-4 h-4 text-[#781A28]" />
            <span className="text-xs font-bold text-gray-700">ኮርስ:</span>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="bg-transparent text-xs md:text-sm font-bold text-[#781A28] outline-none cursor-pointer max-w-[260px]"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.session_date})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <button
            onClick={onOpenAddCourse}
            className="px-4 py-2 bg-[#781A28] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>ኮርስ ጨምር</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-900/10 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ተማሪዎችን በስም ወይም በመታወቂያ ይፈልጉ..."
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:border-[#781A28] outline-none"
            />
          </div>

          {/* Status Filter Buttons */}
          <div className="flex rounded-xl bg-gray-100 p-1 border border-gray-200 shrink-0 overflow-x-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
              }`}
            >
              ሁሉንም
            </button>
            <button
              onClick={() => setStatusFilter('present')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'present' ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600'
              }`}
            >
              ተገኝተዋል
            </button>
            <button
              onClick={() => setStatusFilter('late')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'late' ? 'bg-amber-500 text-white shadow-sm' : 'text-gray-600'
              }`}
            >
              አርፍደዋል
            </button>
            <button
              onClick={() => setStatusFilter('permission')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'permission' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600'
              }`}
            >
              ፈቃድ
            </button>
            <button
              onClick={() => setStatusFilter('absent')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === 'absent' ? 'bg-rose-600 text-white shadow-sm' : 'text-gray-600'
              }`}
            >
              ቀርተዋል
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Records Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-900/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-[#F8F4EB] text-gray-700 font-bold border-b">
              <tr>
                <th className="p-3">ተማሪ</th>
                <th className="p-3">የመታወቂያ ኮድ</th>
                <th className="p-3">የአቴንዳንስ ሁኔታ</th>
                <th className="p-3">የገቡበት ሰዓት</th>
                <th className="p-3">ማስታወሻ / ምክንያት</th>
                <th className="p-3 text-right">የሁኔታ ፈጣን መቀየሪያ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.map((student) => {
                const rec = attendanceMap.get(student.id);
                const currentStatus: AttendanceStatus = rec ? rec.status : 'absent';
                const isEditing = rec && editingRecordId === rec.id;
                const config = STATUS_TRANSLATIONS[currentStatus];

                return (
                  <tr key={student.id} className="hover:bg-amber-50/20 transition-colors">
                    {/* Student Info */}
                    <td className="p-3 font-semibold text-gray-900 flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: student.avatar_color || '#781A28' }}
                      >
                        {student.full_name.charAt(0)}
                      </div>
                      <div>
                        <span>{student.full_name}</span>
                        {student.christian_name && (
                          <span className="block text-[10px] text-[#781A28] font-normal">
                            {student.christian_name}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* ID Code */}
                    <td className="p-3 font-mono font-bold text-gray-600">
                      {student.student_id_code}
                    </td>

                    {/* Current Status Badge or Edit Dropdown */}
                    <td className="p-3">
                      {isEditing ? (
                        <select
                          value={tempStatus}
                          onChange={(e) => setTempStatus(e.target.value as AttendanceStatus)}
                          className="text-xs p-1 border border-gray-300 rounded font-semibold bg-white"
                        >
                          <option value="present">ተገኝቷል</option>
                          <option value="late">አርፍዷል</option>
                          <option value="permission">ፈቃድ</option>
                          <option value="absent">አልተገኘም</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${config.bg} ${config.color} ${config.border}`}
                        >
                          {config.label}
                        </span>
                      )}
                    </td>

                    {/* Check In Time */}
                    <td className="p-3 font-mono text-gray-600">
                      {isEditing ? (
                        <input
                          type="text"
                          value={tempTime}
                          onChange={(e) => setTempTime(e.target.value)}
                          className="w-20 text-xs p-1 border rounded"
                        />
                      ) : (
                        rec?.check_in_time || '-'
                      )}
                    </td>

                    {/* Notes */}
                    <td className="p-3 text-gray-500 text-xs">
                      {isEditing ? (
                        <input
                          type="text"
                          placeholder="ማስታወሻ..."
                          value={tempNote}
                          onChange={(e) => setTempNote(e.target.value)}
                          className="w-full text-xs p-1 border rounded"
                        />
                      ) : (
                        rec?.notes || (rec ? '-' : 'ምዝገባ የለም (ቀርቷል)')
                      )}
                    </td>

                    {/* Quick Status Buttons or Save Edit */}
                    <td className="p-3 text-right">
                      {isEditing ? (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleSaveEdit(rec!)}
                            className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                            title="አስቀምጥ"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingRecordId(null)}
                            className="p-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                            title="ሰርዝ"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleQuickStatusChange(student.id, 'present')}
                            className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === 'present'
                                ? 'bg-emerald-600 text-white'
                                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                            }`}
                            title="ተገኝቷል አድርግ"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleQuickStatusChange(student.id, 'late')}
                            className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === 'late'
                                ? 'bg-amber-500 text-white'
                                : 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                            }`}
                            title="አርፍዷል አድርግ"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleQuickStatusChange(student.id, 'permission')}
                            className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === 'permission'
                                ? 'bg-blue-600 text-white'
                                : 'text-blue-700 bg-blue-50 hover:bg-blue-100'
                            }`}
                            title="ፈቃድ አድርግ"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleQuickStatusChange(student.id, 'absent')}
                            className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === 'absent'
                                ? 'bg-rose-600 text-white'
                                : 'text-rose-700 bg-rose-50 hover:bg-rose-100'
                            }`}
                            title="ቀርቷል አድርግ"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                          {rec && (
                            <>
                              <button
                                onClick={() => startEdit(rec)}
                                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 ml-1"
                                title="ዝርዝር ማስተካከያ"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setPendingDelete({ student, record: rec })}
                                className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50"
                                title="ከአቴንዳንስ ዝርዝር አስወግድ"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Warning Modal before removing a student's attendance record */}
      <ConfirmRemoveAttendanceModal
        isOpen={Boolean(pendingDelete)}
        student={pendingDelete?.student || null}
        record={pendingDelete?.record || null}
        session={currentSession}
        onConfirm={onDeleteRecord}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
};

