import React, { useState } from 'react';
import { BookOpen, Plus, Calendar, Clock, User, CheckCircle, X } from 'lucide-react';
import { CourseSession } from '../types';
import { getTodayDateString } from '../lib/ethiopianCalendar';

interface SessionsManagerProps {
  sessions: CourseSession[];
  activeSessionId: string;
  setActiveSessionId: (id: string) => void;
  onSaveSession: (session: Partial<CourseSession>) => Promise<void>;
}

export const SessionsManager: React.FC<SessionsManagerProps> = ({
  sessions,
  activeSessionId,
  setActiveSessionId,
  onSaveSession
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<CourseSession>>({
    title: '',
    course_code: '',
    session_date: getTodayDateString(),
    ethiopian_date: '',
    start_time: '09:00',
    end_time: '11:30',
    instructor: '',
    grade_group: 'ሁሉንም',
    status: 'active',
    notes: ''
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      course_code: `SS-${Date.now().toString().slice(-3)}`,
      session_date: getTodayDateString(),
      ethiopian_date: '',
      start_time: '09:00',
      end_time: '11:30',
      instructor: '',
      grade_group: 'ሁሉንም',
      status: 'active',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim() || !formData.instructor?.trim()) {
      alert('እባክዎ የትምህርቱን ርዕስ እና የመምህሩን ስም ያስገቡ!');
      return;
    }
    await onSaveSession(formData);
    setIsModalOpen(false);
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
              የትምህርት ክፍለ-ጊዜዎች መቆጣጠሪያ
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            የትምህርት ክፍለ-ጊዜዎች እና ኮርሶች
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            የሰንበት ትምህርት ቤት ጉባኤያትን፣ የመጽሐፍ ቅዱስ ጥናቶችን እና የዜማ ክፍለ-ጊዜዎችን ይፍጠሩ።
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-[#781A28] text-white hover:bg-[#58111A] rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>አዲስ ክፍለ-ጊዜ ፍጠር</span>
        </button>
      </div>

      {/* Sessions Grid */}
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
                  {isActive && (
                    <span className="text-[11px] font-bold text-[#781A28] flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      ወቅታዊ
                    </span>
                  )}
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
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>ቀን: <strong className="font-mono">{session.session_date}</strong> {session.ethiopian_date ? `(${session.ethiopian_date})` : ''}</span>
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
                    እንደ ወቅታዊ ክፍለ-ጊዜ ምረጥ
                  </button>
                ) : (
                  <span className="w-full py-2 bg-[#781A28] text-white rounded-xl text-xs font-bold text-center">
                    ወቅታዊ ክፍለ-ጊዜ ሆኖ ተመርጧል
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Session Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-amber-900/10">
            <div className="bg-[#58111A] text-white p-5 flex justify-between items-center border-b-4 border-[#C59B27]">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#E8C56A]" />
                <h3 className="font-bold text-base md:text-lg">አዲስ የትምህርት ክፍለ-ጊዜ ፍጠር</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  የትምህርቱ / የጉባኤው ርዕስ *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ምሳሌ፡ የነገረ መለኮት መግቢያ"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border rounded-xl outline-none focus:border-[#781A28]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">መምህር *</label>
                  <input
                    type="text"
                    required
                    placeholder="ቀሲስ / መምህር..."
                    value={formData.instructor || ''}
                    onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-xl outline-none focus:border-[#781A28]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">ቀን</label>
                  <input
                    type="date"
                    value={formData.session_date || ''}
                    onChange={(e) => setFormData({ ...formData, session_date: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-xl outline-none focus:border-[#781A28]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">መጀመሪያ ሰዓት</label>
                  <input
                    type="time"
                    value={formData.start_time || '09:00'}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-xl outline-none focus:border-[#781A28]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">ማብቂያ ሰዓት</label>
                  <input
                    type="time"
                    value={formData.end_time || '11:30'}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-xl outline-none focus:border-[#781A28]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">ማስታወሻ</label>
                <textarea
                  rows={2}
                  placeholder="ተጨማሪ ማስታወሻ..."
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm border rounded-xl outline-none focus:border-[#781A28]"
                />
              </div>

              <div className="pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-xl text-xs font-semibold"
                >
                  ሰርዝ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#781A28] text-white rounded-xl text-xs font-bold shadow"
                >
                  ክፍለ-ጊዜውን ፍጠር
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

