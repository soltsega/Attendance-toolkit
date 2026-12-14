export type AttendanceStatus = 'present' | 'absent' | 'late' | 'permission';

export type AdminRole = 'super_admin' | 'admin';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  full_name: string;
  christian_name?: string;
  phone?: string;
  assigned_grade: string;
  role: AdminRole;
  password_hash: string;
  is_active: boolean;
  created_at: string;
  last_login_at?: string;
}

export interface AdminInvite {
  id: string;
  token: string;
  invited_name?: string;
  invited_email?: string;
  assigned_grade: string;
  role: 'admin';
  created_by?: string;
  created_by_name?: string;
  is_used: boolean;
  used_at?: string;
  used_by_admin_id?: string;
  expires_at: string;
  created_at: string;
}

export interface Student {
  id: string;
  student_id_code: string; // Unique QR payload e.g. "SS-2024-001"
  full_name: string;
  christian_name?: string; // የክርስትና ስም
  gender: 'M' | 'F';
  phone?: string;
  parent_phone?: string;
  grade_group: string; // e.g. "ሕፃናት", "አዳጊዎች", "መካከለኛ", "ወጣቶች"
  photo_url?: string;
  avatar_color?: string;
  is_active: boolean;
  registered_date: string;
}

export interface CourseSession {
  id: string;
  title: string;
  course_code?: string;
  session_date: string; // YYYY-MM-DD
  ethiopian_date?: string; // e.g. "ህዳር 08 ቀን 2017"
  start_time: string; // e.g. "09:00"
  end_time: string;   // e.g. "11:30"
  instructor: string;
  grade_group: string; // target group or "ሁሉንም"
  status: 'active' | 'completed' | 'scheduled';
  notes?: string;
  created_at?: string;
}

export interface AttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  status: AttendanceStatus;
  marked_via: 'qr_scan' | 'manual';
  check_in_time: string; // Time string like "09:14:22"
  timestamp: string; // ISO
  notes?: string;
  updated_at?: string;
  marked_by?: string;
}

export interface StudentWithAttendance extends Student {
  attendance?: AttendanceRecord;
}

export interface StudentDescriptiveStats {
  student: Student;
  total_sessions: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  permission_count: number;
  attendance_rate: number; // 0 to 100 percentage
  streak: number; // Current continuous attendance streak
  reliability_score: number; // 0-100 score weighing on-time (1.0), late (0.75), permission (0.5), absent (0)
  performance_label: 'የላቀ' | 'በጣም ጥሩ' | 'መካከለኛ' | 'ትኩረት የሚሻ';
  recent_history: AttendanceStatus[];
}

export interface OverallDescriptiveStats {
  total_students: number;
  active_sessions_count: number;
  overall_attendance_rate: number;
  present_total: number;
  late_total: number;
  permission_total: number;
  absent_total: number;
  gender_distribution: {
    male_rate: number;
    female_rate: number;
  };
  grade_breakdown: {
    grade: string;
    rate: number;
    total: number;
  }[];
}

