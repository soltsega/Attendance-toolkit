import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  AlertTriangle,
  KeyRound,
  Mail,
  User,
  Phone,
  Database,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff
} from 'lucide-react';
import { AdminInvite, AdminUser, Student } from '../types';
import {
  completeAdminInviteSetup,
  createSuperAdmin,
  loginAdmin,
  validateInviteToken
} from '../lib/auth';
import { GRADE_GROUPS } from '../lib/mockData';
import { CHURCH_NAME, SUNDAY_SCHOOL_FULL_NAME, SUNDAY_SCHOOL_SHORT_NAME } from '../lib/constants';
import { StudentRegistrationForm } from './StudentRegistrationForm';

interface AdminAuthScreenProps {
  hasSuperAdmin: boolean;
  inviteToken: string | null;
  onClearInviteToken: () => void;
  onAuthenticated: (admin: AdminUser) => void;
  onOpenSupabaseModal: () => void;
  isSupabaseConnected: boolean;
  onPublicRegisterStudent: (student: Partial<Student>) => Promise<Student>;
  studentsCount: number;
}

export const AdminAuthScreen: React.FC<AdminAuthScreenProps> = ({
  hasSuperAdmin,
  inviteToken,
  onClearInviteToken,
  onAuthenticated,
  onOpenSupabaseModal,
  isSupabaseConnected,
  onPublicRegisterStudent,
  studentsCount
}) => {
  const [showStudentSelfRegister, setShowStudentSelfRegister] = useState(false);

  // Invite validation state
  const [checkingInvite, setCheckingInvite] = useState(Boolean(inviteToken));
  const [inviteCheckResult, setInviteCheckResult] = useState<{
    valid: boolean;
    invite?: AdminInvite;
    reason?: string;
  } | null>(null);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Setup fields (used for both Super Admin bootstrap and One-time Invite setup)
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [christianName, setChristianName] = useState('');
  const [phone, setPhone] = useState('');
  const [assignedGrade, setAssignedGrade] = useState('ሁሉንም');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!inviteToken) {
      setCheckingInvite(false);
      setInviteCheckResult(null);
      return;
    }

    let cancelled = false;
    setCheckingInvite(true);
    setErrorMsg(null);

    validateInviteToken(inviteToken).then((res) => {
      if (cancelled) return;
      setInviteCheckResult(res);
      if (res.valid && res.invite) {
        if (res.invite.invited_name) setFullName(res.invite.invited_name);
        if (res.invite.invited_email) setEmail(res.invite.invited_email);
        if (res.invite.assigned_grade) setAssignedGrade(res.invite.assigned_grade);
      }
      setCheckingInvite(false);
    });

    return () => {
      cancelled = true;
    };
  }, [inviteToken]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim() || !loginPassword) {
      setErrorMsg('እባክዎ የተጠቃሚ ስም (ወይም ኢሜይል) እና የይለፍ ቃል ያስገቡ።');
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginAdmin(identifier, loginPassword);
      if (!res.success || !res.admin) {
        setErrorMsg(res.error || 'መግባት አልተቻለም።');
        return;
      }
      onAuthenticated(res.admin);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuperAdminBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !username.trim() || !email.trim() || !password) {
      setErrorMsg('እባክዎ ሁሉንም አስፈላጊ መረጃዎች (*) ይሙሉ።');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('የይለፍ ቃሉ ቢያንስ 6 ፊደላት ወይም ቁጥሮች መሆን አለበት።');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('የይለፍ ቃሎቹ አይመሳሰሉም፤ እባክዎ ደግመው ያረጋግጡ።');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createSuperAdmin({
        full_name: fullName,
        username,
        email,
        christian_name: christianName,
        phone,
        password
      });
      if (!res.success || !res.admin) {
        setErrorMsg(res.error || 'ምዝገባው አልተሳካም።');
        return;
      }
      onAuthenticated(res.admin);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInviteSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteToken) return;
    setErrorMsg(null);

    if (!fullName.trim() || !username.trim() || !email.trim() || !password) {
      setErrorMsg('እባክዎ ሁሉንም አስፈላጊ መረጃዎች (*) ይሙሉ።');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('የይለፍ ቃሉ ቢያንስ 6 ፊደላት ወይም ቁጥሮች መሆን አለበት።');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('የይለፍ ቃሎቹ አይመሳሰሉም፤ እባክዎ ደግመው ያረጋግጡ።');
      return;
    }

    setSubmitting(true);
    try {
      const res = await completeAdminInviteSetup(inviteToken, {
        full_name: fullName,
        username,
        email,
        christian_name: christianName,
        phone,
        assigned_grade: assignedGrade,
        password
      });
      if (!res.success || !res.admin) {
        setErrorMsg(res.error || 'የመለያ ማዋቀሩ አልተሳካም።');
        return;
      }
      onClearInviteToken();
      onAuthenticated(res.admin);
    } finally {
      setSubmitting(false);
    }
  };

  if (showStudentSelfRegister) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] p-4 md:p-8">
        <div className="max-w-4xl mx-auto mb-4 flex justify-between items-center no-print">
          <button
            onClick={() => setShowStudentSelfRegister(false)}
            className="px-4 py-2 bg-white border border-amber-900/20 text-[#781A28] rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-amber-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ወደ አስተዳዳሪ መግቢያ ተመለስ</span>
          </button>
        </div>
        <StudentRegistrationForm
          onRegisterStudent={onPublicRegisterStudent}
          existingCount={studentsCount}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8F6F0] via-[#FBF8F1] to-[#F3EDE0] flex flex-col justify-between">
      {/* Top Bar */}
      <div className="bg-[#410C13] text-amber-200/90 px-4 py-2 text-xs flex justify-between items-center border-b-2 border-[#C59B27]">
        <span className="font-semibold truncate">{SUNDAY_SCHOOL_FULL_NAME}</span>
        <button
          onClick={onOpenSupabaseModal}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all shrink-0 ${
            isSupabaseConnected
              ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
              : 'bg-amber-600/30 text-amber-300 border border-amber-500/40'
          }`}
        >
          <Database className="w-3 h-3" />
          <span>{isSupabaseConnected ? 'Supabase ተገናኝቷል' : 'Supabase ማገናኛ'}</span>
        </button>
      </div>

      {/* Center Auth Card */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-amber-900/15 overflow-hidden">
          {/* Spiritual Card Header */}
          <div className="bg-gradient-to-r from-[#58111A] to-[#781A28] text-white p-6 text-center border-b-4 border-[#C59B27]">
            <img
              src="/logo.png"
              alt={SUNDAY_SCHOOL_SHORT_NAME}
              className="w-16 h-16 rounded-full object-cover mx-auto mb-3 shadow-lg border-2 border-[#E8C56A] bg-white"
            />
            <h1 className="text-lg font-extrabold text-white">{SUNDAY_SCHOOL_SHORT_NAME}</h1>
            <p className="text-xs text-amber-200/90 mt-0.5">{CHURCH_NAME}</p>
          </div>

          <div className="p-6 md:p-7">
            {/* Case 1: Checking One-Time Invite Token */}
            {inviteToken && checkingInvite && (
              <div className="py-10 text-center space-y-3">
                <div className="w-10 h-10 rounded-full border-4 border-[#781A28] border-t-transparent animate-spin mx-auto" />
                <p className="text-xs font-bold text-gray-600">የአንድ ጊዜ የግብዣ ሊንክ በመረጋገጥ ላይ ነው...</p>
              </div>
            )}

            {/* Case 2: Invalid / Used / Expired Invite Token */}
            {inviteToken && !checkingInvite && inviteCheckResult && !inviteCheckResult.valid && (
              <div className="space-y-4 text-center">
                <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <h2 className="text-base font-extrabold text-gray-900">የግብዣ ሊንኩ ልክ አይደለም</h2>
                <p className="text-xs text-rose-700 bg-rose-50 p-3 rounded-xl border border-rose-200 leading-relaxed">
                  {inviteCheckResult.reason}
                </p>
                <p className="text-xs text-gray-500">
                  አዲስ የአንድ ጊዜ መጋበዣ ሊንክ እንዲላክልዎ ዋና አስተዳዳሪውን (Super Admin) ይጠይቁ።
                </p>
                <button
                  onClick={onClearInviteToken}
                  className="w-full py-2.5 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-xs font-bold"
                >
                  ወደ መግቢያ ገጽ ሂድ
                </button>
              </div>
            )}

            {/* Case 3: Valid One-Time Invite -> Finish Admin Setup */}
            {inviteToken && !checkingInvite && inviteCheckResult?.valid && inviteCheckResult.invite && (
              <form onSubmit={handleInviteSetupSubmit} className="space-y-3.5">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">የአንድ ጊዜ የአስተዳዳሪ ግብዣ ተረጋግጧል!</p>
                    <p className="text-[11px] text-emerald-700">
                      የተጠቃሚ ስም፣ ኢሜይል እና የይለፍ ቃልዎን በመሙላት መለያዎን ያጠናቅቁ።
                      {inviteCheckResult.invite.created_by_name && (
                        <> (የጋበዘዎት: <strong>{inviteCheckResult.invite.created_by_name}</strong>)</>
                      )}
                    </p>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">ሙሉ ስም *</label>
                  <input
                    type="text"
                    required
                    placeholder="ምሳሌ፦ መምህር ዳዊት ተስፋዬ"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የተጠቃሚ ስም (Username) *</label>
                    <input
                      type="text"
                      required
                      placeholder="dawit_t"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">ኢሜይል (Email) *</label>
                    <input
                      type="email"
                      required
                      placeholder="dawit@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የክርስትና ስም</label>
                    <input
                      type="text"
                      placeholder="አማራጭ"
                      value={christianName}
                      onChange={(e) => setChristianName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">ስልክ ቁጥር</label>
                    <input
                      type="tel"
                      placeholder="09..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">ኃላፊነት / የክፍል ደረጃ</label>
                  <select
                    value={assignedGrade}
                    onChange={(e) => setAssignedGrade(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28] bg-white font-semibold"
                  >
                    {GRADE_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የይለፍ ቃል *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="ቢያንስ 6 ፊደላት"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የይለፍ ቃል አረጋግጥ *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="ድጋሚ ያስገቡ"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <UserPlus className="w-4 h-4 text-[#E8C56A]" />
                  <span>{submitting ? 'በማጠናቀቅ ላይ...' : 'ምዝገባውን አጠናቅቅ እና ግባ'}</span>
                </button>
              </form>
            )}

            {/* Case 4: No Super Admin exists yet -> Initial Super Admin Bootstrap */}
            {!inviteToken && !hasSuperAdmin && (
              <form onSubmit={handleSuperAdminBootstrap} className="space-y-3.5">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-950 flex items-start gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#781A28] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#781A28]">የዋና አስተዳዳሪ (Super Admin) የመጀመሪያ ማዋቀሪያ</p>
                    <p className="text-[11px] text-amber-900/80 mt-0.5">
                      ይህ መለያ ሌሎች አስተዳዳሪዎችን በአንድ ጊዜ ሊንክ (One-time link) ለመጋበዝና ስርዓቱን ለመምራት ያገለግላል።
                    </p>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">የዋና አስተዳዳሪ ሙሉ ስም *</label>
                  <input
                    type="text"
                    required
                    placeholder="ሙሉ ስም..."
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የተጠቃሚ ስም (Username) *</label>
                    <input
                      type="text"
                      required
                      placeholder="superadmin"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">ኢሜይል (Email) *</label>
                    <input
                      type="email"
                      required
                      placeholder="admin@church.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የክርስትና ስም</label>
                    <input
                      type="text"
                      placeholder="አማራጭ"
                      value={christianName}
                      onChange={(e) => setChristianName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">ስልክ ቁጥር</label>
                    <input
                      type="tel"
                      placeholder="09..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የይለፍ ቃል *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="ቢያንስ 6 ፊደላት"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">የይለፍ ቃል አረጋግጥ *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="ድጋሚ ያስገቡ"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <ShieldCheck className="w-4 h-4 text-[#E8C56A]" />
                  <span>{submitting ? 'በመፍጠር ላይ...' : 'ዋና አስተዳዳሪ ፍጠር እና ግባ'}</span>
                </button>
              </form>
            )}

            {/* Case 5: Standard Login Form */}
            {!inviteToken && hasSuperAdmin && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="text-center">
                  <h2 className="text-base font-extrabold text-gray-900">የአስተዳዳሪ መግቢያ</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    አቴንዳንስ ለመውሰድ በተጠቃሚ ስምዎ ወይም በኢሜይልዎ ይግቡ
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    የተጠቃሚ ስም (Username) ወይም ኢሜይል
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="username ወይም email..."
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">የይለፍ ቃል (Password)</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <LogIn className="w-4 h-4 text-[#E8C56A]" />
                  <span>{submitting ? 'በመግባት ላይ...' : 'ግባ'}</span>
                </button>
              </form>
            )}

            {/* Public Self-Registration Shortcut */}
            {!inviteToken && (
              <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                <p className="text-[11px] text-gray-500 mb-2">አዲስ ተማሪ ወይም ወላጅ ነዎት?</p>
                <button
                  type="button"
                  onClick={() => setShowStudentSelfRegister(true)}
                  className="w-full py-2.5 bg-amber-50 hover:bg-amber-100 text-[#781A28] border border-amber-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>የአዲስ ተማሪ ምዝገባ ቅጽ ክፈት</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-3 text-[11px] text-gray-500">
        {SUNDAY_SCHOOL_FULL_NAME} • የአስተዳዳሪዎች መቆጣጠሪያ
      </div>
    </div>
  );
};
