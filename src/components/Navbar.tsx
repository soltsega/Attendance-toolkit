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
  UserPlus,
  Plus,
  ShieldCheck,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { AdminUser, CourseSession } from '../types';
import { CHURCH_NAME, SUNDAY_SCHOOL_SHORT_NAME } from '../lib/constants';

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
  const headerRef = useRef<HTMLElement | null>(null);

  const navOptions: NavOption[] = [
    {
      id: 'dashboard',
      label: 'ዳሽቦርድ',
      icon: <Layers className="w-4 h-4" />
    },
    {
      id: 'scanner',
      label: 'QR ስካነር',
      icon: <QrCode className="w-4 h-4" />,
      badge: 'ቀጥታ'
    },
    {
      id: 'manual',
      label: 'መታወቂያ ለረሱ / በእጅ',
      icon: <UserCheck className="w-4 h-4" />
    },
    {
      id: 'register',
      label: 'የአዲስ ተማሪ ምዝገባ',
      icon: <UserPlus className="w-4 h-4" />
    },
    {
      id: 'stats',
      label: 'ስታቲስቲክስ',
      icon: <BarChart3 className="w-4 h-4" />
    },
    {
      id: 'students',
      label: 'ተማሪዎች እና QR ካርድ',
      icon: <Users className="w-4 h-4" />
    },
    {
      id: 'editor',
      label: 'የአቴንዳንስ ማስተካከያ',
      icon: <Calendar className="w-4 h-4" />
    },
    {
      id: 'sessions',
      label: 'ኮርሶች / ትምህርቶች',
      icon: <BookOpen className="w-4 h-4" />
    },
    ...(currentAdmin.role === 'super_admin'
      ? [
          {
            id: 'admins' as NavTab,
            label: 'አስተዳዳሪዎች',
            icon: <ShieldCheck className="w-4 h-4" />
          }
        ]
      : [])
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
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
    <header
      ref={headerRef}
      className="no-print bg-[#58111A] text-white shadow-lg border-b-4 border-[#C59B27] sticky top-0 z-40"
    >
      {/* Main Top Navbar Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
        {/* Left: Logo & Sunday School Name */}
        <div
          className="flex items-center gap-2.5 cursor-pointer min-w-0"
          onClick={() => {
            setCurrentTab('dashboard');
            setIsMenuOpen(false);
          }}
        >
          <img
            src="/logo.png"
            alt={SUNDAY_SCHOOL_SHORT_NAME}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shadow-md border-2 border-[#E8C56A] bg-white shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base md:text-lg font-bold tracking-tight text-white flex items-center gap-1.5 flex-wrap">
              <span className="truncate">{SUNDAY_SCHOOL_SHORT_NAME}</span>
              <span className="text-[10px] bg-[#C59B27] text-[#58111A] font-extrabold px-2 py-0.5 rounded-full shrink-0">
                አቴንዳንስ
              </span>
            </h1>
            <p className="text-[11px] sm:text-xs text-amber-200/85 truncate">{CHURCH_NAME}</p>
          </div>
        </div>

        {/* Right: Desktop quick controls + Standard Hamburger Toggle Button */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop Admin & Logout (hidden on small screens; shown inside toggle menu on mobile) */}
          <div className="hidden md:flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#410C13] px-2.5 py-1 rounded-full text-xs border border-white/10">
              <span className="font-bold text-white">{currentAdmin.full_name}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#C59B27] text-[#58111A] font-extrabold text-[10px]">
                {currentAdmin.role === 'super_admin' ? 'ዋና አስተዳዳሪ' : 'አስተዳዳሪ'}
              </span>
            </div>

            {currentAdmin.role === 'super_admin' && (
              <button
                onClick={onOpenSupabaseModal}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                  isSupabaseConnected
                    ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/40'
                    : 'bg-amber-600/30 text-amber-300 border border-amber-500/40 hover:bg-amber-600/40'
                }`}
                title="Supabase የውሂብ ጎታ ሁኔታ"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{isSupabaseConnected ? 'Supabase' : 'DB ማገናኛ'}</span>
              </button>
            )}

            <button
              onClick={onLogout}
              className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-600/45 hover:bg-rose-600/75 text-white border border-rose-400/40 transition-all"
              title="ከመለያ ውጣ"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>ውጣ</span>
            </button>
          </div>

          {/* Standard Menu Toggle Button + Right-Anchored Dropdown List */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-label="ምናሌ ክፈት ወይም ዝጋ"
              className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 ${
                isMenuOpen
                  ? 'bg-[#E8C56A] text-[#58111A] border-[#E8C56A]'
                  : 'bg-[#410C13] hover:bg-[#781A28] text-white border-white/15'
              }`}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              <span className="hidden sm:inline text-xs font-bold">
                {isMenuOpen ? 'ዝጋ' : 'ምናሌ'}
              </span>
            </button>

            {isMenuOpen && (
              <nav className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-[#410C13] text-white rounded-2xl shadow-2xl border-2 border-[#C59B27]/60 overflow-hidden z-50">
                <div className="p-2 space-y-1 max-h-[75vh] overflow-y-auto">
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
                        className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 transition-all ${
                          isSelected
                            ? 'bg-[#C59B27] text-[#58111A] font-extrabold shadow-sm'
                            : 'text-gray-100 hover:bg-white/10 font-semibold'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={isSelected ? 'text-[#58111A]' : 'text-[#E8C56A]'}>
                            {option.icon}
                          </span>
                          <span className="text-xs sm:text-sm truncate">{option.label}</span>
                        </div>
                        {option.badge && (
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                              isSelected ? 'bg-[#58111A] text-white' : 'bg-red-600 text-white'
                            }`}
                          >
                            {option.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Account & Logout Bar inside Right Menu */}
                <div className="md:hidden p-2.5 bg-[#2F080D] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs min-w-0">
                    <span className="font-bold text-white truncate max-w-[100px]">
                      {currentAdmin.full_name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full bg-[#C59B27] text-[#58111A] font-extrabold text-[9px] shrink-0">
                      {currentAdmin.role === 'super_admin' ? 'ዋና አስተዳዳሪ' : 'አስተዳዳሪ'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {currentAdmin.role === 'super_admin' && (
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          onOpenSupabaseModal();
                        }}
                        className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                          isSupabaseConnected
                            ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                            : 'bg-amber-600/30 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        <Database className="w-3 h-3" />
                        <span>DB</span>
                      </button>
                    )}

                    <button
                      onClick={onLogout}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-600/70 hover:bg-rose-600 text-white border border-rose-400/40"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>ውጣ</span>
                    </button>
                  </div>
                </div>
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Slim Active Course Bar */}
      <div className="bg-[#410C13]/70 border-t border-white/10 px-3 sm:px-4 py-1.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <BookOpen className="w-4 h-4 text-[#E8C56A] shrink-0" />
            <div className="min-w-0 flex-1">
              {sessions.length > 0 ? (
                <select
                  value={activeSessionId}
                  onChange={(e) => setActiveSessionId(e.target.value)}
                  className="w-full max-w-xs bg-transparent text-white font-semibold outline-none cursor-pointer text-xs truncate"
                  aria-label="ለአቴንዳንስ የተመረጠ ኮርስ"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#58111A] text-white">
                      {s.title} ({s.session_date})
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-amber-300/90 font-semibold text-xs">
                  ኮርስ አልተጨመረም
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenAddCourse}
              className="px-2.5 py-1 bg-[#C59B27] hover:bg-[#E8C56A] text-[#58111A] font-extrabold rounded-lg text-[11px] flex items-center gap-1 transition-all"
              title="ለአቴንዳንስ የሚሰጥ አዲስ ኮርስ ጨምር"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ኮርስ ጨምር</span>
            </button>
            <div className="bg-[#781A28] px-2.5 py-0.5 rounded-lg border border-white/10 flex items-center gap-1.5">
              <span className="text-[10px] text-amber-200 hidden sm:inline">የዛሬ ተገኝተዋል:</span>
              <span className="text-xs sm:text-sm font-bold text-amber-300">{todayCount}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
