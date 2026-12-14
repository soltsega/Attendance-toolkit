import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Award, 
  AlertCircle, 
  Search, 
  ChevronRight, 
  Calendar,
  CheckCircle,
  Clock,
  HelpCircle,
  XCircle,
  Download,
  Flame,
  ArrowUpDown
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Student, CourseSession, AttendanceRecord, StudentDescriptiveStats } from '../types';
import { calculateStudentStats, calculateOverallStats } from '../lib/storage';

interface DescriptiveStatsProps {
  students: Student[];
  sessions: CourseSession[];
  attendanceRecords: AttendanceRecord[];
}

export const DescriptiveStats: React.FC<DescriptiveStatsProps> = ({
  students,
  sessions,
  attendanceRecords
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rate' | 'streak' | 'name'>('rate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedStudentStats, setSelectedStudentStats] = useState<StudentDescriptiveStats | null>(null);

  // Compute overall stats
  const overall = calculateOverallStats(students, sessions, attendanceRecords);

  // Compute per-student stats
  const studentStatsList: StudentDescriptiveStats[] = students.map((student) =>
    calculateStudentStats(student, sessions, attendanceRecords)
  );

  // Filter & Sort
  const filteredStudentStats = studentStatsList.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.student.full_name.toLowerCase().includes(q) ||
      (item.student.christian_name || '').toLowerCase().includes(q) ||
      item.student.student_id_code.toLowerCase().includes(q) ||
      item.student.grade_group.toLowerCase().includes(q)
    );
  }).sort((a, b) => {
    let diff = 0;
    if (sortBy === 'rate') {
      diff = a.attendance_rate - b.attendance_rate;
    } else if (sortBy === 'streak') {
      diff = a.streak - b.streak;
    } else if (sortBy === 'name') {
      diff = a.student.full_name.localeCompare(b.student.full_name);
    }
    return sortOrder === 'desc' ? -diff : diff;
  });

  // Pie chart data
  const statusPieData = [
    { name: 'በሰዓቱ የተገኙ', value: overall.present_total, color: '#059669' },
    { name: 'ያረፈዱ', value: overall.late_total, color: '#D97706' },
    { name: 'ፈቃድ', value: overall.permission_total, color: '#2563EB' },
    { name: 'ያልተገኙ (ቀሪ)', value: overall.absent_total, color: '#E11D48' }
  ];

  // Grade chart data
  const gradeChartData = overall.grade_breakdown.map((g) => ({
    name: g.grade.split(' ')[0],
    rate: g.rate,
    total: g.total
  }));

  const handleExportCsv = () => {
    let csv = 'መታወቂያ,ሙሉ ስም,የክርስትና ስም,ክፍል,የአቴንዳንስ መቶኛ,ተከታታይ አቴንዳንስ (Streak),የተገኙ,ያረፈዱ,ፈቃድ,የቀሩ\n';
    studentStatsList.forEach((s) => {
      csv += `"${s.student.student_id_code}","${s.student.full_name}","${s.student.christian_name || ''}","${s.student.grade_group}",${s.attendance_rate}%,${s.streak},${s.present_count},${s.late_count},${s.permission_count},${s.absent_count}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `ዉሉደ_ያሬድ_አቴንዳንስ_ስታቲስቲክስ_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-[#58111A] text-[#E8C56A]">
              <BarChart3 className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              የቀጥታ ገላጭ ስታቲስቲክስ (Live Descriptive Analytics)
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            የእያንዳንዱ ተማሪ እና የአጠቃላይ አቴንዳንስ ስታቲስቲክስ
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            የተማሪዎችን የአቴንዳንስ ቋሚነት፣ ተከታታይ አቴንዳንስ (Streak) እና የክፍል አጠቃላይ ደረጃ በቀጥታ ይከታተሉ።
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2.5 bg-[#F8F4EB] text-[#781A28] border border-amber-900/20 hover:bg-[#781A28] hover:text-white rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <Download className="w-4 h-4" />
          <span>ስታቲስቲክሱን በ Excel/CSV አውርድ</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Overall Rate */}
        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">አጠቃላይ የአቴንዳንስ ምጣኔ</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-emerald-700">
              {overall.overall_attendance_rate}%
            </span>
            <span className="text-xs text-gray-400">ከ 100%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-emerald-600 h-1.5 rounded-full"
              style={{ width: `${overall.overall_attendance_rate}%` }}
            />
          </div>
        </div>

        {/* Total Students */}
        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">ጠቅላላ ተማሪዎች</span>
            <div className="w-8 h-8 rounded-xl bg-[#58111A]/10 text-[#58111A] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-gray-900">
              {overall.total_students}
            </span>
            <span className="text-xs text-gray-400">ተማሪዎች</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2">
            በ {overall.active_sessions_count} የትምህርት ክፍለ-ጊዜዎች
          </p>
        </div>

        {/* Present Count */}
        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">በሰዓቱ የተገኙ</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-gray-900">
              {overall.present_total}
            </span>
            <span className="text-xs text-emerald-700 font-bold">ጊዜያት</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2">
            ያረፈዱ: <strong className="text-amber-600">{overall.late_total}</strong>
          </p>
        </div>

        {/* Absentees / Permission */}
        <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500">የቀሩ እና ፈቃድ</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold text-rose-700">
              {overall.absent_total}
            </span>
            <span className="text-xs text-gray-400">ቀሪ</span>
          </div>
          <p className="text-[11px] text-blue-600 mt-2 font-medium">
            በፈቃድ: <strong>{overall.permission_total}</strong>
          </p>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Attendance by Grade Bar Chart */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#781A28]" />
              <h3 className="font-bold text-gray-900 text-sm">በክፍል ደረጃ የአቴንዳንስ ንጽጽር (%)</h3>
            </div>
            <span className="text-xs text-gray-400">የክፍሎች አማካይ</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: number) => [`${val}%`, 'የአቴንዳንስ ምጣኔ']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="rate" fill="#781A28" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-amber-900/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-gray-900 text-sm">የአቴንዳንስ ሁኔታ ስርጭት</h3>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number, name: string) => [`${val} ጊዜ`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100">
            {statusPieData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-gray-600 text-[11px] truncate">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Descriptive Statistics Table Per Person */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-900/10 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-[#FDFBF7]">
          <div>
            <h3 className="font-bold text-gray-900 text-sm md:text-base flex items-center gap-2">
              <span>የእያንዳንዱ ተማሪ ስታቲስቲክስ</span>
              <span className="text-xs bg-[#781A28] text-white px-2 py-0.5 rounded-full font-bold">
                {filteredStudentStats.length} ተማሪዎች
              </span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              የእያንዳንዱን ተማሪ ዝርዝር መረጃ፣ ተከታታይ አቴንዳንስ (Streak) እና የቀደሙ ክፍለ-ጊዜዎች ታሪክ ይመልከቱ።
            </p>
          </div>

          {/* Search and Sort */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-56">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ተማሪ ፈልግ..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
              />
            </div>

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl shrink-0">
              <button
                onClick={() => {
                  if (sortBy === 'rate') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  else { setSortBy('rate'); setSortOrder('desc'); }
                }}
                className={`px-2 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 ${
                  sortBy === 'rate' ? 'bg-white shadow text-[#781A28]' : 'text-gray-600'
                }`}
                title="በመቶኛ ደርድር"
              >
                <span>መቶኛ</span>
                <ArrowUpDown className="w-3 h-3" />
              </button>
              <button
                onClick={() => {
                  if (sortBy === 'streak') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  else { setSortBy('streak'); setSortOrder('desc'); }
                }}
                className={`px-2 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 ${
                  sortBy === 'streak' ? 'bg-white shadow text-[#781A28]' : 'text-gray-600'
                }`}
                title="በተከታታይ አቴንዳንስ ደርድር"
              >
                <span>Streak</span>
                <Flame className="w-3 h-3 text-amber-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-[#F8F4EB] text-gray-700 font-bold border-b">
              <tr>
                <th className="p-3">ተማሪ</th>
                <th className="p-3">ክፍል ደረጃ</th>
                <th className="p-3">የአቴንዳንስ ምጣኔ (%)</th>
                <th className="p-3">ተከታታይ (Streak)</th>
                <th className="p-3">ስርጭት (ተ/አ/ፈ/ቀ)</th>
                <th className="p-3">ደረጃ (ግምገማ)</th>
                <th className="p-3">የቅርብ ታሪክ</th>
                <th className="p-3 text-right">ዝርዝር</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudentStats.map((item) => {
                const s = item.student;
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedStudentStats(item)}
                    className="hover:bg-amber-50/30 transition-colors cursor-pointer"
                  >
                    {/* Student */}
                    <td className="p-3 font-semibold text-gray-900 flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: s.avatar_color || '#781A28' }}
                      >
                        {s.full_name.charAt(0)}
                      </div>
                      <div>
                        <span>{s.full_name}</span>
                        {s.christian_name && (
                          <span className="block text-[10px] text-[#781A28] font-normal">
                            {s.christian_name}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Grade */}
                    <td className="p-3 text-gray-600">{s.grade_group}</td>

                    {/* Percentage Progress Bar */}
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-gray-900 min-w-[36px]">
                          {item.attendance_rate}%
                        </span>
                        <div className="w-16 bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${
                              item.attendance_rate >= 80
                                ? 'bg-emerald-600'
                                : item.attendance_rate >= 60
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${item.attendance_rate}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Streak */}
                    <td className="p-3">
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200">
                        <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{item.streak} ሳምንት</span>
                      </div>
                    </td>

                    {/* Counts breakdown */}
                    <td className="p-3">
                      <div className="flex items-center gap-1 text-[11px] font-mono">
                        <span className="text-emerald-700 bg-emerald-50 px-1 rounded font-bold" title="የተገኙ">
                          {item.present_count}
                        </span>
                        <span>/</span>
                        <span className="text-amber-700 bg-amber-50 px-1 rounded font-bold" title="ያረፈዱ">
                          {item.late_count}
                        </span>
                        <span>/</span>
                        <span className="text-blue-700 bg-blue-50 px-1 rounded font-bold" title="ፈቃድ">
                          {item.permission_count}
                        </span>
                        <span>/</span>
                        <span className="text-rose-700 bg-rose-50 px-1 rounded font-bold" title="የቀሩ">
                          {item.absent_count}
                        </span>
                      </div>
                    </td>

                    {/* Evaluation Badge */}
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          item.performance_label === 'የላቀ'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.performance_label === 'በጣም ጥሩ'
                            ? 'bg-blue-100 text-blue-800'
                            : item.performance_label === 'መካከለኛ'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.performance_label}
                      </span>
                    </td>

                    {/* Recent 6 dots */}
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        {item.recent_history.map((st, i) => (
                          <span
                            key={i}
                            className={`w-2.5 h-2.5 rounded-full ${
                              st === 'present'
                                ? 'bg-emerald-500'
                                : st === 'late'
                                ? 'bg-amber-500'
                                : st === 'permission'
                                ? 'bg-blue-500'
                                : 'bg-rose-400'
                            }`}
                            title={st}
                          />
                        ))}
                      </div>
                    </td>

                    {/* View Details */}
                    <td className="p-3 text-right">
                      <button className="text-gray-400 hover:text-[#781A28] p-1">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Student Stats Inspection Modal */}
      {selectedStudentStats && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-amber-900/10">
            {/* Modal Header */}
            <div className="bg-[#58111A] text-white p-5 flex justify-between items-center border-b-4 border-[#C59B27]">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg border-2 border-white/20"
                  style={{ backgroundColor: selectedStudentStats.student.avatar_color || '#781A28' }}
                >
                  {selectedStudentStats.student.full_name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-base text-white">
                    {selectedStudentStats.student.full_name}
                  </h4>
                  {selectedStudentStats.student.christian_name && (
                    <p className="text-xs text-amber-200">
                      የክርስትና ስም: {selectedStudentStats.student.christian_name}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelectedStudentStats(null)}
                className="text-white/70 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-xs text-emerald-800 font-semibold block">የአቴንዳንስ መቶኛ</span>
                  <span className="text-2xl font-extrabold text-emerald-700">
                    {selectedStudentStats.attendance_rate}%
                  </span>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <span className="text-xs text-amber-800 font-semibold block">ተከታታይ አቴንዳንስ (Streak)</span>
                  <span className="text-2xl font-extrabold text-amber-700 flex items-center justify-center gap-1">
                    <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
                    {selectedStudentStats.streak}
                  </span>
                </div>
              </div>

              {/* Breakdown */}
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
                <h5 className="font-bold text-gray-700">የክፍለ-ጊዜዎች ዝርዝር ክፍፍል:</h5>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-emerald-700 font-semibold">በሰዓቱ የተገኙ (Present)</span>
                  <strong className="font-mono">{selectedStudentStats.present_count} ክፍለ-ጊዜ</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-amber-700 font-semibold">አርፍደው የገቡ (Late)</span>
                  <strong className="font-mono">{selectedStudentStats.late_count} ክፍለ-ጊዜ</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-blue-700 font-semibold">በፈቃድ የቀሩ (Excused)</span>
                  <strong className="font-mono">{selectedStudentStats.permission_count} ክፍለ-ጊዜ</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-rose-700 font-semibold">ያልተገኙ (Absent)</span>
                  <strong className="font-mono">{selectedStudentStats.absent_count} ክፍለ-ጊዜ</strong>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedStudentStats(null)}
                  className="px-5 py-2 bg-[#781A28] text-white rounded-xl text-xs font-bold"
                >
                  ተመለስ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

