import React from 'react';
import { 
  QrCode, 
  UserCheck, 
  BarChart3, 
  Users, 
  Calendar, 
  Database, 
  Layers, 
  BookOpen,
  Church,
  UserPlus,
  Plus,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { AdminUser, CourseSession } from '../types';
import { CHURCH_NAME, SUNDAY_SCHOOL_FULL_NAME, SUNDAY_SCHOOL_SHORT_NAME } from '../lib/constants';

export type NavTab = 
  | 'dashboard' 
  | 'scanner' 
  | 'manual' 
  | 'register'
  | 'students' 
  | 'editor' 
  | 'stats' 
  | 'sessions'
  | 'admins';

interface NavbarProps {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  sessions: CourseSession[];
  activeSessionId: string;
  setActiveSessionId: (id: string) => void;
  isSupabaseConnected: boolean;
  onOpenSupabaseModal: () => void;
  onOpenAddCourse: () => void;
  todayCount: number;
  currentAdmin: AdminUser;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  sessions,
  activeSessionId,
  setActiveSessionId,
  isSupabaseConnected,
  onOpenSupabaseModal,
  onOpenAddCourse,
  todayCount,
  currentAdmin,
  onLogout
}) => {
  return (
    <header className="no-print bg-[#58111A] text-white shadow-lg border-b-4 border-[#C59B27] sticky top-0 z-40">
      {/* Top Spiritual Banner */}
      <div className="bg-[#410C13] px-4 py-1.5 text-xs text-amber-200/90 flex flex-wrap justify-between items-center border-b border-white/10">
        <div className="flex items-center gap-2">
          <Church className="w-3.5 h-3.5 text-[#E8C56A]" />
          <span className="font-medium">{SUNDAY_SCHOOL_FULL_NAME}</span>
          <span className="hidden lg:inline text-white/40">|</span>
          <span className="hidden lg:inline italic text-amber-100/70">
            «ልጅን በሚሄድበት መንገድ ምራው፥ በሸመገለም ጊዜ ከእርሱ ፈቀቅ አይልም።» (ምሳሌ 22:6)
          </span>
        </div>
        
        {/* Right Controls: Admin Badge + Logout + Database Status */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full text-[11px] border border-white/15">
            <span className="font-bold text-white">{currentAdmin.full_name}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[#C59B27] text-[#58111A] font-extrabold text-[10px]">
              {currentAdmin.role === 'super_admin' ? 'ዋና አስተዳዳሪ' : 'አስተዳዳሪ'}
            </span>
          </div>

          {currentAdmin.role === 'super_admin' && (
            <button
              onClick={onOpenSupabaseModal}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold transition-all ${
                isSupabaseConnected 
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/40' 
                  : 'bg-amber-600/30 text-amber-300 border border-amber-500/40 hover:bg-amber-600/40'
              }`}
              title="Supabase የውሂብ ጎታ ሁኔታ"
            >
              <Database className="w-3 h-3" />
              <span>{isSupabaseConnected ? 'Supabase ተገናኝቷል' : 'Supabase ማገናኛ'}</span>
            </button>
          )}

          <button
            onClick={onLogout}
            className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-600/40 hover:bg-rose-600/70 text-white border border-rose-400/40 transition-all"
            title="ከመለያ ውጣ"
          >
            <LogOut className="w-3 h-3" />
            <span>ውጣ</span>
          </button>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Logo and Title */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('dashboard')}>
          <img
            src="/logo.png"
            alt={SUNDAY_SCHOOL_SHORT_NAME}
            className="w-12 h-12 rounded-full object-cover shadow-md border-2 border-[#E8C56A] bg-white shrink-0"
          />
          <div>
            <h1 className="text-base md:text-lg font-bold tracking-tight text-white flex items-center gap-2">
              {SUNDAY_SCHOOL_SHORT_NAME}
              <span className="text-[11px] bg-[#C59B27] text-[#58111A] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                አቴንዳንስ
              </span>
            </h1>
            <p className="text-xs text-amber-200/80">{CHURCH_NAME}</p>
          </div>
        </div>

        {/* Active Course Selector + Quick Add Course */}
        <div className="flex items-center gap-2 bg-[#410C13] p-1.5 rounded-xl border border-white/10 self-stretch md:self-auto">
          <BookOpen className="w-4 h-4 text-[#E8C56A] ml-2 shrink-0" />
          <div className="flex flex-col text-left text-xs pr-1 flex-1 min-w-0">
            <span className="text-amber-200/70 text-[10px]">ለአቴንዳንስ የተመረጠ ኮርስ:</span>
            {sessions.length > 0 ? (
              <select
                value={activeSessionId}
                onChange={(e) => setActiveSessionId(e.target.value)}
                className="bg-transparent text-white font-semibold outline-none cursor-pointer text-xs md:text-sm max-w-[210px] truncate"
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#58111A] text-white">
                    {s.title} ({s.session_date})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-amber-300/90 font-semibold text-xs">ኮርስ አልተጨመረም</span>
            )}
          </div>
          <button
            onClick={onOpenAddCourse}
            className="px-2.5 py-1.5 bg-[#C59B27] hover:bg-[#E8C56A] text-[#58111A] font-extrabold rounded-lg text-[11px] flex items-center gap-1 transition-all shrink-0"
            title="ለአቴንዳንስ የሚሰጥ አዲስ ኮርስ ጨምር"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ኮርስ ጨምር</span>
          </button>
          <div className="bg-[#781A28] px-2.5 py-1 rounded-lg text-center border border-white/10 shrink-0">
            <span className="block text-[10px] text-amber-200">የዛሬ ተገኝተዋል</span>
            <span className="text-sm font-bold text-amber-300">{todayCount}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-white/10 pt-1">
        <TabButton
          active={currentTab === 'dashboard'}
          onClick={() => setCurrentTab('dashboard')}
          icon={<Layers className="w-4 h-4" />}
          label="ዳሽቦርድ"
        />
        <TabButton
          active={currentTab === 'scanner'}
          onClick={() => setCurrentTab('scanner')}
          icon={<QrCode className="w-4 h-4" />}
          label="QR ስካነር"
          badge="ቀጥታ"
          highlight
        />
        <TabButton
          active={currentTab === 'manual'}
          onClick={() => setCurrentTab('manual')}
          icon={<UserCheck className="w-4 h-4" />}
          label="መታወቂያ ለረሱ / በእጅ"
        />
        <TabButton
          active={currentTab === 'register'}
          onClick={() => setCurrentTab('register')}
          icon={<UserPlus className="w-4 h-4" />}
          label="የአዲስ ተማሪ ምዝገባ"
        />
        <TabButton
          active={currentTab === 'stats'}
          onClick={() => setCurrentTab('stats')}
          icon={<BarChart3 className="w-4 h-4" />}
          label="ስታቲስቲክስ"
        />
        <TabButton
          active={currentTab === 'students'}
          onClick={() => setCurrentTab('students')}
          icon={<Users className="w-4 h-4" />}
          label="ተማሪዎች እና QR ካርድ"
        />
        <TabButton
          active={currentTab === 'editor'}
          onClick={() => setCurrentTab('editor')}
          icon={<Calendar className="w-4 h-4" />}
          label="የአቴንዳንስ ማስተካከያ"
        />
        <TabButton
          active={currentTab === 'sessions'}
          onClick={() => setCurrentTab('sessions')}
          icon={<BookOpen className="w-4 h-4" />}
          label="ኮርሶች / ትምህርቶች"
        />
        {currentAdmin.role === 'super_admin' && (
          <TabButton
            active={currentTab === 'admins'}
            onClick={() => setCurrentTab('admins')}
            icon={<ShieldCheck className="w-4 h-4" />}
            label="አስተዳዳሪዎች"
          />
        )}
      </div>
    </header>
  );
};

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: string;
  highlight?: boolean;
}

const TabButton: React.FC<TabButtonProps> = ({
  active,
  onClick,
  icon,
  label,
  badge,
  highlight
}) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3.5 py-2.5 text-xs md:text-sm font-semibold whitespace-nowrap transition-all border-b-2 ${
        active
          ? 'border-[#E8C56A] text-[#E8C56A] bg-white/10 rounded-t-lg'
          : 'border-transparent text-gray-200 hover:text-white hover:bg-white/5 rounded-t-lg'
      } ${highlight && !active ? 'text-amber-300 font-bold' : ''}`}
    >
      {icon}
      <span>{label}</span>
      {badge && (
        <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.2 rounded-full font-bold animate-pulse">
          {badge}
        </span>
      )}
    </button>
  );
};

