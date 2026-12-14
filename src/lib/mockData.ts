import { Student, CourseSession, AttendanceRecord } from '../types';

export const GRADE_GROUPS = [
  'ሁሉንም',
  '፩ኛ ክፍል',
  '፪ኛ ክፍል',
  '፫ኛ ክፍል',
  '፬ኛ ክፍል',
  '፭ኛ ክፍል',
  '፮ኛ ክፍል',
  '፯ኛ ክፍል',
  '፰ኛ ክፍል',
  '፱ኛ ክፍል',
  '፲ኛ ክፍል',
  '፲፩ኛ ክፍል',
  '፲፪ኛ ክፍል'
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 's-1',
    student_id_code: 'SS-2024-001',
    full_name: 'ዮናታን ተክሌ',
    christian_name: 'ወልደ ማርያም',
    gender: 'M',
    phone: '0911223344',
    parent_phone: '0911001122',
    grade_group: '፲፪ኛ ክፍል',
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
    grade_group: '፲፩ኛ ክፍል',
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
    grade_group: '፲ኛ ክፍል',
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
    grade_group: '፱ኛ ክፍል',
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
    grade_group: '፰ኛ ክፍል',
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
    grade_group: '፯ኛ ክፍል',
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
    grade_group: '፬ኛ ክፍል',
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
    grade_group: '፫ኛ ክፍል',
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
    grade_group: '፪ኛ ክፍል',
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
    grade_group: '፩ኛ ክፍል',
    avatar_color: '#831843',
    is_active: true,
    registered_date: '2024-03-15'
  }
];

// Courses / sessions start empty so the admin adds the actual courses given for attendance
export const INITIAL_SESSIONS: CourseSession[] = [];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [];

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
