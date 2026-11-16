import { Student, CourseSession, AttendanceRecord } from '../types';
import { getTodayDateString } from './ethiopianCalendar';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 's-1',
    student_id_code: 'SS-2024-001',
    full_name: 'ዮናታን ተክሌ',
    christian_name: 'ወልደ ማርያም',
    gender: 'M',
    phone: '0911223344',
    parent_phone: '0911001122',
    grade_group: 'ወጣቶች',
    avatar_color: '#781A28',
    is_active: true,
    registered_date: '2024-01-15'
  },
  {
    id: 's-2',
    student_id_code: 'SS-2024-002',
    full_name: 'ሰላማዊት አበበ',
    christian_name: 'ወለተ ዮሐንስ',
    gender: 'F',
    phone: '0922334455',
    parent_phone: '0922112233',
    grade_group: 'ወጣቶች',
    avatar_color: '#8D1E2D',
    is_active: true,
    registered_date: '2024-01-15'
  },
  {
    id: 's-3',
    student_id_code: 'SS-2024-003',
    full_name: 'በረከት አስፋው',
    christian_name: 'ገብረ መስቀል',
    gender: 'M',
    phone: '0933445566',
    parent_phone: '0933223344',
    grade_group: 'መካከለኛ',
    avatar_color: '#1E40AF',
    is_active: true,
    registered_date: '2024-02-01'
  },
  {
    id: 's-4',
    student_id_code: 'SS-2024-004',
    full_name: 'ማርታ ኃይሉ',
    christian_name: 'ወለተ ጊዮርጊስ',
    gender: 'F',
    phone: '0944556677',
    parent_phone: '0944334455',
    grade_group: 'መካከለኛ',
    avatar_color: '#065F46',
    is_active: true,
    registered_date: '2024-02-01'
  },
  {
    id: 's-5',
    student_id_code: 'SS-2024-005',
    full_name: 'ዳንኤል ከበደ',
    christian_name: 'ተክለ ሃይማኖት',
    gender: 'M',
    phone: '0955667788',
    parent_phone: '0955445566',
    grade_group: 'አዳጊዎች',
    avatar_color: '#92400E',
    is_active: true,
    registered_date: '2024-02-10'
  },
  {
    id: 's-6',
    student_id_code: 'SS-2024-006',
    full_name: 'ሩት ታደሰ',
    christian_name: 'ወለተ ኪዳን',
    gender: 'F',
    phone: '0966778899',
    parent_phone: '0966556677',
    grade_group: 'አዳጊዎች',
    avatar_color: '#7C2D12',
    is_active: true,
    registered_date: '2024-02-10'
  },
  {
    id: 's-7',
    student_id_code: 'SS-2024-007',
    full_name: 'ሳሙኤል በቀለ',
    christian_name: 'ኃይለ ሚካኤል',
    gender: 'M',
    phone: '0977889900',
    parent_phone: '0977667788',
    grade_group: 'ሕፃናት',
    avatar_color: '#312E81',
    is_active: true,
    registered_date: '2024-03-01'
  },
  {
    id: 's-8',
    student_id_code: 'SS-2024-008',
    full_name: 'ኤልሳቤጥ ግርማ',
    christian_name: 'አመተ ማርያም',
    gender: 'F',
    phone: '0988990011',
    parent_phone: '0988778899',
    grade_group: 'ሕፃናት',
    avatar_color: '#4C1D95',
    is_active: true,
    registered_date: '2024-03-01'
  },
  {
    id: 's-9',
    student_id_code: 'SS-2024-009',
    full_name: 'ናሆም ተስፋዬ',
    christian_name: 'ወልደ ገብርኤል',
    gender: 'M',
    phone: '0999001122',
    parent_phone: '0999887766',
    grade_group: 'ተተኪዎች',
    avatar_color: '#164E63',
    is_active: true,
    registered_date: '2024-03-15'
  },
  {
    id: 's-10',
    student_id_code: 'SS-2024-010',
    full_name: 'ጺዮን ጥላሁን',
    christian_name: 'ወለተ መድኅን',
    gender: 'F',
    phone: '0910112233',
    parent_phone: '0910001122',
    grade_group: 'ተተኪዎች',
    avatar_color: '#831843',
    is_active: true,
    registered_date: '2024-03-15'
  }
];

const today = getTodayDateString();

export const INITIAL_SESSIONS: CourseSession[] = [
  {
    id: 'sess-today',
    title: 'የነገረ መለኮት መግቢያ እና ክርስቲያናዊ ስነ-ምግባር',
    course_code: 'THEO-101',
    session_date: today,
    ethiopian_date: 'ኅዳር 08 ቀን 2017',
    start_time: '09:00',
    end_time: '11:30',
    instructor: 'ቀሲስ ዮሐንስ ወልደ ኪዳን',
    grade_group: 'ሁሉንም',
    status: 'active',
    notes: 'የዛሬው መደበኛ የሰንበት ት/ቤት ጉባኤ'
  },
  {
    id: 'sess-prev-1',
    title: 'የመጽሐፍ ቅዱስ ጥናት - ኦሪት ዘፍጥረት',
    course_code: 'BIB-201',
    session_date: '2026-11-09',
    ethiopian_date: 'ኅዳር 01 ቀን 2017',
    start_time: '09:00',
    end_time: '11:00',
    instructor: 'መምህር ዳዊት ሰለሞን',
    grade_group: 'ሁሉንም',
    status: 'completed',
    notes: 'የቀደመው ሳምንት ትምህርት'
  },
  {
    id: 'sess-prev-2',
    title: 'የዜማ እና የቅዳሴ መዋቅር ትምህርት',
    course_code: 'ZEM-102',
    session_date: '2026-11-02',
    ethiopian_date: 'ጥቅምት 24 ቀን 2017',
    start_time: '08:30',
    end_time: '11:00',
    instructor: 'ሊቀ መዘምራን ቴዎድሮስ',
    grade_group: 'ሁሉንም',
    status: 'completed',
    notes: 'የዜማ ልምምድ እና ጾመ ድጓ'
  },
  {
    id: 'sess-prev-3',
    title: 'የቤተክርስቲያን ታሪክ እና የቅዱሳን አበው ሕይወት',
    course_code: 'HIST-301',
    session_date: '2026-10-26',
    ethiopian_date: 'ጥቅምት 17 ቀን 2017',
    start_time: '09:00',
    end_time: '11:30',
    instructor: 'መምህር ተስፋዬ ብርሃኑ',
    grade_group: 'ሁሉንም',
    status: 'completed',
    notes: 'የሐዋርያት ጉባኤ'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  // Today's attendance
  {
    id: 'att-1',
    session_id: 'sess-today',
    student_id: 's-1',
    status: 'present',
    marked_via: 'qr_scan',
    check_in_time: '08:55:12',
    timestamp: new Date().toISOString(),
    marked_by: 'አስተዳዳሪ'
  },
  {
    id: 'att-2',
    session_id: 'sess-today',
    student_id: 's-2',
    status: 'present',
    marked_via: 'qr_scan',
    check_in_time: '09:04:45',
    timestamp: new Date().toISOString(),
    marked_by: 'አስተዳዳሪ'
  },
  {
    id: 'att-3',
    session_id: 'sess-today',
    student_id: 's-3',
    status: 'late',
    marked_via: 'manual',
    check_in_time: '09:42:10',
    timestamp: new Date().toISOString(),
    notes: 'ካርድ ረስቶ በእጅ ተመዝግቧል',
    marked_by: 'አስተዳዳሪ'
  },
  {
    id: 'att-4',
    session_id: 'sess-today',
    student_id: 's-4',
    status: 'permission',
    marked_via: 'manual',
    check_in_time: '09:10:00',
    timestamp: new Date().toISOString(),
    notes: 'የሕመም ፈቃድ በወላጅ ጥያቄ',
    marked_by: 'አስተዳዳሪ'
  },
  // Past session 1
  { id: 'att-p1-1', session_id: 'sess-prev-1', student_id: 's-1', status: 'present', marked_via: 'qr_scan', check_in_time: '08:52:00', timestamp: '2026-11-09T08:52:00Z' },
  { id: 'att-p1-2', session_id: 'sess-prev-1', student_id: 's-2', status: 'present', marked_via: 'qr_scan', check_in_time: '08:58:00', timestamp: '2026-11-09T08:58:00Z' },
  { id: 'att-p1-3', session_id: 'sess-prev-1', student_id: 's-3', status: 'present', marked_via: 'qr_scan', check_in_time: '09:01:00', timestamp: '2026-11-09T09:01:00Z' },
  { id: 'att-p1-4', session_id: 'sess-prev-1', student_id: 's-4', status: 'present', marked_via: 'qr_scan', check_in_time: '08:45:00', timestamp: '2026-11-09T08:45:00Z' },
  { id: 'att-p1-5', session_id: 'sess-prev-1', student_id: 's-5', status: 'absent', marked_via: 'manual', check_in_time: '-', timestamp: '2026-11-09T11:30:00Z' },
  { id: 'att-p1-6', session_id: 'sess-prev-1', student_id: 's-6', status: 'present', marked_via: 'qr_scan', check_in_time: '08:55:00', timestamp: '2026-11-09T08:55:00Z' },
  { id: 'att-p1-7', session_id: 'sess-prev-1', student_id: 's-7', status: 'present', marked_via: 'qr_scan', check_in_time: '09:12:00', timestamp: '2026-11-09T09:12:00Z' },
  { id: 'att-p1-8', session_id: 'sess-prev-1', student_id: 's-8', status: 'late', marked_via: 'manual', check_in_time: '09:35:00', timestamp: '2026-11-09T09:35:00Z' },
  { id: 'att-p1-9', session_id: 'sess-prev-1', student_id: 's-9', status: 'present', marked_via: 'qr_scan', check_in_time: '08:50:00', timestamp: '2026-11-09T08:50:00Z' },
  { id: 'att-p1-10', session_id: 'sess-prev-1', student_id: 's-10', status: 'present', marked_via: 'qr_scan', check_in_time: '08:59:00', timestamp: '2026-11-09T08:59:00Z' },

  // Past session 2
  { id: 'att-p2-1', session_id: 'sess-prev-2', student_id: 's-1', status: 'present', marked_via: 'qr_scan', check_in_time: '08:25:00', timestamp: '2026-11-02T08:25:00Z' },
  { id: 'att-p2-2', session_id: 'sess-prev-2', student_id: 's-2', status: 'present', marked_via: 'qr_scan', check_in_time: '08:29:00', timestamp: '2026-11-02T08:29:00Z' },
  { id: 'att-p2-3', session_id: 'sess-prev-2', student_id: 's-3', status: 'late', marked_via: 'manual', check_in_time: '09:05:00', timestamp: '2026-11-02T09:05:00Z' },
  { id: 'att-p2-4', session_id: 'sess-prev-2', student_id: 's-4', status: 'absent', marked_via: 'manual', check_in_time: '-', timestamp: '2026-11-02T11:00:00Z' },
  { id: 'att-p2-5', session_id: 'sess-prev-2', student_id: 's-5', status: 'present', marked_via: 'qr_scan', check_in_time: '08:20:00', timestamp: '2026-11-02T08:20:00Z' },
  { id: 'att-p2-6', session_id: 'sess-prev-2', student_id: 's-6', status: 'present', marked_via: 'qr_scan', check_in_time: '08:28:00', timestamp: '2026-11-02T08:28:00Z' },
  { id: 'att-p2-7', session_id: 'sess-prev-2', student_id: 's-7', status: 'present', marked_via: 'qr_scan', check_in_time: '08:22:00', timestamp: '2026-11-02T08:22:00Z' },
  { id: 'att-p2-8', session_id: 'sess-prev-2', student_id: 's-8', status: 'present', marked_via: 'qr_scan', check_in_time: '08:30:00', timestamp: '2026-11-02T08:30:00Z' },
  { id: 'att-p2-9', session_id: 'sess-prev-2', student_id: 's-9', status: 'permission', marked_via: 'manual', check_in_time: '-', timestamp: '2026-11-02T08:30:00Z' },
  { id: 'att-p2-10', session_id: 'sess-prev-2', student_id: 's-10', status: 'present', marked_via: 'qr_scan', check_in_time: '08:27:00', timestamp: '2026-11-02T08:27:00Z' },

  // Past session 3
  { id: 'att-p3-1', session_id: 'sess-prev-3', student_id: 's-1', status: 'present', marked_via: 'qr_scan', check_in_time: '08:50:00', timestamp: '2026-10-26T08:50:00Z' },
  { id: 'att-p3-2', session_id: 'sess-prev-3', student_id: 's-2', status: 'present', marked_via: 'qr_scan', check_in_time: '08:55:00', timestamp: '2026-10-26T08:55:00Z' },
  { id: 'att-p3-3', session_id: 'sess-prev-3', student_id: 's-3', status: 'present', marked_via: 'qr_scan', check_in_time: '08:58:00', timestamp: '2026-10-26T08:58:00Z' },
  { id: 'att-p3-4', session_id: 'sess-prev-3', student_id: 's-4', status: 'present', marked_via: 'qr_scan', check_in_time: '08:59:00', timestamp: '2026-10-26T08:59:00Z' },
  { id: 'att-p3-5', session_id: 'sess-prev-3', student_id: 's-5', status: 'present', marked_via: 'qr_scan', check_in_time: '09:02:00', timestamp: '2026-10-26T09:02:00Z' },
  { id: 'att-p3-6', session_id: 'sess-prev-3', student_id: 's-6', status: 'late', marked_via: 'manual', check_in_time: '09:40:00', timestamp: '2026-10-26T09:40:00Z' },
  { id: 'att-p3-7', session_id: 'sess-prev-3', student_id: 's-7', status: 'absent', marked_via: 'manual', check_in_time: '-', timestamp: '2026-10-26T11:30:00Z' },
  { id: 'att-p3-8', session_id: 'sess-prev-3', student_id: 's-8', status: 'present', marked_via: 'qr_scan', check_in_time: '08:45:00', timestamp: '2026-10-26T08:45:00Z' },
  { id: 'att-p3-9', session_id: 'sess-prev-3', student_id: 's-9', status: 'present', marked_via: 'qr_scan', check_in_time: '08:51:00', timestamp: '2026-10-26T08:51:00Z' },
  { id: 'att-p3-10', session_id: 'sess-prev-3', student_id: 's-10', status: 'present', marked_via: 'qr_scan', check_in_time: '08:54:00', timestamp: '2026-10-26T08:54:00Z' }
];

export const GRADE_GROUPS = [
  'ሁሉንም',
  'ሕፃናት (ከ 4 - 8 ዓመት)',
  'አዳጊዎች (ከ 9 - 13 ዓመት)',
  'መካከለኛ (ከ 14 - 18 ዓመት)',
  'ወጣቶች (ከ 19 ዓመት በላይ)',
  'ተተኪዎች (አዳዲስ ተማሪዎች)'
];

export const STATUS_TRANSLATIONS: Record<string, { label: string; color: string; bg: string; border: string }> = {
  present: {
    label: 'ተገኝቷል',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200'
  },
  late: {
    label: 'አርፍዷል',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200'
  },
  permission: {
    label: 'ፈቃድ',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200'
  },
  absent: {
    label: 'አልተገኘም (ቀርቷል)',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200'
  }
};

