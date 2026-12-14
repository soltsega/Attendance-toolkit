import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { Scanner } from './components/Scanner';
import { ManualAttendance } from './components/ManualAttendance';
import { StudentsManager } from './components/StudentsManager';
import { AttendanceEditor } from './components/AttendanceEditor';
import { DescriptiveStats } from './components/DescriptiveStats';
import { SessionsManager } from './components/SessionsManager';
import { SupabaseSetupModal } from './components/SupabaseSetupModal';
import { StudentRegistrationForm } from './components/StudentRegistrationForm';
import { QuickAddCourseModal } from './components/CourseQuickAdd';
import { SUNDAY_SCHOOL_FULL_NAME } from './lib/constants';

import { 
  fetchStudents, 
  fetchSessions, 
  fetchAttendance, 
  saveStudent, 
  deleteStudent, 
  saveSession, 
  deleteSession,
  recordAttendance, 
  updateAttendanceRecord, 
  deleteAttendanceRecord,
  initDefaultData 
} from './lib/storage';
import { getSupabaseClient } from './lib/supabase';
import { Student, CourseSession, AttendanceRecord, AttendanceStatus } from './types';

export function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [sessions, setSessions] = useState<CourseSession[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState<boolean>(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize and load data
  const loadAllData = async () => {
    initDefaultData();
    const [fetchedStudents, fetchedSessions, fetchedAttendance] = await Promise.all([
      fetchStudents(),
      fetchSessions(),
      fetchAttendance()
    ]);

    setStudents(fetchedStudents);
    setSessions(fetchedSessions);
    setAttendanceRecords(fetchedAttendance);

    // Pick active session
    if (fetchedSessions.length > 0) {
      // Find today's session or the first active one
      const today = new Date().toISOString().split('T')[0];
      const todaySession = fetchedSessions.find((s) => s.session_date === today);
      const active = todaySession || fetchedSessions.find((s) => s.status === 'active') || fetchedSessions[0];
      setActiveSessionId((prev) => prev || active.id);
    }

    setIsSupabaseConnected(Boolean(getSupabaseClient()));
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  // Handler: Record attendance (via QR or manual)
  const handleRecordAttendance = async (
    studentId: string,
    status: AttendanceStatus,
    notes?: string
  ) => {
    if (!activeSession) return;
    const newRecord = await recordAttendance({
      sessionId: activeSession.id,
      studentId,
      status,
      markedVia: currentTab === 'scanner' ? 'qr_scan' : 'manual',
      notes
    });

    setAttendanceRecords((prev) => {
      const idx = prev.findIndex((r) => r.session_id === newRecord.session_id && r.student_id === newRecord.student_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newRecord;
        return copy;
      }
      return [newRecord, ...prev];
    });
  };

  // Handler: Save Student
  const handleSaveStudent = async (studentData: Partial<Student>): Promise<Student> => {
    const saved = await saveStudent(studentData);
    setStudents((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
    return saved;
  };

  // Handler: Delete Student
  const handleDeleteStudent = async (studentId: string) => {
    await deleteStudent(studentId);
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  // Handler: Save Course Session
  const handleSaveSession = async (sessionData: Partial<CourseSession>) => {
    const saved = await saveSession(sessionData);
    setSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
    setActiveSessionId(saved.id);
  };

  // Handler: Delete Course Session
  const handleDeleteSession = async (sessionId: string) => {
    await deleteSession(sessionId);
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (activeSessionId === sessionId) {
        setActiveSessionId(remaining[0]?.id || '');
      }
      return remaining;
    });
    setAttendanceRecords((prev) => prev.filter((r) => r.session_id !== sessionId));
  };

  // Handler: Update Attendance record
  const handleUpdateRecord = async (record: AttendanceRecord) => {
    await updateAttendanceRecord(record);
    setAttendanceRecords((prev) =>
      prev.map((r) => (r.id === record.id ? record : r))
    );
  };

  // Handler: Create Attendance record retroactively
  const handleCreateRecord = async (
    sessionId: string,
    studentId: string,
    status: AttendanceStatus,
    time?: string,
    notes?: string
  ) => {
    const newRecord = await recordAttendance({
      sessionId,
      studentId,
      status,
      markedVia: 'manual',
      checkInTime: time,
      notes
    });
    setAttendanceRecords((prev) => [newRecord, ...prev]);
  };

  // Handler: Delete Attendance record
  const handleDeleteRecord = async (recordId: string) => {
    await deleteAttendanceRecord(recordId);
    setAttendanceRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  const todayCount = attendanceRecords.filter(
    (r) => r.session_id === activeSessionId && (r.status === 'present' || r.status === 'late')
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0]">
      {/* Top Spiritual Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        sessions={sessions}
        activeSessionId={activeSessionId}
        setActiveSessionId={setActiveSessionId}
        isSupabaseConnected={isSupabaseConnected}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenAddCourse={() => setIsAddCourseModalOpen(true)}
        todayCount={todayCount}
      />

      {/* Main Content Body */}
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 rounded-full border-4 border-[#781A28] border-t-transparent animate-spin mx-auto mb-4" />
            <p className="text-sm font-bold text-gray-700">መረጃዎች በመጫን ላይ ናቸው...</p>
          </div>
        ) : (
          <>
            {currentTab === 'dashboard' && (
              <Dashboard
                activeSession={activeSession}
                students={students}
                attendanceRecords={attendanceRecords}
                onNavigate={setCurrentTab}
                onSaveSession={handleSaveSession}
                onOpenAddCourse={() => setIsAddCourseModalOpen(true)}
              />
            )}

            {currentTab === 'scanner' && (
              <Scanner
                activeSession={activeSession}
                students={students}
                attendanceRecords={attendanceRecords}
                onRecordAttendance={handleRecordAttendance}
                onDeleteRecord={handleDeleteRecord}
                onNavigateToManual={() => setCurrentTab('manual')}
                onSaveSession={handleSaveSession}
                onOpenAddCourse={() => setIsAddCourseModalOpen(true)}
              />
            )}

            {currentTab === 'manual' && (
              <ManualAttendance
                activeSession={activeSession}
                students={students}
                attendanceRecords={attendanceRecords}
                onRecordAttendance={handleRecordAttendance}
                onDeleteRecord={handleDeleteRecord}
                onSaveSession={handleSaveSession}
                onOpenAddCourse={() => setIsAddCourseModalOpen(true)}
              />
            )}

            {currentTab === 'register' && (
              <StudentRegistrationForm
                onRegisterStudent={handleSaveStudent}
                onBackToDashboard={() => setCurrentTab('dashboard')}
                existingCount={students.length}
              />
            )}

            {currentTab === 'students' && (
              <StudentsManager
                students={students}
                onSaveStudent={handleSaveStudent}
                onDeleteStudent={handleDeleteStudent}
              />
            )}

            {currentTab === 'editor' && (
              <AttendanceEditor
                sessions={sessions}
                students={students}
                attendanceRecords={attendanceRecords}
                onUpdateRecord={handleUpdateRecord}
                onCreateRecord={handleCreateRecord}
                onDeleteRecord={handleDeleteRecord}
                onOpenAddCourse={() => setIsAddCourseModalOpen(true)}
              />
            )}

            {currentTab === 'stats' && (
              <DescriptiveStats
                students={students}
                sessions={sessions}
                attendanceRecords={attendanceRecords}
              />
            )}

            {currentTab === 'sessions' && (
              <SessionsManager
                sessions={sessions}
                activeSessionId={activeSessionId}
                setActiveSessionId={setActiveSessionId}
                onSaveSession={handleSaveSession}
                onDeleteSession={handleDeleteSession}
              />
            )}
          </>
        )}
      </main>

      {/* Spiritual Footer */}
      <footer className="no-print bg-[#410C13] text-amber-200/80 py-6 px-4 text-center border-t-2 border-[#C59B27] mt-12">
        <div className="max-w-4xl mx-auto space-y-2 text-xs">
          <div className="flex items-center justify-center gap-2 text-white font-bold text-sm">
            <span>✝</span>
            <span>{SUNDAY_SCHOOL_FULL_NAME}</span>
            <span>✝</span>
          </div>
          <p className="text-amber-100/70">
            «ለእግዚአብሔር ምስጋና ይሁን፤ በክርስቶስ ሁልጊዜ ድል በመንሣቱ ለሚያዞረን በእኛም በየስፍራው ሁሉ የእውቀቱን ሽታ ለሚገልጥ።» (2ኛ ቆሮንቶስ 2:14)
          </p>
          <p className="text-[11px] text-white/50 pt-2 border-t border-white/10">
            የተማሪዎች አቴንዳንስ እና የ QR መታወቂያ መቆጣጠሪያ | የተሰራው ለሰንበት ት/ቤቱ መንፈሳዊ አገልግሎት ነው
          </p>
        </div>
      </footer>

      {/* Quick Add Course Modal */}
      <QuickAddCourseModal
        isOpen={isAddCourseModalOpen}
        onClose={() => setIsAddCourseModalOpen(false)}
        onSaveCourse={handleSaveSession}
      />

      {/* Supabase Setup Modal */}
      <SupabaseSetupModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigUpdated={() => {
          setIsSupabaseConnected(Boolean(getSupabaseClient()));
          loadAllData();
        }}
      />
    </div>
  );
}

export default App;

