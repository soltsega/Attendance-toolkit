import { Student, CourseSession, AttendanceRecord, StudentDescriptiveStats, OverallDescriptiveStats } from '../types';
import { INITIAL_STUDENTS, INITIAL_SESSIONS, INITIAL_ATTENDANCE } from './mockData';
import { getSupabaseClient } from './supabase';
import { getCurrentTimeString } from './ethiopianCalendar';

export function normalizeGradeGroup(grade?: string): string {
  if (!grade) return 'ሁሉንም';
  return grade.trim().replace(/\s+ክፍል$/, '');
}

export function isStudentEligibleForSession(student: Student, session?: CourseSession): boolean {
  if (!session || !session.grade_group || session.grade_group.trim() === 'ሁሉንም') {
    return true;
  }
  return normalizeGradeGroup(student.grade_group) === normalizeGradeGroup(session.grade_group);
}

export function getEligibleStudentsForSession(students: Student[], session?: CourseSession): Student[] {
  const activeStudents = students.filter((s) => s.is_active !== false);
  return activeStudents.filter((s) => isStudentEligibleForSession(s, session));
}

const STORAGE_KEYS = {
  STUDENTS: 'sunday_school_students',
  SESSIONS: 'sunday_school_sessions',
  ATTENDANCE: 'sunday_school_attendance',
  MIGRATED_COURSES: 'wulude_yared_courses_clean_v1'
};

const PLACEHOLDER_SESSION_IDS = new Set(['sess-today', 'sess-prev-1', 'sess-prev-2', 'sess-prev-3']);

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// -------------------------------------------------------------
// Local Storage Helpers
// -------------------------------------------------------------
function getLocal<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    console.error('Error reading from localStorage', e);
    return fallback;
  }
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error writing to localStorage', e);
  }
}

// Initialize default data if empty
export function initDefaultData() {
  if (!localStorage.getItem(STORAGE_KEYS.STUDENTS)) {
    setLocal(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SESSIONS)) {
    setLocal(STORAGE_KEYS.SESSIONS, INITIAL_SESSIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) {
    setLocal(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
  }

  // One-time cleanup of old hardcoded placeholder sessions/attendance
  if (!localStorage.getItem(STORAGE_KEYS.MIGRATED_COURSES)) {
    const existingSessions = getLocal<CourseSession[]>(STORAGE_KEYS.SESSIONS, []);
    const cleanedSessions = existingSessions.filter((s) => !PLACEHOLDER_SESSION_IDS.has(s.id));
    setLocal(STORAGE_KEYS.SESSIONS, cleanedSessions);

    const existingAttendance = getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, []);
    const cleanedAttendance = existingAttendance.filter((r) => !PLACEHOLDER_SESSION_IDS.has(r.session_id));
    setLocal(STORAGE_KEYS.ATTENDANCE, cleanedAttendance);

    localStorage.setItem(STORAGE_KEYS.MIGRATED_COURSES, 'true');
  }
}

// -------------------------------------------------------------
// Students API
// -------------------------------------------------------------
export async function fetchStudents(): Promise<Student[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        return data as Student[];
      }
    } catch (e) {
      console.warn('Falling back to local storage for students:', e);
    }
  }
  return getLocal<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
}

export async function saveStudent(student: Partial<Student>): Promise<Student> {
  const supabase = getSupabaseClient();
  const students = getLocal<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);

  const newStudent: Student = {
    id: student.id || generateUUID(),
    student_id_code: student.student_id_code || `SS-${Date.now().toString().slice(-4)}`,
    full_name: student.full_name || '',
    christian_name: student.christian_name || '',
    gender: student.gender || 'M',
    phone: student.phone || '',
    parent_phone: student.parent_phone || '',
    grade_group: student.grade_group || '፩ኛ ክፍል',
    avatar_color: student.avatar_color || '#781A28',
    is_active: student.is_active ?? true,
    registered_date: student.registered_date || new Date().toISOString().split('T')[0]
  };

  // Try Supabase first if available
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('students')
        .upsert([newStudent], { onConflict: 'student_id_code' })
        .select()
        .single();
      if (error) {
        console.warn('Supabase student upsert error:', error.message);
      } else if (data) {
        Object.assign(newStudent, data);
      }
    } catch (e) {
      console.warn('Supabase upsert failed, saved locally:', e);
    }
  }

  // Always update local cache
  const idx = students.findIndex(s => s.id === newStudent.id || s.student_id_code === newStudent.student_id_code);
  if (idx >= 0) {
    students[idx] = newStudent;
  } else {
    students.unshift(newStudent);
  }
  setLocal(STORAGE_KEYS.STUDENTS, students);

  return newStudent;
}

export async function deleteStudent(studentId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from('students').delete().eq('id', studentId);
      if (error) {
        console.warn('Supabase delete student error:', error.message);
      }
    } catch (e) {
      console.error(e);
    }
  }
  const students = getLocal<Student[]>(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
  setLocal(STORAGE_KEYS.STUDENTS, students.filter(s => s.id !== studentId));

  const records = getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
  setLocal(STORAGE_KEYS.ATTENDANCE, records.filter(r => r.student_id !== studentId));
}

// -------------------------------------------------------------
// Sessions API
// -------------------------------------------------------------
export async function fetchSessions(): Promise<CourseSession[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('course_sessions')
        .select('*')
        .order('session_date', { ascending: false });
      
      if (!error && data) {
        return data as CourseSession[];
      }
    } catch (e) {
      console.warn('Falling back to local storage for sessions:', e);
    }
  }
  return getLocal<CourseSession[]>(STORAGE_KEYS.SESSIONS, INITIAL_SESSIONS);
}

export async function saveSession(session: Partial<CourseSession>): Promise<CourseSession> {
  const supabase = getSupabaseClient();
  const sessions = getLocal<CourseSession[]>(STORAGE_KEYS.SESSIONS, INITIAL_SESSIONS);

  const newSession: CourseSession = {
    id: session.id || generateUUID(),
    title: session.title || 'ያልተገለጸ ኮርስ',
    course_code: session.course_code || '',
    session_date: session.session_date || new Date().toISOString().split('T')[0],
    ethiopian_date: session.ethiopian_date || '',
    start_time: session.start_time || '09:00',
    end_time: session.end_time || '11:30',
    instructor: session.instructor || 'መምህር',
    grade_group: session.grade_group || 'ሁሉንም',
    status: session.status || 'active',
    notes: session.notes || ''
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('course_sessions')
        .upsert([newSession])
        .select()
        .single();
      if (error) {
        console.warn('Supabase session upsert error:', error.message);
      } else if (data) {
        Object.assign(newSession, data);
      }
    } catch (e) {
      console.warn('Supabase upsert failed for session:', e);
    }
  }

  const idx = sessions.findIndex(s => s.id === newSession.id);
  if (idx >= 0) {
    sessions[idx] = newSession;
  } else {
    sessions.unshift(newSession);
  }
  setLocal(STORAGE_KEYS.SESSIONS, sessions);

  return newSession;
}

export async function deleteSession(sessionId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('course_sessions').delete().eq('id', sessionId);
    } catch (e) {
      console.error(e);
    }
  }
  const sessions = getLocal<CourseSession[]>(STORAGE_KEYS.SESSIONS, INITIAL_SESSIONS);
  setLocal(STORAGE_KEYS.SESSIONS, sessions.filter(s => s.id !== sessionId));

  const records = getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
  setLocal(STORAGE_KEYS.ATTENDANCE, records.filter(r => r.session_id !== sessionId));
}

// -------------------------------------------------------------
// Attendance API
// -------------------------------------------------------------
export async function fetchAttendance(): Promise<AttendanceRecord[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('attendance_records')
        .select('*')
        .order('timestamp', { ascending: false });
      
      if (!error && data) {
        return data as AttendanceRecord[];
      }
    } catch (e) {
      console.warn('Falling back to local storage for attendance:', e);
    }
  }
  return getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
}

export async function recordAttendance(record: {
  sessionId: string;
  studentId: string;
  status: 'present' | 'absent' | 'late' | 'permission';
  markedVia: 'qr_scan' | 'manual';
  notes?: string;
  checkInTime?: string;
  markedBy?: string;
}): Promise<AttendanceRecord> {
  const supabase = getSupabaseClient();
  const records = getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);

  const existingIdx = records.findIndex(
    r => r.session_id === record.sessionId && r.student_id === record.studentId
  );

  const now = new Date().toISOString();
  const time = record.checkInTime || getCurrentTimeString();

  const attendanceItem: AttendanceRecord = {
    id: existingIdx >= 0 ? records[existingIdx].id : generateUUID(),
    session_id: record.sessionId,
    student_id: record.studentId,
    status: record.status,
    marked_via: record.markedVia,
    check_in_time: time,
    timestamp: now,
    notes: record.notes ?? (existingIdx >= 0 ? records[existingIdx].notes : ''),
    updated_at: now,
    marked_by: record.markedBy || 'አስተዳዳሪ'
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('attendance_records')
        .upsert([attendanceItem], { onConflict: 'session_id,student_id' })
        .select()
        .single();
      if (error) {
        console.warn('Supabase attendance upsert error:', error.message);
      } else if (data) {
        Object.assign(attendanceItem, data);
      }
    } catch (e) {
      console.warn('Supabase upsert failed for attendance:', e);
    }
  }

  if (existingIdx >= 0) {
    records[existingIdx] = attendanceItem;
  } else {
    records.unshift(attendanceItem);
  }
  setLocal(STORAGE_KEYS.ATTENDANCE, records);

  return attendanceItem;
}

export async function updateAttendanceRecord(record: AttendanceRecord): Promise<void> {
  const supabase = getSupabaseClient();
  const records = getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);

  const idx = records.findIndex(r => r.id === record.id);
  const updated = {
    ...record,
    updated_at: new Date().toISOString()
  };

  if (supabase) {
    try {
      await supabase.from('attendance_records').upsert([updated]);
    } catch (e) {
      console.warn('Supabase update failed:', e);
    }
  }

  if (idx >= 0) {
    records[idx] = updated;
    setLocal(STORAGE_KEYS.ATTENDANCE, records);
  }
}

export async function deleteAttendanceRecord(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from('attendance_records').delete().eq('id', id);
      if (error) {
        console.warn('Supabase delete attendance error:', error.message);
      }
    } catch (e) {
      console.error(e);
    }
  }
  const records = getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
  setLocal(STORAGE_KEYS.ATTENDANCE, records.filter(r => r.id !== id));
}

export async function seedAbsentRecordsForSession(
  session: CourseSession,
  students: Student[],
  existingRecords: AttendanceRecord[],
  markedBy: string = 'ሲስተም (በራስ-ሰር)'
): Promise<AttendanceRecord[]> {
  if (session.status === 'scheduled') return [];

  const eligible = getEligibleStudentsForSession(students, session);
  const existingStudentIds = new Set(
    existingRecords.filter((r) => r.session_id === session.id).map((r) => r.student_id)
  );

  const now = new Date().toISOString();
  const toInsert: AttendanceRecord[] = eligible
    .filter((s) => !existingStudentIds.has(s.id))
    .map((s) => ({
      id: generateUUID(),
      session_id: session.id,
      student_id: s.id,
      status: 'absent',
      marked_via: 'manual',
      check_in_time: '-',
      timestamp: now,
      notes: 'በራስ-ሰር ቀርቷል ተብሎ የተመዘገበ',
      updated_at: now,
      marked_by: markedBy
    }));

  if (toInsert.length === 0) return [];

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase
        .from('attendance_records')
        .upsert(toInsert, { onConflict: 'session_id,student_id', ignoreDuplicates: true });
      if (error) {
        console.warn('Supabase seed absent records error:', error.message);
      }
    } catch (e) {
      console.warn('Supabase seed absent records failed:', e);
    }
  }

  const localRecords = getLocal<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
  const localExistingIds = new Set(
    localRecords.filter((r) => r.session_id === session.id).map((r) => r.student_id)
  );
  const merged = [...toInsert.filter((r) => !localExistingIds.has(r.student_id)), ...localRecords];
  setLocal(STORAGE_KEYS.ATTENDANCE, merged);

  return toInsert;
}

// -------------------------------------------------------------
// Live Descriptive Statistics Calculator
// -------------------------------------------------------------
export function calculateStudentStats(
  student: Student,
  allSessions: CourseSession[],
  allAttendance: AttendanceRecord[]
): StudentDescriptiveStats {
  const studentRecords = allAttendance.filter(r => r.student_id === student.id);
  
  // Sort sessions chronologically and only include sessions relevant to this student's grade (or where they have a record)
  const sortedSessions = [...allSessions]
    .filter((session) => {
      if (session.status === 'scheduled') {
        return studentRecords.some((r) => r.session_id === session.id);
      }
      return isStudentEligibleForSession(student, session) || studentRecords.some((r) => r.session_id === session.id);
    })
    .sort((a, b) => new Date(a.session_date).getTime() - new Date(b.session_date).getTime());

  let present = 0;
  let late = 0;
  let permission = 0;
  let absent = 0;

  const history: ('present' | 'absent' | 'late' | 'permission')[] = [];

  for (const session of sortedSessions) {
    const rec = studentRecords.find(r => r.session_id === session.id);
    if (rec) {
      if (rec.status === 'present') present++;
      else if (rec.status === 'late') late++;
      else if (rec.status === 'permission') permission++;
      else if (rec.status === 'absent') absent++;
      history.push(rec.status);
    } else if (session.status === 'active' || session.status === 'completed') {
      // Eligible students not marked present/late/permission are automatically absent
      absent++;
      history.push('absent');
    }
  }

  const effectiveTotal = present + late + permission + absent;
  const attendanceRate = effectiveTotal > 0 
    ? Math.round(((present + late * 0.8 + permission * 0.5) / effectiveTotal) * 100) 
    : 100;

  // Streak: count backwards from latest
  let streak = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i] === 'present' || history[i] === 'late') {
      streak++;
    } else {
      break;
    }
  }

  // Reliability score
  const reliabilityScore = effectiveTotal > 0
    ? Math.min(100, Math.round(((present * 1.0 + late * 0.75 + permission * 0.6) / effectiveTotal) * 100))
    : 100;

  let performance_label: 'የላቀ' | 'በጣም ጥሩ' | 'መካከለኛ' | 'ትኩረት የሚሻ' = 'የላቀ';
  if (attendanceRate >= 90) performance_label = 'የላቀ';
  else if (attendanceRate >= 75) performance_label = 'በጣም ጥሩ';
  else if (attendanceRate >= 50) performance_label = 'መካከለኛ';
  else performance_label = 'ትኩረት የሚሻ';

  return {
    student,
    total_sessions: effectiveTotal,
    present_count: present,
    absent_count: absent,
    late_count: late,
    permission_count: permission,
    attendance_rate: attendanceRate,
    streak,
    reliability_score: reliabilityScore,
    performance_label,
    recent_history: history.slice(-6)
  };
}

export function calculateOverallStats(
  students: Student[],
  sessions: CourseSession[],
  attendance: AttendanceRecord[]
): OverallDescriptiveStats {
  const activeStudents = students.filter(s => s.is_active !== false);
  const evaluableSessions = sessions.filter(s => s.status !== 'scheduled');

  let presentTotal = 0;
  let lateTotal = 0;
  let permissionTotal = 0;
  let absentTotal = 0;

  // Map records by `${session_id}::${student_id}`
  const recordMap = new Map<string, AttendanceRecord>();
  attendance.forEach(r => recordMap.set(`${r.session_id}::${r.student_id}`, r));

  let maleEligible = 0;
  let maleAttended = 0;
  let femaleEligible = 0;
  let femaleAttended = 0;

  const gradeTotals = new Map<string, { totalStudents: number; eligibleSlots: number; attendedSlots: number }>();
  activeStudents.forEach(s => {
    const existing = gradeTotals.get(s.grade_group) || { totalStudents: 0, eligibleSlots: 0, attendedSlots: 0 };
    existing.totalStudents += 1;
    gradeTotals.set(s.grade_group, existing);
  });

  for (const session of evaluableSessions) {
    for (const student of activeStudents) {
      const rec = recordMap.get(`${session.id}::${student.id}`);
      const eligible = isStudentEligibleForSession(student, session);

      if (!eligible && !rec) continue;

      const status = rec ? rec.status : 'absent';
      if (status === 'present') presentTotal++;
      else if (status === 'late') lateTotal++;
      else if (status === 'permission') permissionTotal++;
      else absentTotal++;

      const attended = status === 'present' || status === 'late';
      if (student.gender === 'M') {
        maleEligible++;
        if (attended) maleAttended++;
      } else {
        femaleEligible++;
        if (attended) femaleAttended++;
      }

      const gStat = gradeTotals.get(student.grade_group);
      if (gStat) {
        gStat.eligibleSlots++;
        if (attended) gStat.attendedSlots++;
      }
    }
  }

  const totalActions = presentTotal + lateTotal + permissionTotal + absentTotal;
  const overallRate = totalActions > 0 
    ? Math.round(((presentTotal + lateTotal * 0.8 + permissionTotal * 0.5) / totalActions) * 100) 
    : 0;

  const maleRate = maleEligible > 0 ? Math.round((maleAttended / maleEligible) * 100) : 0;
  const femaleRate = femaleEligible > 0 ? Math.round((femaleAttended / femaleEligible) * 100) : 0;

  const gradeBreakdown = Array.from(gradeTotals.entries()).map(([grade, stats]) => ({
    grade,
    total: stats.totalStudents,
    rate: stats.eligibleSlots > 0 ? Math.min(100, Math.round((stats.attendedSlots / stats.eligibleSlots) * 100)) : 0
  }));

  return {
    total_students: activeStudents.length,
    active_sessions_count: sessions.length,
    overall_attendance_rate: overallRate,
    present_total: presentTotal,
    late_total: lateTotal,
    permission_total: permissionTotal,
    absent_total: absentTotal,
    gender_distribution: {
      male_rate: Math.min(100, maleRate),
      female_rate: Math.min(100, femaleRate)
    },
    grade_breakdown: gradeBreakdown
  };
}

