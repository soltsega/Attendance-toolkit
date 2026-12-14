import React, { useState } from 'react';
import { 
  UserPlus, 
  CheckCircle2, 
  Printer, 
  Sparkles, 
  ArrowLeft, 
  Phone, 
  Church, 
  QrCode,
  Share2,
  Check
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Student } from '../types';
import { GRADE_GROUPS } from '../lib/mockData';
import { playSuccessChime } from '../lib/sound';
import { CHURCH_NAME, SUNDAY_SCHOOL_FULL_NAME, SUNDAY_SCHOOL_SHORT_NAME } from '../lib/constants';

interface StudentRegistrationFormProps {
  onRegisterStudent: (student: Partial<Student>) => Promise<Student>;
  onBackToDashboard?: () => void;
  existingCount: number;
}

export const StudentRegistrationForm: React.FC<StudentRegistrationFormProps> = ({
  onRegisterStudent,
  onBackToDashboard,
  existingCount
}) => {
  const [formData, setFormData] = useState({
    full_name: '',
    christian_name: '',
    gender: 'M' as 'M' | 'F',
    grade_group: '፩ኛ ክፍል',
    phone: '',
    parent_phone: ''
  });

  const [registeredStudent, setRegisteredStudent] = useState<Student | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPosterModal, setShowPosterModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name.trim()) {
      alert('እባክዎ የተማሪውን ሙሉ ስም ያስገቡ!');
      return;
    }

    setIsSubmitting(true);
    try {
      // Generate clean student ID code (e.g. SS-2024-XXX)
      const nextNum = existingCount + 1;
      const padded = nextNum.toString().padStart(3, '0');
      const studentCode = `SS-2024-${padded}`;

      const colors = ['#781A28', '#8D1E2D', '#B45309', '#15803D', '#1D4ED8', '#6D28D9', '#0E7490'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const newStudent = await onRegisterStudent({
        student_id_code: studentCode,
        full_name: formData.full_name.trim(),
        christian_name: formData.christian_name.trim(),
        gender: formData.gender,
        grade_group: formData.grade_group,
        phone: formData.phone.trim(),
        parent_phone: formData.parent_phone.trim(),
        avatar_color: randomColor,
        is_active: true,
        registered_date: new Date().toISOString().split('T')[0]
      });

      playSuccessChime();
      setRegisteredStudent(newStudent);
    } catch (err) {
      console.error(err);
      alert('የምዝገባ ስህተት አጋጥሟል፤ እባክዎ እንደገና ይሞክሩ።');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      full_name: '',
      christian_name: '',
      gender: 'M',
      grade_group: '፩ኛ ክፍል',
      phone: '',
      parent_phone: ''
    });
    setRegisteredStudent(null);
  };

  const handlePrintCard = () => {
    window.print();
  };

  const currentRegistrationUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyRegistrationLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentRegistrationUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header Card (Hidden when printing single card) */}
      <div className="no-print bg-white rounded-3xl p-6 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-[#58111A] text-[#E8C56A]">
              <Church className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              {SUNDAY_SCHOOL_FULL_NAME} • የአዲስ ተማሪዎች ምዝገባ
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 mt-1">
            የአዲስ ተማሪ ምዝገባ ቅጽ
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            ተማሪዎች ወይም ወላጆች መረጃቸውን ሞልተው ሲመዘገቡ ወዲያውኑ የራሳቸው የ QR መታወቂያ ካርድ ይሰጣቸዋል።
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowPosterModal(true)}
            className="px-4 py-2 bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-300 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
          >
            <QrCode className="w-4 h-4 text-[#781A28]" />
            <span>የምዝገባ ፖስተር አሳይ</span>
          </button>

          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ወደ ዳሽቦርድ ተመለስ</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Registration Content */}
      {!registeredStudent ? (
        /* The Registration Form */
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-amber-900/10 max-w-2xl mx-auto">
          <div className="text-center mb-6 pb-4 border-b border-gray-100">
            <img
              src="/logo.png"
              alt={SUNDAY_SCHOOL_SHORT_NAME}
              className="w-16 h-16 rounded-full object-cover mx-auto mb-2 shadow-md border-2 border-[#C59B27] bg-white"
            />
            <h3 className="font-extrabold text-lg text-gray-900">
              የ{SUNDAY_SCHOOL_SHORT_NAME} አባልነት ምዝገባ
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              እባክዎ ትክክለኛ መረጃዎችን በጥንቃቄ ይሙሉ
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Student Full Name */}
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1">
                የተማሪው ሙሉ ስም (የአባትና የአያት ስም ጨምሮ) *
              </label>
              <input
                type="text"
                required
                placeholder="ምሳሌ፦ ዮናታን ተክሌ ሀብተወልድ"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:border-[#781A28] focus:ring-1 focus:ring-[#781A28] outline-none"
              />
            </div>

            {/* Christian Name & Gender */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1">
                  የክርስትና ስም (የክርስትና አባት/እናት የሰጡት ስም)
                </label>
                <input
                  type="text"
                  placeholder="ምሳሌ፦ ወልደ ማርያም / ወለተ ዮሐንስ"
                  value={formData.christian_name}
                  onChange={(e) => setFormData({ ...formData, christian_name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:bg-white focus:border-[#781A28] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1">ጾታ *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, gender: 'M' })}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      formData.gender === 'M'
                        ? 'bg-[#781A28] text-white border-[#781A28]'
                        : 'bg-gray-50 text-gray-700 border-gray-300'
                    }`}
                  >
                    ወንድ
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, gender: 'F' })}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      formData.gender === 'F'
                        ? 'bg-[#781A28] text-white border-[#781A28]'
                        : 'bg-gray-50 text-gray-700 border-gray-300'
                    }`}
                  >
                    ሴት
                  </button>
                </div>
              </div>
            </div>

            {/* Grade Level: ፩ኛ ክፍል እስከ ፲፪ኛ ክፍል */}
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1">
                የክፍል ደረጃ (ከ ፩ኛ ክፍል እስከ ፲፪ኛ ክፍል) *
              </label>
              <select
                value={formData.grade_group}
                onChange={(e) => setFormData({ ...formData, grade_group: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-semibold text-gray-800 focus:bg-white focus:border-[#781A28] outline-none"
              >
                {GRADE_GROUPS.filter((g) => g !== 'ሁሉንም').map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-gray-400 mt-1">
                በሰንበት ትምህርት ቤቱ የሚማሩበትን የክፍል ደረጃ ይምረጡ
              </p>
            </div>

            {/* Phones */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1">
                  የወላጅ / አሳዳጊ ስልክ ቁጥር *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="09... ወይም 07..."
                  value={formData.parent_phone}
                  onChange={(e) => setFormData({ ...formData, parent_phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-mono focus:bg-white focus:border-[#781A28] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1">
                  የተማሪው ስልክ ቁጥር (ካለው)
                </label>
                <input
                  type="tel"
                  placeholder="09..."
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm font-mono focus:bg-white focus:border-[#781A28] outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-gradient-to-r from-[#781A28] to-[#58111A] text-white rounded-2xl font-extrabold text-sm md:text-base shadow-lg hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 border-2 border-[#C59B27]/40"
              >
                <UserPlus className="w-5 h-5 text-[#E8C56A]" />
                <span>{isSubmitting ? 'በመመዝገብ ላይ...' : 'ተመዝገብ እና የ QR መታወቂያህን አውጣ'}</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Success Screen with Generated ID Card */
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-emerald-500/30 max-w-2xl mx-auto space-y-6">
          <div className="text-center no-print">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-extrabold text-xl text-emerald-900">
              እንኳን ደስ አለዎት! ምዝገባዎ በተሳካ ሁኔታ ተጠናቋል።
            </h3>
            <p className="text-xs text-gray-600 mt-1 max-w-md mx-auto">
              የ{SUNDAY_SCHOOL_SHORT_NAME} ልዩ የ QR መታወቂያ ካርድዎ ተዘጋጅቷል። ይህንን ካርድ በማተም ወይም ስልክዎ ላይ በማስቀመጥ በየሳምንቱ ሲመጡ ያሳዩ።
            </p>
          </div>

          {/* The Generated ID Card */}
          <div className="flex justify-center">
            <div
              className="id-card-print bg-white rounded-2xl border-2 border-[#58111A] p-4 shadow-xl relative overflow-hidden flex flex-col justify-between"
              style={{ width: '100%', maxWidth: '390px', minHeight: '240px' }}
            >
              {/* Spiritual Watermark */}
              <div className="absolute -right-6 -bottom-6 text-amber-500/10 pointer-events-none select-none">
                <span className="text-[120px] font-serif">✝</span>
              </div>

              {/* Card Header */}
              <div className="border-b-2 border-[#C59B27] pb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src="/logo.png"
                    alt={SUNDAY_SCHOOL_SHORT_NAME}
                    className="w-9 h-9 rounded-full object-cover shadow-sm border border-[#C59B27] bg-white shrink-0"
                  />
                  <div>
                    <p className="text-[8px] font-bold text-[#781A28] leading-tight">
                      {CHURCH_NAME}
                    </p>
                    <h4 className="font-extrabold text-[11px] text-[#58111A] leading-tight">
                      {SUNDAY_SCHOOL_SHORT_NAME}
                    </h4>
                    <p className="text-[9px] text-gray-500 font-medium">የተማሪ መታወቂያ ካርድ</p>
                  </div>
                </div>
                <span className="text-[9px] font-extrabold bg-[#58111A] text-white px-2 py-0.5 rounded-full font-mono">
                  {registeredStudent.student_id_code}
                </span>
              </div>

              {/* Card Body */}
              <div className="py-3 flex items-center gap-3">
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-md border-2 border-[#C59B27]"
                    style={{ backgroundColor: registeredStudent.avatar_color || '#781A28' }}
                  >
                    {registeredStudent.full_name.charAt(0)}
                  </div>
                  <span className="text-[9px] text-gray-500 mt-1 font-semibold">
                    {registeredStudent.gender === 'M' ? 'ወንድ' : 'ሴት'}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-sm text-gray-900 truncate">
                    {registeredStudent.full_name}
                  </h5>
                  {registeredStudent.christian_name && (
                    <p className="text-[11px] text-[#781A28] font-bold mt-0.5 truncate">
                      ክርስትና: {registeredStudent.christian_name}
                    </p>
                  )}
                  <div className="mt-1 space-y-0.5 text-[10px] text-gray-600">
                    <p>
                      ክፍል: <strong className="text-gray-900 font-bold">{registeredStudent.grade_group}</strong>
                    </p>
                    {registeredStudent.parent_phone && (
                      <p>ወላጅ: <strong className="font-mono">{registeredStudent.parent_phone}</strong></p>
                    )}
                  </div>
                </div>

                {/* QR Code */}
                <div className="shrink-0 p-1 bg-white border-2 border-dashed border-[#58111A]/40 rounded-xl flex flex-col items-center">
                  <QRCodeSVG
                    value={registeredStudent.student_id_code}
                    size={78}
                    level="H"
                    includeMargin={false}
                  />
                  <span className="text-[8px] font-mono text-gray-500 mt-0.5">ስካን ያድርጉ</span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="border-t border-gray-100 pt-1.5 flex justify-between items-center text-[8px] text-gray-400">
                <span>«ልጅን በሚሄድበት መንገድ ምራው»</span>
                <span className="font-mono">የተሰጠበት: {registeredStudent.registered_date}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="no-print pt-4 border-t border-gray-100 flex flex-wrap gap-3 justify-center">
            <button
              onClick={handlePrintCard}
              className="px-6 py-2.5 bg-gradient-to-r from-[#C59B27] to-[#B48316] text-[#58111A] font-extrabold rounded-xl shadow hover:brightness-110 active:scale-95 transition-all text-xs md:text-sm flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>መታወቂያ ካርዴን አትም (Print ID Card)</span>
            </button>

            <button
              onClick={handleResetForm}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl text-xs md:text-sm transition-all"
            >
              ተጨማሪ አዲስ ተማሪ መዝግብ
            </button>
          </div>
        </div>
      )}

      {/* Shareable QR Poster Modal (For printing church entrance poster) */}
      {showPosterModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden text-center border-4 border-[#58111A]">
            <div className="bg-[#58111A] text-white p-5 border-b-2 border-[#C59B27]">
              <img
                src="/logo.png"
                alt={SUNDAY_SCHOOL_SHORT_NAME}
                className="w-14 h-14 rounded-full object-cover mx-auto mb-1 shadow border-2 border-[#E8C56A] bg-white"
              />
              <h3 className="font-extrabold text-base md:text-lg mt-1">
                {SUNDAY_SCHOOL_SHORT_NAME} - የተማሪዎች መመዝገቢያ ፖስተር
              </h3>
              <p className="text-xs text-amber-200">{CHURCH_NAME} • በስልክ ስካን በማድረግ በቀጥታ ይመዝገቡ</p>
            </div>

            <div className="p-6 flex flex-col items-center space-y-4">
              <div className="p-4 bg-white border-2 border-dashed border-[#58111A] rounded-2xl shadow-inner">
                <QRCodeSVG
                  value={currentRegistrationUrl}
                  size={190}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="space-y-1">
                <p className="font-extrabold text-sm text-gray-900">
                  አዲስ ተማሪ ነዎት?
                </p>
                <p className="text-xs text-gray-500 max-w-xs">
                  ይህንን QR ኮድ በስልክዎ ካሜራ ስካን በማድረግ ራስዎን ይመዝግቡና የ{SUNDAY_SCHOOL_SHORT_NAME} መታወቂያዎን ይውሰዱ!
                </p>
              </div>

              <div className="flex gap-2 w-full pt-2">
                <button
                  onClick={copyRegistrationLink}
                  className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                  <span>{copiedLink ? 'ሊንኩ ተገልብጧል' : 'ሊንኩን ቅዳ'}</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2 bg-[#781A28] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>ፖስተሩን አትም</span>
                </button>
              </div>

              <button
                onClick={() => setShowPosterModal(false)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                ዝጋ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
