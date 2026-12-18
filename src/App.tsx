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
import { AdminAuthScreen } from './components/AdminAuthScreen';
import { AdminManagement } from './components/AdminManagement';
import { SUNDAY_SCHOOL_FULL_NAME } from './lib/constants';
import { clearAdminSession, fetchAdmins, getSavedAdminId } from './lib/auth';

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
  seedAbsentRecordsForSession,
  initDefaultData 
} from './lib/storage';
import { getSupabaseClient } from './lib/supabase';
import { AdminUser, Student, CourseSession, AttendanceRecord, AttendanceStatus } from './types';

function readInviteTokenFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const token = params.get('invite');
  return token ? token.trim() : null;
}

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

  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [hasSuperAdmin, setHasSuperAdmin] = useState<boolean>(false);
  const [inviteToken, setInviteToken] = useState<string | null>(() => readInviteTokenFromUrl());

  // Initialize and load data
  const loadAllData = async () => {
    initDefaultData();
    const [fetchedStudents, fetchedSessions, fetchedAttendance, fetchedAdmins] = await Promise.all([
      fetchStudents(),
      fetchSessions(),
      fetchAttendance(),
      fetchAdmins()
    ]);

    setStudents(fetchedStudents);
    setSessions(fetchedSessions);
    setAttendanceRecords(fetchedAttendance);
    setHasSuperAdmin(fetchedAdmins.some((a) => a.role === 'super_admin'));

    const savedAdminId = getSavedAdminId();
    if (savedAdminId) {
      const matched = fetchedAdmins.find((a) => a.id === savedAdminId && a.is_active);
      if (matched) {
        setCurrentAdmin(matched);
      } else {
        clearAdminSession();
        setCurrentAdmin(null);
      }
    }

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
      notes,
      markedBy: currentAdmin?.full_name || 'አስተዳዳሪ'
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
    setAttendanceRecords((prev) => prev.filter((r) => r.student_id !== studentId));
  };

  // Handler: Save Course Session
  const handleSaveSession = async (sessionData: Partial<CourseSession>) => {
    const isNew = !sessionData.id;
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

    // Automatically mark all eligible students for a newly created course as absent until marked present/late/permission
    if (isNew) {
      const seeded = await seedAbsentRecordsForSession(
        saved,
        students,
        attendanceRecords,
        currentAdmin?.full_name || 'ሲስተም (በራስ-ሰር)'
      );
      if (seeded.length > 0) {
        setAttendanceRecords((prev) => [...seeded, ...prev]);
      }
    }
  };

  // Handler: Seed remaining unmarked eligible students as absent for a course
  const handleFinalizeAbsent = async (session: CourseSession) => {
    const seeded = await seedAbsentRecordsForSession(
      session,
      students,
      attendanceRecords,
      currentAdmin?.full_name || 'አስተዳዳሪ'
    );
    if (seeded.length > 0) {
      setAttendanceRecords((prev) => [...seeded, ...prev]);
    }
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
    const updated = { ...record, marked_by: currentAdmin?.full_name || record.marked_by || 'አስተዳዳሪ' };
    await updateAttendanceRecord(updated);
    setAttendanceRecords((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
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
      notes,
      markedBy: currentAdmin?.full_name || 'አስተዳዳሪ'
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

  const handleClearInviteToken = () => {
    setInviteToken(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('invite');
      window.history.replaceState({}, '', url.pathname + url.search);
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    setCurrentAdmin(null);
    setCurrentTab('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F6F0]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-[#781A28] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-sm font-bold text-gray-700">መረጃዎች በመጫን ላይ ናቸው...</p>
        </div>
      </div>
    );
  }

  if (inviteToken || !currentAdmin) {
    return (
      <>
        <AdminAuthScreen
          hasSuperAdmin={hasSuperAdmin}
          inviteToken={inviteToken}
          onClearInviteToken={handleClearInviteToken}
          onAuthenticated={(admin) => {
            setCurrentAdmin(admin);
            setHasSuperAdmin(true);
            setCurrentTab('dashboard');
          }}
          onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
          isSupabaseConnected={isSupabaseConnected}
          onPublicRegisterStudent={handleSaveStudent}
          studentsCount={students.length}
        />
        <SupabaseSetupModal
          isOpen={isSupabaseModalOpen}
          onClose={() => setIsSupabaseModalOpen(false)}
          onConfigUpdated={() => {
            setIsSupabaseConnected(Boolean(getSupabaseClient()));
            loadAllData();
          }}
        />
      </>
    );
  }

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
        currentAdmin={currentAdmin}
        onLogout={handleLogout}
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
                onRecordAttendance={handleRecordAttendance}
                onFinalizeAbsent={handleFinalizeAbsent}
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

            {currentTab === 'admins' && currentAdmin.role === 'super_admin' && (
              <AdminManagement currentAdmin={currentAdmin} />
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

