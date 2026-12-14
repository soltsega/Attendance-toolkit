import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  QrCode, 
  Printer, 
  Edit3, 
  Trash2, 
  Phone, 
  Plus, 
  X,
  Sparkles,
  Download,
  AlertTriangle
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Student } from '../types';
import { GRADE_GROUPS } from '../lib/mockData';
import { IdCardPrinter } from './IdCardPrinter';

interface StudentsManagerProps {
  students: Student[];
  onSaveStudent: (student: Partial<Student>) => Promise<any>;
  onDeleteStudent: (id: string) => Promise<void>;
}

export const StudentsManager: React.FC<StudentsManagerProps> = ({
  students,
  onSaveStudent,
  onDeleteStudent
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('ሁሉንም');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [activeQrStudent, setActiveQrStudent] = useState<Student | null>(null);
  const [printerModalStudent, setPrinterModalStudent] = useState<Student | null | 'all'>(null);
  const [pendingDeleteStudent, setPendingDeleteStudent] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Student>>({
    full_name: '',
    christian_name: '',
    gender: 'M',
    phone: '',
    parent_phone: '',
    grade_group: '፩ኛ ክፍል',
    avatar_color: '#781A28'
  });

  const AVATAR_COLORS = [
    '#781A28', '#8D1E2D', '#B45309', '#15803D', 
    '#1D4ED8', '#6D28D9', '#0E7490', '#374151'
  ];

  const filteredStudents = students.filter((student) => {
    if (selectedGrade !== 'ሁሉንም') {
      if (student.grade_group !== selectedGrade) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = student.full_name.toLowerCase().includes(q);
      const matchChristian = (student.christian_name || '').toLowerCase().includes(q);
      const matchCode = student.student_id_code.toLowerCase().includes(q);
      const matchPhone = (student.phone || '').includes(q) || (student.parent_phone || '').includes(q);
      if (!matchName && !matchChristian && !matchCode && !matchPhone) return false;
    }
    return true;
  });

  const handleOpenAdd = () => {
    // Generate unique code like SS-2024-XXX avoiding collisions after deletions
    const maxNum = students.reduce((max, s) => {
      const match = s.student_id_code.match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return num > max ? num : max;
    }, 0);
    const padded = (maxNum + 1).toString().padStart(3, '0');
    setFormData({
      student_id_code: `SS-2024-${padded}`,
      full_name: '',
      christian_name: '',
      gender: 'M',
      phone: '',
      parent_phone: '',
      grade_group: '፩ኛ ክፍል',
      avatar_color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      is_active: true
    });
    setEditingStudent(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setFormData(student);
    setEditingStudent(student);
    setIsAddModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name?.trim()) {
      alert('እባክዎ የተማሪውን ሙሉ ስም ያስገቡ!');
      return;
    }
    await onSaveStudent(formData);
    setIsAddModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteStudent) return;
    setIsDeleting(true);
    try {
      await onDeleteStudent(pendingDeleteStudent.id);
      setPendingDeleteStudent(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-[#58111A] text-[#E8C56A]">
              <Users className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              የተማሪዎች መዝገብ እና የ QR መታወቂያ ካርዶች
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            ተማሪዎችን ይመዝግቡ እና ካርዶችን ያትሙ
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            እያንዳንዱ ተማሪ ልዩ የሆነ የ QR ኮድ ይሰጠዋል፤ ካርዱን በማተም ለተማሪው መስጠት ይችላሉ።
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Print All Cards Button */}
          <button
            onClick={() => setPrinterModalStudent('all')}
            className="px-4 py-2.5 bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition-all shadow-sm"
          >
            <Printer className="w-4 h-4 text-[#781A28]" />
            <span>ሁሉንም ካርዶች አትም (Batch Print)</span>
          </button>

          {/* Add Student Button */}
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-[#781A28] text-white hover:bg-[#58111A] rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition-all shadow-md active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>አዲስ ተማሪ መዝግብ</span>
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-900/10 space-y-3">
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ተማሪዎችን በሙሉ ስም፣ ክርስትና ስም ወይም መታወቂያ ይፈልጉ..."
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:border-[#781A28] focus:ring-1 focus:ring-[#781A28] outline-none"
          />
        </div>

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
      </div>

      {/* Students List (Mobile Cards + Desktop Table) */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-900/10 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-[#FDFBF7]">
          <h3 className="font-bold text-gray-900 text-sm">
            የተማሪዎች ዝርዝር ({filteredStudents.length} ተማሪዎች)
          </h3>
          <span className="text-xs text-gray-500 hidden sm:inline">ለማተም የካርድ ምልክቱን ይጫኑ</span>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center text-gray-400 text-xs">
            ምንም ተማሪ አልተገኘም።
          </div>
        ) : (
          <>
            {/* Mobile Card View (All actions including Delete clearly visible without horizontal scroll) */}
            <div className="md:hidden divide-y divide-gray-100">
              {filteredStudents.map((student) => (
                <div key={student.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
                        style={{ backgroundColor: student.avatar_color || '#781A28' }}
                      >
                        {student.full_name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-gray-900 text-sm truncate">
                          {student.full_name}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-gray-500 flex-wrap">
                          <span className="font-mono font-bold text-[#781A28]">
                            {student.student_id_code}
                          </span>
                          <span>•</span>
                          <span>{student.grade_group}</span>
                          <span>•</span>
                          <span>{student.gender === 'M' ? 'ወንድ' : 'ሴት'}</span>
                        </div>
                        {student.christian_name && (
                          <p className="text-[11px] text-[#781A28] font-medium">
                            ክርስትና: {student.christian_name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {(student.phone || student.parent_phone) && (
                    <div className="text-[11px] text-gray-500 font-mono flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{student.phone || student.parent_phone}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    <button
                      onClick={() => setActiveQrStudent(student)}
                      className="py-1.5 px-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QR</span>
                    </button>
                    <button
                      onClick={() => setPrinterModalStudent(student)}
                      className="py-1.5 px-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[#781A28] rounded-xl text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>ካርድ</span>
                    </button>
                    <button
                      onClick={() => handleOpenEdit(student)}
                      className="py-1.5 px-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>አስተካክል</span>
                    </button>
                    <button
                      onClick={() => setPendingDeleteStudent(student)}
                      className="py-1.5 px-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ሰርዝ</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs md:text-sm">
                <thead className="bg-[#F8F4EB] text-gray-700 font-bold border-b">
                  <tr>
                    <th className="p-3">ተማሪ</th>
                    <th className="p-3">መታወቂያ ቁጥር</th>
                    <th className="p-3">የክርስትና ስም</th>
                    <th className="p-3">ክፍል ደረጃ</th>
                    <th className="p-3">ስልክ ቁጥር</th>
                    <th className="p-3">QR ኮድ</th>
                    <th className="p-3 text-right">እርምጃዎች</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="p-3 font-semibold text-gray-900 flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                          style={{ backgroundColor: student.avatar_color || '#781A28' }}
                        >
                          {student.full_name.charAt(0)}
                        </div>
                        <div>
                          <span>{student.full_name}</span>
                          <span className="text-[10px] text-gray-400 block font-normal">
                            {student.gender === 'M' ? 'ወንድ' : 'ሴት'}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 font-mono font-bold text-[#781A28]">{student.student_id_code}</td>
                      <td className="p-3 text-[#781A28] font-medium">{student.christian_name || '-'}</td>
                      <td className="p-3">
                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">
                          {student.grade_group}
                        </span>
                      </td>
                      <td className="p-3 text-gray-600 font-mono">
                        {student.phone || student.parent_phone || '-'}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => setActiveQrStudent(student)}
                          className="p-1.5 hover:bg-amber-100 rounded-lg text-gray-700 hover:text-[#781A28] transition-colors"
                          title="QR ኮድ አሳይ"
                        >
                          <QrCode className="w-5 h-5" />
                        </button>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Print Card Button */}
                          <button
                            onClick={() => setPrinterModalStudent(student)}
                            className="px-2.5 py-1 bg-amber-50 text-[#781A28] hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                            title="መታወቂያ ካርድ አትም"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>ካርድ</span>
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEdit(student)}
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="አስተካክል"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setPendingDeleteStudent(student)}
                            className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                            title="ተማሪውን ከዝርዝር ሰርዝ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>ሰርዝ</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-amber-900/10">
            <div className="bg-[#58111A] text-white p-5 flex justify-between items-center border-b-4 border-[#C59B27]">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#E8C56A]" />
                <h3 className="font-bold text-base md:text-lg">
                  {editingStudent ? 'የተማሪውን መረጃ ማስተካከያ' : 'አዲስ ተማሪ መመዝገቢያ'}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  የተማሪው ሙሉ ስም (Amharic Name) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ምሳሌ፡ ዮናታን ተክሌ"
                  value={formData.full_name || ''}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-[#781A28] focus:ring-1 focus:ring-[#781A28] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    የክርስትና ስም (Christian Name)
                  </label>
                  <input
                    type="text"
                    placeholder="ምሳሌ፡ ወልደ ማርያም"
                    value={formData.christian_name || ''}
                    onChange={(e) => setFormData({ ...formData, christian_name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-[#781A28] focus:ring-1 focus:ring-[#781A28] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">ጾታ</label>
                  <select
                    value={formData.gender || 'M'}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'M' | 'F' })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-[#781A28] outline-none bg-white"
                  >
                    <option value="M">ወንድ</option>
                    <option value="F">ሴት</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">የክፍል ደረጃ / ቡድን</label>
                  <select
                    value={formData.grade_group || '፩ኛ ክፍል'}
                    onChange={(e) => setFormData({ ...formData, grade_group: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-[#781A28] outline-none bg-white font-semibold"
                  >
                    {GRADE_GROUPS.filter((g) => g !== 'ሁሉንም').map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    የመታወቂያ ኮድ (QR Payload)
                  </label>
                  <input
                    type="text"
                    value={formData.student_id_code || ''}
                    onChange={(e) => setFormData({ ...formData, student_id_code: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-[#781A28] outline-none font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">የተማሪው ስልክ</label>
                  <input
                    type="text"
                    placeholder="09..."
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-[#781A28] outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">የወላጅ ስልክ</label>
                  <input
                    type="text"
                    placeholder="09..."
                    value={formData.parent_phone || ''}
                    onChange={(e) => setFormData({ ...formData, parent_phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-[#781A28] outline-none font-mono"
                  />
                </div>
              </div>

              {/* Color Picker for Avatar */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">የካርድ ቀለም</label>
                <div className="flex items-center gap-2">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, avatar_color: color })}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        formData.avatar_color === color ? 'scale-125 border-gray-900 shadow' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs md:text-sm font-semibold hover:bg-gray-50"
                >
                  ሰርዝ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-xs md:text-sm font-bold shadow-md"
                >
                  {editingStudent ? 'መረጃውን አዘምን' : 'ተማሪውን መዝግብ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Single Student QR Preview Modal */}
      {activeQrStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm overflow-hidden text-center border border-amber-900/10">
            <div className="bg-[#58111A] text-white p-4 flex justify-between items-center">
              <h4 className="font-bold text-sm">የተማሪው QR ኮድ</h4>
              <button
                onClick={() => setActiveQrStudent(null)}
                className="text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col items-center">
              <div className="p-4 bg-white border-2 border-[#58111A] rounded-2xl shadow-inner mb-3">
                <QRCodeSVG
                  value={activeQrStudent.student_id_code}
                  size={180}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <h3 className="font-bold text-base text-gray-900">{activeQrStudent.full_name}</h3>
              {activeQrStudent.christian_name && (
                <p className="text-xs text-[#781A28] font-bold mt-0.5">
                  {activeQrStudent.christian_name}
                </p>
              )}
              <span className="mt-2 font-mono text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                {activeQrStudent.student_id_code}
              </span>
              <div className="mt-6 flex gap-2 w-full">
                <button
                  onClick={() => {
                    const studentToPrint = activeQrStudent;
                    setActiveQrStudent(null);
                    setPrinterModalStudent(studentToPrint);
                  }}
                  className="flex-1 py-2 bg-[#781A28] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>ካርድ አትም</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ID Card Batch / Single Print Modal */}
      {printerModalStudent && (
        <IdCardPrinter
          students={students}
          singleStudent={printerModalStudent === 'all' ? null : printerModalStudent}
          onClose={() => setPrinterModalStudent(null)}
        />
      )}

      {/* Delete Student Warning Confirmation Modal */}
      {pendingDeleteStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border-2 border-rose-200">
            <div className="bg-rose-700 text-white p-5 flex justify-between items-center border-b-4 border-amber-400">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-white/15 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">ማስጠንቀቂያ: ተማሪውን ከዝርዝር መሰረዝ</h3>
                  <p className="text-[11px] text-rose-100">Confirm Student Deletion</p>
                </div>
              </div>
              <button
                onClick={() => setPendingDeleteStudent(null)}
                disabled={isDeleting}
                className="text-white/75 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl text-xs text-amber-950 leading-relaxed flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-rose-800 mb-0.5">
                    እርግጠኛ ነዎት ተማሪ «{pendingDeleteStudent.full_name}»ን ከዝርዝር መሰረዝ ይፈልጋሉ?
                  </p>
                  <p>
                    ይህን ተማሪ ሲሰርዙ የተማሪው መገለጫ፣ የ QR መታወቂያው እና ሁሉም የአቴንዳንስ ታሪኩ ከስርዓቱ እና ከ Supabase ዳታቤዝ ላይ በቋሚነት ይጠፋሉ።
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">ሙሉ ስም:</span>
                  <span className="font-bold text-gray-900">{pendingDeleteStudent.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">መታወቂያ ቁጥር:</span>
                  <span className="font-mono font-bold text-[#781A28]">{pendingDeleteStudent.student_id_code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">ክፍል ደረጃ:</span>
                  <span className="font-semibold text-gray-800">{pendingDeleteStudent.grade_group}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDeleteStudent(null)}
                className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-bold"
              >
                ተመለስ / ሰርዝ
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5 disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeleting ? 'በመሰረዝ ላይ...' : 'አዎ፣ ተማሪውን ሰርዝ'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

