import React, { useState } from 'react';
import { BookOpen, Calendar, Clock, User, CheckCircle, Edit3, Trash2, Layers } from 'lucide-react';
import { CourseSession } from '../types';
import { CourseFormFields, QuickAddCourseModal } from './CourseQuickAdd';

interface SessionsManagerProps {
  sessions: CourseSession[];
  activeSessionId: string;
  setActiveSessionId: (id: string) => void;
  onSaveSession: (session: Partial<CourseSession>) => Promise<void>;
  onDeleteSession: (id: string) => Promise<void>;
}

export const SessionsManager: React.FC<SessionsManagerProps> = ({
  sessions,
  activeSessionId,
  setActiveSessionId,
  onSaveSession,
  onDeleteSession
}) => {
  const [editingCourse, setEditingCourse] = useState<CourseSession | null>(null);

  const handleDelete = async (session: CourseSession) => {
    if (confirm(`እርግጠኛ ነዎት «${session.title}» የተባለውን ኮርስ እና የአቴንዳንስ መዝገቡን መሰረዝ ይፈልጋሉ?`)) {
      await onDeleteSession(session.id);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-[#58111A] text-[#E8C56A]">
              <BookOpen className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              የሚሰጡ ኮርሶች እና ክፍለ-ጊዜዎች መቆጣጠሪያ
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            ለአቴንዳንስ የሚሰጡ ትምህርቶች (ኮርሶች)
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            በሰንበት ትምህርት ቤቱ የሚሰጡትን ኮርሶች (የመጽሐፍ ቅዱስ ጥናት፣ ትምህርተ ሃይማኖት፣ ዜማ እና ሌሎችም) እዚህ ያስገቡና አቴንዳንስ ይያዙ።
          </p>
        </div>

        <div className="bg-[#F8F4EB] px-4 py-2 rounded-xl border border-amber-900/15 text-center shrink-0">
          <span className="text-[11px] text-gray-500 block">የተመዘገቡ ኮርሶች</span>
          <span className="text-lg font-extrabold text-[#781A28]">{sessions.length}</span>
        </div>
      </div>

      {/* Inline Add Course Form (Always visible so admin can immediately add courses given) */}
      <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border-2 border-[#C59B27]/30">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
          <div className="w-8 h-8 rounded-xl bg-[#58111A] text-[#E8C56A] flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-gray-900">
              አዲስ የሚሰጥ ኮርስ (ትምህርት) ጨምር
            </h3>
            <p className="text-xs text-gray-500">
              አቴንዳንስ ለመውሰድ የሚሰጠውን ትምህርት፣ መምህር እና የክፍል ደረጃ ይሙሉ
            </p>
          </div>
        </div>

        <CourseFormFields
          onSubmit={onSaveSession}
          submitLabel="ኮርሱን ጨምር እና ለአቴንዳንስ ምረጥ"
        />
      </div>

      {/* Courses List */}
      {sessions.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-gray-300">
          <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <h4 className="font-bold text-gray-700 text-sm">እስካሁን ምንም የተመዘገበ ኮርስ የለም</h4>
          <p className="text-xs text-gray-500 mt-1">
            አቴንዳንስ መውሰድ ለመጀመር ከላይ ባለው ቅጽ የሚሰጠውን ኮርስ (ትምህርት) ያስገቡ።
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;

            return (
              <div
                key={session.id}
                className={`bg-white rounded-2xl p-5 shadow-sm border transition-all flex flex-col justify-between ${
                  isActive
                    ? 'border-2 border-[#C59B27] ring-2 ring-[#C59B27]/20 bg-[#FFFDF9]'
                    : 'border-amber-900/10 hover:border-gray-300'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                        session.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : session.status === 'completed'
                          ? 'bg-gray-100 text-gray-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {session.status === 'active'
                        ? 'ቀጥታ በመካሄድ ላይ'
                        : session.status === 'completed'
                        ? 'የተጠናቀቀ'
                        : 'የታቀደ'}
                    </span>

                    <div className="flex items-center gap-1">
                      {isActive && (
                        <span className="text-[11px] font-bold text-[#781A28] flex items-center gap-1 mr-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          ወቅታዊ
                        </span>
                      )}
                      <button
                        onClick={() => setEditingCourse(session)}
                        className="p-1 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                        title="አስተካክል"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(session)}
                        className="p-1 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        title="ሰርዝ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-bold text-base text-gray-900 leading-snug">
                    {session.title}
                  </h3>
                  {session.course_code && (
                    <span className="text-[11px] font-mono text-gray-400">
                      {session.course_code}
                    </span>
                  )}

                  <div className="mt-4 space-y-2 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>መምህር: <strong className="text-gray-800">{session.instructor}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-gray-400" />
                      <span>ክፍል ደረጃ: <strong className="text-[#781A28]">{session.grade_group || 'ሁሉንም'}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>ቀን: <strong className="font-mono">{session.session_date}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>ሰዓት: <strong className="font-mono">{session.start_time} - {session.end_time}</strong></span>
                    </div>
                  </div>

                  {session.notes && (
                    <p className="mt-3 p-2 bg-amber-50/60 rounded-xl text-[11px] text-amber-900 border border-amber-100">
                      {session.notes}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
                  {!isActive ? (
                    <button
                      onClick={() => setActiveSessionId(session.id)}
                      className="w-full py-2 bg-gray-50 hover:bg-[#781A28] hover:text-white text-gray-700 rounded-xl text-xs font-bold transition-all text-center"
                    >
                      ለአቴንዳንስ ይህን ኮርስ ምረጥ
                    </button>
                  ) : (
                    <span className="w-full py-2 bg-[#781A28] text-white rounded-xl text-xs font-bold text-center">
                      ወቅታዊ ኮርስ ሆኖ ተመርጧል
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Course Modal */}
      <QuickAddCourseModal
        isOpen={Boolean(editingCourse)}
        onClose={() => setEditingCourse(null)}
        onSaveCourse={onSaveSession}
        editingCourse={editingCourse}
      />
    </div>
  );
};
