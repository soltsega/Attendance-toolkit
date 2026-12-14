import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Link2,
  Copy,
  Check,
  Trash2,
  UserCheck,
  UserX,
  Clock,
  Users,
  Plus,
  Mail,
  Phone,
  AlertCircle
} from 'lucide-react';
import { AdminInvite, AdminUser } from '../types';
import {
  createAdminInvite,
  deleteAdminUser,
  fetchAdmins,
  fetchInvites,
  revokeAdminInvite,
  toggleAdminActive
} from '../lib/auth';
import { GRADE_GROUPS } from '../lib/mockData';

interface AdminManagementProps {
  currentAdmin: AdminUser;
}

export const AdminManagement: React.FC<AdminManagementProps> = ({ currentAdmin }) => {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [invites, setInvites] = useState<AdminInvite[]>([]);
  const [loading, setLoading] = useState(true);

  // Invite form state
  const [invitedName, setInvitedName] = useState('');
  const [invitedEmail, setInvitedEmail] = useState('');
  const [assignedGrade, setAssignedGrade] = useState('ሁሉንም');
  const [expiresInHours, setExpiresInHours] = useState<number>(72); // 3 days default
  const [creating, setCreating] = useState(false);
  const [latestGeneratedLink, setLatestGeneratedLink] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [a, i] = await Promise.all([fetchAdmins(), fetchInvites()]);
    setAdmins(a);
    setInvites(i);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const buildInviteUrl = (token: string) => {
    const base = typeof window !== 'undefined' ? window.location.origin : '';
    return `${base}/?invite=${token}`;
  };

  const handleCopy = (text: string, idKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setCreating(true);
    try {
      const res = await createAdminInvite({
        invited_name: invitedName,
        invited_email: invitedEmail,
        assigned_grade: assignedGrade,
        expiresInHours,
        createdBy: currentAdmin
      });
      if (!res.success || !res.invite) {
        setErrorMsg(res.error || 'የግብዣ ሊንክ መፍጠር አልተቻለም።');
        return;
      }

      const url = buildInviteUrl(res.invite.token);
      setLatestGeneratedLink(url);
      setInvites((prev) => [res.invite!, ...prev]);
      setInvitedName('');
      setInvitedEmail('');
    } finally {
      setCreating(false);
    }
  };

  const handleRevokeInvite = async (invite: AdminInvite) => {
    if (!confirm('ይህን የግብዣ ሊንክ መሰረዝ ይፈልጋሉ?')) return;
    await revokeAdminInvite(invite.id);
    setInvites((prev) => prev.filter((i) => i.id !== invite.id));
  };

  const handleToggleActive = async (admin: AdminUser) => {
    if (admin.role === 'super_admin') return;
    const nextState = !admin.is_active;
    await toggleAdminActive(admin.id, nextState);
    setAdmins((prev) =>
      prev.map((a) => (a.id === admin.id ? { ...a, is_active: nextState } : a))
    );
  };

  const handleDeleteAdmin = async (admin: AdminUser) => {
    if (admin.role === 'super_admin') return;
    if (!confirm(`እርግጠኛ ነዎት አስተዳዳሪ «${admin.full_name}»ን ከስርዓቱ መሰረዝ ይፈልጋሉ?`)) return;
    await deleteAdminUser(admin.id);
    setAdmins((prev) => prev.filter((a) => a.id !== admin.id));
  };

  if (currentAdmin.role !== 'super_admin') {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl p-8 text-center border border-rose-200">
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto mb-2" />
        <h3 className="font-bold text-gray-900">ይህ ገጽ ለዋና አስተዳዳሪ (Super Admin) ብቻ የተፈቀደ ነው</h3>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-[#58111A] text-[#E8C56A]">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              የዋና አስተዳዳሪ (Super Admin) መቆጣጠሪያ
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            አስተዳዳሪዎችን በአንድ ጊዜ ሊንክ (One-Time Link) ይጋብዙ
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            ለአዳዲስ አስተዳዳሪዎች የአንድ ጊዜ መጋበዣ ሊንክ ይፍጠሩና ይላኩላቸው፤ ሊንኩን ከፍተው የተጠቃሚ ስም፣ ኢሜይል እና መረጃቸውን ሲሞሉ ወዲያውኑ ያገለግላል።
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-[#F8F4EB] px-4 py-2 rounded-xl border border-amber-900/15 text-center">
            <span className="text-[11px] text-gray-500 block">ጠቅላላ አስተዳዳሪዎች</span>
            <span className="text-lg font-extrabold text-[#781A28]">{admins.length}</span>
          </div>
        </div>
      </div>

      {/* Create One-Time Invite Card */}
      <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border-2 border-[#C59B27]/35 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
          <div className="p-2 bg-[#58111A] text-[#E8C56A] rounded-xl">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-gray-900">
              አዲስ የአንድ ጊዜ የአስተዳዳሪ መጋበዣ ሊንክ ፍጠር
            </h3>
            <p className="text-xs text-gray-500">
              ሊንኩ ለአንድ ሰው ለአንድ ጊዜ ብቻ ይሰራል (ምዝገባው እንደተጠናቀቀ ወዲያውኑ ያልቃል)
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleCreateInvite} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              የተጋባዡ ስም (አማራጭ)
            </label>
            <input
              type="text"
              placeholder="ምሳሌ፡ መምህር ዳዊት"
              value={invitedName}
              onChange={(e) => setInvitedName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl outline-none focus:bg-white focus:border-[#781A28]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              ኢሜይል (አማራጭ)
            </label>
            <input
              type="email"
              placeholder="email@example.com"
              value={invitedEmail}
              onChange={(e) => setInvitedEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl outline-none focus:bg-white focus:border-[#781A28]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              ኃላፊነት / ክፍል ደረጃ
            </label>
            <select
              value={assignedGrade}
              onChange={(e) => setAssignedGrade(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl outline-none focus:bg-white focus:border-[#781A28] font-semibold"
            >
              {GRADE_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              የሊንኩ የአገልግሎት ጊዜ
            </label>
            <select
              value={expiresInHours}
              onChange={(e) => setExpiresInHours(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl outline-none focus:bg-white focus:border-[#781A28]"
            >
              <option value={24}>24 ሰዓት (1 ቀን)</option>
              <option value={72}>3 ቀናት (72 ሰዓት)</option>
              <option value={168}>7 ቀናት (1 ሳምንት)</option>
            </select>
          </div>

          <div className="md:col-span-4 flex justify-end pt-1">
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2.5 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-xs md:text-sm font-bold shadow flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4 text-[#E8C56A]" />
              <span>{creating ? 'ሊንኩ በመፈጠር ላይ...' : 'የአንድ ጊዜ የግብዣ ሊንክ ፍጠር'}</span>
            </button>
          </div>
        </form>

        {/* Newly Generated Link Box */}
        {latestGeneratedLink && (
          <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-emerald-900">
                ✅ የአንድ ጊዜ መጋበዣ ሊንክ ተዘጋጅቷል! ይህን ሊንክ ኮፒ አድርገው ለአስተዳዳሪው ይላኩት፦
              </span>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                readOnly
                value={latestGeneratedLink}
                className="flex-1 px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-mono text-gray-800 outline-none"
              />
              <button
                type="button"
                onClick={() => handleCopy(latestGeneratedLink, 'latest')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shrink-0"
              >
                {copiedId === 'latest' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === 'latest' ? 'ኮፒ ተደርጓል!' : 'ሊንኩን ቅዳ'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Admins Roster Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-900/10 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-[#FDFBF7] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#781A28]" />
            <h3 className="font-bold text-gray-900 text-sm md:text-base">
              የተመዘገቡ አስተዳዳሪዎች ({admins.length})
            </h3>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-center text-xs text-gray-500">በመጫን ላይ...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-[#F8F4EB] text-gray-700 font-bold border-b">
                <tr>
                  <th className="p-3">ሙሉ ስም</th>
                  <th className="p-3">የተጠቃሚ ስም</th>
                  <th className="p-3">ኢሜይል & ስልክ</th>
                  <th className="p-3">ኃላፊነት (ክፍል)</th>
                  <th className="p-3">ሚና (Role)</th>
                  <th className="p-3">ሁኔታ</th>
                  <th className="p-3 text-right">እርምጃ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-amber-50/30">
                    <td className="p-3 font-bold text-gray-900">
                      {admin.full_name}
                      {admin.christian_name && (
                        <span className="block text-[11px] font-normal text-[#781A28]">
                          {admin.christian_name}
                        </span>
                      )}
                    </td>
                    <td className="p-3 font-mono text-gray-700">@{admin.username}</td>
                    <td className="p-3 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-gray-400" />
                        {admin.email}
                      </span>
                      {admin.phone && (
                        <span className="flex items-center gap-1 font-mono text-[11px] text-gray-500 mt-0.5">
                          <Phone className="w-3 h-3 text-gray-400" />
                          {admin.phone}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-gray-700">{admin.assigned_grade}</td>
                    <td className="p-3">
                      {admin.role === 'super_admin' ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#58111A] text-[#E8C56A]">
                          ዋና አስተዳዳሪ
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          አስተዳዳሪ
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      {admin.is_active ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          ንቁ (Active)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                          የታገደ
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      {admin.role !== 'super_admin' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleActive(admin)}
                            className={`p-1.5 rounded-lg border text-xs ${
                              admin.is_active
                                ? 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
                                : 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                            }`}
                            title={admin.is_active ? 'አግድ' : 'መልሰህ አንቃ'}
                          >
                            {admin.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => handleDeleteAdmin(admin)}
                            className="p-1.5 text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg"
                            title="ሰርዝ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-gray-400">ዋና መለያ</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invites History Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-900/10 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-[#FDFBF7] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#781A28]" />
            <h3 className="font-bold text-gray-900 text-sm md:text-base">
              የተላኩ የአንድ ጊዜ የግብዣ ሊንኮች ({invites.length})
            </h3>
          </div>
        </div>

        {invites.length === 0 ? (
          <p className="p-6 text-center text-xs text-gray-400">እስካሁን የተፈጠረ የግብዣ ሊንክ የለም።</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-[#F8F4EB] text-gray-700 font-bold border-b">
                <tr>
                  <th className="p-3">ተጋባዥ / ማስታወሻ</th>
                  <th className="p-3">ክፍል ደረጃ</th>
                  <th className="p-3">ሁኔታ</th>
                  <th className="p-3">የሚያበቃበት ቀን</th>
                  <th className="p-3 text-right">ሊንክ / እርምጃ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invites.map((inv) => {
                  const isExpired = !inv.is_used && new Date(inv.expires_at).getTime() < Date.now();
                  const inviteUrl = buildInviteUrl(inv.token);
                  return (
                    <tr key={inv.id} className="hover:bg-amber-50/20">
                      <td className="p-3">
                        <span className="font-bold text-gray-900">
                          {inv.invited_name || 'ስም ያልተገለጸ ተጋባዥ'}
                        </span>
                        {inv.invited_email && (
                          <span className="block text-[11px] text-gray-500">{inv.invited_email}</span>
                        )}
                      </td>
                      <td className="p-3 text-gray-700">{inv.assigned_grade}</td>
                      <td className="p-3">
                        {inv.is_used ? (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            ጥቅም ላይ ውሏል ✓
                          </span>
                        ) : isExpired ? (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-200 text-gray-700">
                            ጊዜው አልፏል
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                            አልተጠቀመም (ዝግጁ)
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-mono text-xs text-gray-500">
                        {new Date(inv.expires_at).toLocaleString()}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {!inv.is_used && !isExpired && (
                            <button
                              onClick={() => handleCopy(inviteUrl, inv.id)}
                              className="px-2.5 py-1 bg-amber-50 text-[#781A28] border border-amber-200 hover:bg-amber-100 rounded-lg text-xs font-bold flex items-center gap-1"
                            >
                              {copiedId === inv.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedId === inv.id ? 'ተቀድቷል' : 'ቅዳ'}</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleRevokeInvite(inv)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                            title="ሰርዝ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
