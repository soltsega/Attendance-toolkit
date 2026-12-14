import React from 'react';
import { 
  QrCode, 
  UserCheck, 
  Printer, 
  BarChart3, 
  CheckCircle2, 
  Clock, 
  Users, 
  Flame, 
  Sparkles, 
  ArrowRight, 
  BookOpen, 
  Church,
  UserPlus,
  Plus
} from 'lucide-react';
import { CourseSession, Student, AttendanceRecord } from '../types';
import { NavTab } from './Navbar';
import { formatAmharicDate } from '../lib/ethiopianCalendar';
import { SUNDAY_SCHOOL_FULL_NAME } from '../lib/constants';
import { CourseFormFields } from './CourseQuickAdd';

interface DashboardProps {
  activeSession: CourseSession | undefined;
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  onNavigate: (tab: NavTab) => void;
  onSaveSession: (session: Partial<CourseSession>) => Promise<void>;
  onOpenAddCourse: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  activeSession,
  students,
  attendanceRecords,
  onNavigate,
  onSaveSession,
  onOpenAddCourse
}) => {
  const sessionAttendance = attendanceRecords.filter(
    (r) => r.session_id === activeSession?.id
  );

  const presentCount = sessionAttendance.filter((r) => r.status === 'present').length;
  const lateCount = sessionAttendance.filter((r) => r.status === 'late').length;
  const permissionCount = sessionAttendance.filter((r) => r.status === 'permission').length;
  const totalAttended = presentCount + lateCount;
  const absentCount = Math.max(0, students.length - (totalAttended + permissionCount));

  const attendanceRate = students.length > 0
    ? Math.round(((totalAttended + permissionCount * 0.5) / students.length) * 100)
    : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Spiritual Hero Greeting */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#58111A] via-[#781A28] to-[#8D1E2D] text-white p-6 md:p-8 shadow-xl border-2 border-[#C59B27]/40">
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none select-none">
          <Church className="w-80 h-80 text-white" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/20 text-xs font-semibold text-[#E8C56A] mb-3">
            <span>✝ {SUNDAY_SCHOOL_FULL_NAME}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">{formatAmharicDate(new Date())}</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
            የተማሪዎች አቴንዳንስና ምዝገባ ማዕከል
          </h2>

          <p className="mt-2 text-sm md:text-base text-amber-100/90 leading-relaxed">
            በእያንዳንዱ ክፍለ-ጊዜ የሚሰጠውን ኮርስ በማስገባት የተማሪዎችን መታወቂያ በ QR ኮድ በመቃኘት ወይም መታወቂያ ለረሱት በእጅ በማጽደቅ አቴንዳንሳቸውን በፍጥነት ይመዝግቡ።
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('scanner')}
              className="px-5 py-3 bg-gradient-to-r from-[#C59B27] to-[#B48316] text-[#58111A] font-extrabold rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all text-xs md:text-sm flex items-center gap-2"
            >
              <QrCode className="w-5 h-5" />
              <span>የ QR ስካነር ጀምር (ቀጥታ)</span>
            </button>

            <button
              onClick={() => onNavigate('manual')}
              className="px-5 py-3 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold rounded-xl backdrop-blur transition-all text-xs md:text-sm flex items-center gap-2"
            >
              <UserCheck className="w-5 h-5 text-[#E8C56A]" />
              <span>መታወቂያ ለረሱ ተማሪዎች</span>
            </button>
          </div>
        </div>
      </div>

      {/* Today's Active Course / Add Course Prompt */}
      {activeSession ? (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-amber-50 text-[#781A28] rounded-2xl border border-amber-200 shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full uppercase">
                ለአቴንዳንስ የተመረጠ ኮርስ
              </span>
              <h3 className="text-lg font-bold text-gray-900 mt-1">
                {activeSession.title}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                መምህር: <span className="font-semibold text-gray-700">{activeSession.instructor}</span> | 
                ክፍል: <span className="font-semibold text-[#781A28]">{activeSession.grade_group}</span> | 
                ቀን: <span className="font-semibold text-gray-700">{activeSession.session_date}</span> | 
                ሰዓት: <span className="font-semibold text-gray-700">{activeSession.start_time} - {activeSession.end_time}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
            <button
              onClick={onOpenAddCourse}
              className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#781A28] rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>አዲስ ኮርስ ጨምር</span>
            </button>
            <button
              onClick={() => onNavigate('editor')}
              className="flex-1 md:flex-initial px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-xl text-xs font-semibold"
            >
              መዝገቡን አስተካክል
            </button>
            <button
              onClick={() => onNavigate('scanner')}
              className="flex-1 md:flex-initial px-4 py-2 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-xs font-bold shadow"
            >
              ስካን አድርግ
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border-2 border-[#C59B27]/40">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-gray-100">
            <div className="p-2.5 bg-[#58111A] text-[#E8C56A] rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900">
                አቴንዳንስ ለመውሰድ የሚሰጠውን ኮርስ (ትምህርት) ያስገቡ
              </h3>
              <p className="text-xs text-gray-500">
                አቴንዳንስ ከመጀመርዎ በፊት የሚሰጠውን የትምህርት ስም፣ መምህር እና ሰዓት እዚህ ይመዝግቡ
              </p>
            </div>
          </div>
          <CourseFormFields onSubmit={onSaveSession} compact />
        </div>
      )}

      {/* Live Metrics Grid for Today */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Attendance Rate */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <span className="text-xs font-bold text-gray-500">የዛሬው የአቴንዳንስ ምጣኔ</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-emerald-700">
              {attendanceRate}%
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-emerald-600 h-1.5 rounded-full"
              style={{ width: `${attendanceRate}%` }}
            />
          </div>
        </div>

        {/* Present On Time */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <span className="text-xs font-bold text-gray-500">በሰዓቱ የተገኙ</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-gray-900">
              {presentCount}
            </span>
            <span className="text-xs text-gray-400">ተማሪዎች</span>
          </div>
          <p className="text-[11px] text-emerald-700 mt-2 font-semibold">
            {students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0}% በሰዓቱ ደርሰዋል
          </p>
        </div>

        {/* Late */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <span className="text-xs font-bold text-gray-500">አርፍደው የገቡ</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-amber-600">
              {lateCount}
            </span>
            <span className="text-xs text-gray-400">ተማሪዎች</span>
          </div>
          <p className="text-[11px] text-amber-700 mt-2 font-semibold">
            ዘግይተው የተመዘገቡ
          </p>
        </div>

        {/* Unmarked / Absent */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <span className="text-xs font-bold text-gray-500">ያልተመዘገቡ / የቀሩ</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-rose-600">
              {absentCount}
            </span>
            <span className="text-xs text-gray-400">ተማሪዎች</span>
          </div>
          <p className="text-[11px] text-blue-600 mt-2 font-semibold">
            ፈቃድ: {permissionCount}
          </p>
        </div>
      </div>

      {/* Fast Action Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('scanner')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10 hover:border-[#781A28] cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <QrCode className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-base text-gray-900 group-hover:text-[#781A28] transition-colors">
            የ QR ኮድ ስካነር
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            የተማሪዎችን የታተመ የ QR መታወቂያ ካርድ በካሜራ ፊት በማሳየት በቀጥታ ይመዝግቡ።
          </p>
          <span className="mt-4 text-xs font-bold text-[#781A28] flex items-center gap-1">
            ስካነሩን ክፈት <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('manual')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10 hover:border-[#781A28] cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <UserCheck className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-base text-gray-900 group-hover:text-[#781A28] transition-colors">
            መታወቂያ ለረሱ
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            ካርዳቸውን ለረሱ ተማሪዎች በስም ወይም በስልክ ፈልገው በአንድ ጠቅታ ያጽድቁ።
          </p>
          <span className="mt-4 text-xs font-bold text-[#781A28] flex items-center gap-1">
            በእጅ መዝግብ <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('register')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10 hover:border-[#781A28] cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <UserPlus className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-base text-gray-900 group-hover:text-[#781A28] transition-colors">
            የአዲስ ተማሪ ምዝገባ
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            አዳዲስ ተማሪዎችን መዝግበው ወዲያውኑ የ QR መታወቂያ ካርድ ያውጡ።
          </p>
          <span className="mt-4 text-xs font-bold text-[#781A28] flex items-center gap-1">
            ተማሪ መዝግብ <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <div
          onClick={() => onNavigate('students')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10 hover:border-[#781A28] cursor-pointer transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Printer className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-base text-gray-900 group-hover:text-[#781A28] transition-colors">
            ካርድ & ባች ማተሚያ
          </h4>
          <p className="text-xs text-gray-500 mt-1">
            የእያንዳንዱን ተማሪ መታወቂያ በ QR ኮድ በወረቀት (A4) ላይ አትመው ያዘጋጁ።
          </p>
          <span className="mt-4 text-xs font-bold text-[#781A28] flex items-center gap-1">
            ካርዶችን አትም <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Recent Scans Activity List */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#781A28]" />
            <h3 className="font-bold text-gray-900 text-sm md:text-base">
              የቅርብ ጊዜ ምዝገባዎች (የዛሬው ክፍለ-ጊዜ)
            </h3>
          </div>
          <button
            onClick={() => onNavigate('editor')}
            className="text-xs font-bold text-[#781A28] hover:underline"
          >
            ሁሉንም ተመልከት
          </button>
        </div>

        {sessionAttendance.length === 0 ? (
          <div className="py-8 text-center text-gray-400">
            <Users className="w-8 h-8 mx-auto mb-1 opacity-50" />
            <p className="text-xs">ለዛሬው ክፍለ-ጊዜ እስካሁን የተመዘገበ ተማሪ የለም።</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sessionAttendance.slice(0, 5).map((rec) => {
              const student = students.find((s) => s.id === rec.student_id);
              if (!student) return null;
              return (
                <div key={rec.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ backgroundColor: student.avatar_color || '#781A28' }}
                    >
                      {student.full_name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs md:text-sm font-bold text-gray-900">
                        {student.full_name}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {student.grade_group} {student.christian_name ? `• ${student.christian_name}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        rec.status === 'present'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rec.status === 'late'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {rec.status === 'present' ? 'ተገኝቷል' : rec.status === 'late' ? 'አርፍዷል' : 'ፈቃድ'}
                    </span>
                    <span className="block text-[10px] text-gray-400 font-mono mt-0.5">
                      {rec.check_in_time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
