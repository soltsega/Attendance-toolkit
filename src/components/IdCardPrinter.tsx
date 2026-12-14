import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Download, Sparkles, Church } from 'lucide-react';
import { Student } from '../types';
import { CHURCH_NAME, SUNDAY_SCHOOL_SHORT_NAME } from '../lib/constants';

interface IdCardPrinterProps {
  students: Student[];
  onClose: () => void;
  singleStudent?: Student | null;
}

export const IdCardPrinter: React.FC<IdCardPrinterProps> = ({
  students,
  onClose,
  singleStudent
}) => {
  const cardsToPrint = singleStudent ? [singleStudent] : students;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex justify-center p-4">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto border border-amber-900/20">
        {/* Header (Hidden during print) */}
        <div className="no-print bg-[#58111A] text-white p-5 border-b-4 border-[#C59B27] flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#E8C56A] text-[#58111A] font-bold">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg md:text-xl text-white">
                የ{SUNDAY_SCHOOL_SHORT_NAME} መታወቂያ ካርዶች ማተሚያ
              </h3>
              <p className="text-xs text-amber-200">
                {singleStudent 
                  ? `የ ${singleStudent.full_name} መታወቂያ ካርድ`
                  : `የሁሉም ተማሪዎች ካርዶች በአንድ ገጽ ላይ (${cardsToPrint.length} ተማሪዎች)`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-gradient-to-r from-[#C59B27] to-[#B48316] text-[#58111A] font-extrabold rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all text-xs md:text-sm flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>ካርዶቹን አትም (Print)</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs md:text-sm font-semibold transition-all"
            >
              ዝጋ
            </button>
          </div>
        </div>

        {/* Printable Cards Area */}
        <div className="p-6 md:p-8 bg-gray-50 max-h-[80vh] overflow-y-auto">
          <div className="no-print mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C59B27] shrink-0" />
            <span>
              <strong>ጠቃሚ ምክር:</strong> «ካርዶቹን አትም» የሚለውን ሲጫኑ የኮምፒውተሩ ማተሚያ መስኮት ይከፈታል፤ በወረቀት (A4) ላይ አትመው ቆርጠው ለተማሪዎቹ መስጠት ይችላሉ።
            </span>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4">
            {cardsToPrint.map((student) => (
              <div
                key={student.id}
                className="id-card-print bg-white rounded-2xl border-2 border-[#58111A] p-4 shadow-md relative overflow-hidden flex flex-col justify-between"
                style={{ width: '100%', maxWidth: '380px', margin: '0 auto', minHeight: '235px' }}
              >
                {/* Spiritual Watermark / Background Accent */}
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
                    {student.student_id_code}
                  </span>
                </div>

                {/* Card Body */}
                <div className="py-3 flex items-center gap-3">
                  {/* Left: Avatar or Photo */}
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-md border-2 border-[#C59B27]"
                      style={{ backgroundColor: student.avatar_color || '#781A28' }}
                    >
                      {student.full_name.charAt(0)}
                    </div>
                    <span className="text-[9px] text-gray-500 mt-1 font-semibold">
                      {student.gender === 'M' ? 'ወንድ' : 'ሴት'}
                    </span>
                  </div>

                  {/* Middle: Details */}
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-sm text-gray-900 truncate">
                      {student.full_name}
                    </h5>
                    {student.christian_name && (
                      <p className="text-[11px] text-[#781A28] font-bold mt-0.5 truncate">
                        ክርስትና: {student.christian_name}
                      </p>
                    )}
                    <div className="mt-1 space-y-0.5 text-[10px] text-gray-600">
                      <p>
                        ክፍል: <strong className="text-gray-900">{student.grade_group}</strong>
                      </p>
                      {student.phone && <p>ስልክ: <strong className="font-mono">{student.phone}</strong></p>}
                    </div>
                  </div>

                  {/* Right: High-Res QR Code */}
                  <div className="shrink-0 p-1 bg-white border-2 border-dashed border-[#58111A]/40 rounded-xl flex flex-col items-center">
                    <QRCodeSVG
                      value={student.student_id_code}
                      size={76}
                      level="H"
                      includeMargin={false}
                    />
                    <span className="text-[8px] font-mono text-gray-500 mt-0.5">ስካን ያድርጉ</span>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="border-t border-gray-100 pt-1.5 flex justify-between items-center text-[8px] text-gray-400">
                  <span>«ልጅን በሚሄድበት መንገድ ምራው»</span>
                  <span className="font-mono">የተሰጠበት: {student.registered_date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

