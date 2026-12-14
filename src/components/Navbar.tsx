import React, { useState, useRef, useEffect } from 'react';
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
  LogOut,
  ChevronDown,
  Menu,
  Check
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

interface NavOption {
  id: NavTab;
  label: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const navOptions: NavOption[] = [
    {
      id: 'dashboard',
      label: 'ዳሽቦርድ',
      description: 'ዋና ማጠቃለያ እና ፈጣን መዳረሻ',
      icon: <Layers className="w-4 h-4" />
    },
    {
      id: 'scanner',
      label: 'QR ስካነር',
      description: 'የተማሪዎችን መታወቂያ በካሜራ መቃኛ',
      icon: <QrCode className="w-4 h-4" />,
      badge: 'ቀጥታ'
    },
    {
      id: 'manual',
      label: 'መታወቂያ ለረሱ / በእጅ',
      description: 'በስም ፈልጎ በእጅ አቴንዳንስ መውሰጃ',
      icon: <UserCheck className="w-4 h-4" />
    },
    {
      id: 'register',
      label: 'የአዲስ ተማሪ ምዝገባ',
      description: 'አዲስ ተማሪ መመዝገቢያ እና ፖስተር',
      icon: <UserPlus className="w-4 h-4" />
    },
    {
      id: 'stats',
      label: 'ስታቲስቲክስ',
      description: 'የተማሪዎች እና የክፍሎች ዝርዝር ትንተና',
      icon: <BarChart3 className="w-4 h-4" />
    },
    {
      id: 'students',
      label: 'ተማሪዎች እና QR ካርድ',
      description: 'የተማሪዎች ዝርዝር እና የካርድ ህትመት',
      icon: <Users className="w-4 h-4" />
    },
    {
      id: 'editor',
      label: 'የአቴንዳንስ ማስተካከያ',
      description: 'የቀደሙ አቴንዳንሶችን ማስተካከያና መሰረዣ',
      icon: <Calendar className="w-4 h-4" />
    },
    {
      id: 'sessions',
      label: 'ኮርሶች / ትምህርቶች',
      description: 'የሚሰጡ ትምህርቶችን መመዝገቢያ',
      icon: <BookOpen className="w-4 h-4" />
    },
    ...(currentAdmin.role === 'super_admin'
      ? [
          {
            id: 'admins' as NavTab,
            label: 'አስተዳዳሪዎች',
            description: 'በአንድ ጊዜ ሊንክ አስተዳዳሪ መጋበዣ',
            icon: <ShieldCheck className="w-4 h-4" />
          }
        ]
      : [])
  ];

  const activeOption = navOptions.find((o) => o.id === currentTab) || navOptions[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="no-print bg-[#58111A] text-white shadow-lg border-b-4 border-[#C59B27] sticky top-0 z-40">
      {/* Top Spiritual Banner */}
      <div className="bg-[#410C13] px-4 py-1.5 text-xs text-amber-200/90 flex flex-wrap justify-between items-center gap-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Church className="w-3.5 h-3.5 text-[#E8C56A] shrink-0" />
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
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Logo and Title */}
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => {
            setCurrentTab('dashboard');
            setIsMenuOpen(false);
          }}
        >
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

        {/* Right Section: Navigation Dropdown + Active Course Selector */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Navigation Dropdown Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              className="w-full sm:w-auto flex items-center justify-between gap-3 bg-[#781A28] hover:bg-[#8D1E2D] border border-[#E8C56A]/45 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-bold text-white shadow-sm transition-all"
            >
              <div className="flex items-center gap-2">
                <Menu className="w-4 h-4 text-[#E8C56A]" />
                <span className="text-[#E8C56A] font-semibold text-[11px]">ገጽ:</span>
                <span className="flex items-center gap-1.5">
                  {activeOption.icon}
                  <span>{activeOption.label}</span>
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#E8C56A] transition-transform duration-200 ${
                  isMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown Panel */}
            {isMenuOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-full sm:w-80 bg-white text-gray-900 rounded-2xl shadow-2xl border border-amber-900/15 overflow-hidden z-50">
                <div className="bg-[#FDFBF7] px-4 py-2.5 border-b border-amber-900/10 flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-[#781A28] uppercase tracking-wider">
                    የስርዓቱ አማራጮች (Menu)
                  </span>
                  <span className="text-[10px] text-gray-400">ገጽ ይምረጡ</span>
                </div>

                <div className="py-1.5 max-h-[70vh] overflow-y-auto divide-y divide-gray-50">
                  {navOptions.map((option) => {
                    const isSelected = option.id === currentTab;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setCurrentTab(option.id);
                          setIsMenuOpen(false);
                        }}
                        className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'bg-amber-50 text-[#58111A]'
                            : 'hover:bg-gray-50 text-gray-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#58111A] text-[#E8C56A]'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {option.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs md:text-sm font-bold truncate">
                                {option.label}
                              </span>
                              {option.badge && (
                                <span className="text-[9px] bg-red-600 text-white px-1.5 py-0.2 rounded-full font-bold">
                                  {option.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 truncate">
                              {option.description}
                            </p>
                          </div>
                        </div>

                        {isSelected && <Check className="w-4 h-4 text-[#781A28] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Active Course Selector + Quick Add Course */}
          <div className="flex items-center gap-2 bg-[#410C13] p-1.5 rounded-xl border border-white/10">
            <BookOpen className="w-4 h-4 text-[#E8C56A] ml-2 shrink-0" />
            <div className="flex flex-col text-left text-xs pr-1 flex-1 min-w-0">
              <span className="text-amber-200/70 text-[10px]">ለአቴንዳንስ የተመረጠ ኮርስ:</span>
              {sessions.length > 0 ? (
                <select
                  value={activeSessionId}
                  onChange={(e) => setActiveSessionId(e.target.value)}
                  className="bg-transparent text-white font-semibold outline-none cursor-pointer text-xs md:text-sm max-w-[200px] truncate"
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
      </div>
    </header>
  );
};
