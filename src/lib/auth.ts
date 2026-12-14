import { AdminInvite, AdminUser } from '../types';
import { getSupabaseClient } from './supabase';

const AUTH_STORAGE_KEYS = {
  ADMINS: 'wulude_yared_admins',
  INVITES: 'wulude_yared_admin_invites',
  CURRENT_SESSION: 'wulude_yared_current_admin_id'
};

function getLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error saving auth data to localStorage:', e);
  }
}

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function generateInviteToken(): string {
  const bytes = new Uint8Array(24);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Pure JS SHA-256 fallback when crypto.subtle is unavailable (e.g. non-HTTPS LAN)
function fallbackSha256(str: string): string {
  const utf8 = unescape(encodeURIComponent(str));
  const bytes: number[] = [];
  for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i));

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push((bitLen / Math.pow(2, i * 8)) & 0xff);

  for (let i = 0; i < bytes.length; i += 64) {
    const W = new Array<number>(64);
    for (let t = 0; t < 16; t++) {
      W[t] = (bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) | (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3];
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
      const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }

  return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

export async function hashPassword(password: string): Promise<string> {
  const salted = `wulude-yared-ss::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const data = new TextEncoder().encode(salted);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return fallbackSha256(salted);
    }
  }
  return fallbackSha256(salted);
}

// -------------------------------------------------------------
// Session Helpers
// -------------------------------------------------------------
export function getSavedAdminId(): string | null {
  return localStorage.getItem(AUTH_STORAGE_KEYS.CURRENT_SESSION);
}

export function saveAdminSession(adminId: string) {
  localStorage.setItem(AUTH_STORAGE_KEYS.CURRENT_SESSION, adminId);
}

export function clearAdminSession() {
  localStorage.removeItem(AUTH_STORAGE_KEYS.CURRENT_SESSION);
}

// -------------------------------------------------------------
// Admins API
// -------------------------------------------------------------
export async function fetchAdmins(): Promise<AdminUser[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .order('created_at', { ascending: true });
      if (!error && data) {
        setLocal(AUTH_STORAGE_KEYS.ADMINS, data);
        return data as AdminUser[];
      }
    } catch (e) {
      console.warn('Falling back to local storage for admins:', e);
    }
  }
  return getLocal<AdminUser[]>(AUTH_STORAGE_KEYS.ADMINS, []);
}

export async function createSuperAdmin(input: {
  full_name: string;
  username: string;
  email: string;
  phone?: string;
  christian_name?: string;
  password: string;
}): Promise<{ success: boolean; admin?: AdminUser; error?: string }> {
  const admins = await fetchAdmins();
  if (admins.some((a) => a.role === 'super_admin')) {
    return { success: false, error: 'ዋና አስተዳዳሪ (Super Admin) ቀድሞ ተመዝግቧል። እባክዎ ይግቡ።' };
  }

  const normalizedUsername = input.username.trim().toLowerCase();
  const normalizedEmail = input.email.trim().toLowerCase();

  const password_hash = await hashPassword(input.password);
  const newAdmin: AdminUser = {
    id: generateUUID(),
    username: normalizedUsername,
    email: normalizedEmail,
    full_name: input.full_name.trim(),
    christian_name: input.christian_name?.trim() || '',
    phone: input.phone?.trim() || '',
    assigned_grade: 'ሁሉንም',
    role: 'super_admin',
    password_hash,
    is_active: true,
    created_at: new Date().toISOString(),
    last_login_at: new Date().toISOString()
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('admins')
      .insert([newAdmin])
      .select()
      .single();
    if (error) {
      if (error.code === 'PGRST205' || error.message.includes('public.admins')) {
        return {
          success: false,
          error: 'የ "admins" ሰንጠረዥ በ Supabase ውስጥ አልተፈጠረም። እባክዎ የ supabase/schema.sql ኮድ በ Supabase SQL Editor ውስጥ ያስኪዱ።'
        };
      }
      return { success: false, error: `ምዝገባው አልተሳካም: ${error.message}` };
    }
    Object.assign(newAdmin, data);
  }

  const updated = [...admins, newAdmin];
  setLocal(AUTH_STORAGE_KEYS.ADMINS, updated);
  saveAdminSession(newAdmin.id);
  return { success: true, admin: newAdmin };
}

export async function loginAdmin(
  identifier: string,
  password: string
): Promise<{ success: boolean; admin?: AdminUser; error?: string }> {
  const cleanId = identifier.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const admins = await fetchAdmins();

  const found = admins.find(
    (a) =>
      a.username.toLowerCase() === cleanId ||
      a.email.toLowerCase() === cleanId
  );

  if (!found) {
    return { success: false, error: 'የተጠቃሚ ስም ወይም ኢሜይል አልተገኘም።' };
  }

  if (!found.is_active) {
    return { success: false, error: 'ይህ የአስተዳዳሪ መለያ በዋና አስተዳዳሪ ታግዷል።' };
  }

  if (found.password_hash !== passwordHash) {
    return { success: false, error: 'የይለፍ ቃሉ ትክክል አይደለም።' };
  }

  const updatedAdmin: AdminUser = {
    ...found,
    last_login_at: new Date().toISOString()
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase
      .from('admins')
      .update({ last_login_at: updatedAdmin.last_login_at })
      .eq('id', found.id);
  }

  setLocal(
    AUTH_STORAGE_KEYS.ADMINS,
    admins.map((a) => (a.id === found.id ? updatedAdmin : a))
  );
  saveAdminSession(updatedAdmin.id);
  return { success: true, admin: updatedAdmin };
}

export async function toggleAdminActive(adminId: string, isActive: boolean): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from('admins')
      .update({ is_active: isActive })
      .eq('id', adminId);
    if (error) console.warn('Toggle admin active error:', error.message);
  }
  const admins = getLocal<AdminUser[]>(AUTH_STORAGE_KEYS.ADMINS, []);
  setLocal(
    AUTH_STORAGE_KEYS.ADMINS,
    admins.map((a) => (a.id === adminId ? { ...a, is_active: isActive } : a))
  );
}

export async function deleteAdminUser(adminId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('admins').delete().eq('id', adminId);
    if (error) console.warn('Delete admin error:', error.message);
  }
  const admins = getLocal<AdminUser[]>(AUTH_STORAGE_KEYS.ADMINS, []);
  setLocal(
    AUTH_STORAGE_KEYS.ADMINS,
    admins.filter((a) => a.id !== adminId)
  );
}

// -------------------------------------------------------------
// One-Time Invites API
// -------------------------------------------------------------
export async function fetchInvites(): Promise<AdminInvite[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('admin_invites')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        setLocal(AUTH_STORAGE_KEYS.INVITES, data);
        return data as AdminInvite[];
      }
    } catch (e) {
      console.warn('Falling back to local storage for invites:', e);
    }
  }
  return getLocal<AdminInvite[]>(AUTH_STORAGE_KEYS.INVITES, []);
}

export async function createAdminInvite(input: {
  invited_name?: string;
  invited_email?: string;
  assigned_grade: string;
  expiresInHours: number;
  createdBy: AdminUser;
}): Promise<{ success: boolean; invite?: AdminInvite; error?: string }> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + input.expiresInHours * 60 * 60 * 1000);

  const newInvite: AdminInvite = {
    id: generateUUID(),
    token: generateInviteToken(),
    invited_name: input.invited_name?.trim() || '',
    invited_email: input.invited_email?.trim().toLowerCase() || '',
    assigned_grade: input.assigned_grade || 'ሁሉንም',
    role: 'admin',
    created_by: input.createdBy.id,
    created_by_name: input.createdBy.full_name,
    is_used: false,
    expires_at: expiresAt.toISOString(),
    created_at: now.toISOString()
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('admin_invites')
      .insert([newInvite])
      .select()
      .single();
    if (error) {
      return { success: false, error: `የግብዣ ሊንክ መፍጠር አልተቻለም: ${error.message}` };
    }
    Object.assign(newInvite, data);
  }

  const invites = getLocal<AdminInvite[]>(AUTH_STORAGE_KEYS.INVITES, []);
  setLocal(AUTH_STORAGE_KEYS.INVITES, [newInvite, ...invites]);
  return { success: true, invite: newInvite };
}

export async function validateInviteToken(
  token: string
): Promise<{ valid: boolean; invite?: AdminInvite; reason?: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    return { valid: false, reason: 'የግብዣ ኮዱ ትክክል አይደለም።' };
  }

  const supabase = getSupabaseClient();
  let invite: AdminInvite | undefined;

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('admin_invites')
        .select('*')
        .eq('token', cleanToken)
        .maybeSingle();
      if (!error && data) {
        invite = data as AdminInvite;
      }
    } catch (e) {
      console.warn('Error fetching invite from Supabase:', e);
    }
  }

  if (!invite) {
    const localInvites = getLocal<AdminInvite[]>(AUTH_STORAGE_KEYS.INVITES, []);
    invite = localInvites.find((inv) => inv.token === cleanToken);
  }

  if (!invite) {
    return { valid: false, reason: 'ይህ የግብዣ ሊንክ በሲስተሙ ውስጥ አልተገኘም ወይም ተሰርዟል።' };
  }

  if (invite.is_used) {
    return { valid: false, reason: 'ይህ የአንድ ጊዜ የግብዣ ሊንክ ቀደም ሲል ጥቅም ላይ ውሏል።' };
  }

  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return { valid: false, reason: 'የዚህ የግብዣ ሊንክ የአገልግሎት ጊዜ አልፎበታል።' };
  }

  return { valid: true, invite };
}

export async function completeAdminInviteSetup(
  token: string,
  details: {
    full_name: string;
    username: string;
    email: string;
    christian_name?: string;
    phone?: string;
    assigned_grade: string;
    password: string;
  }
): Promise<{ success: boolean; admin?: AdminUser; error?: string }> {
  const check = await validateInviteToken(token);
  if (!check.valid || !check.invite) {
    return { success: false, error: check.reason || 'የግብዣ ሊንኩ ትክክል አይደለም።' };
  }

  const normalizedUsername = details.username.trim().toLowerCase();
  const normalizedEmail = details.email.trim().toLowerCase();

  const existingAdmins = await fetchAdmins();
  if (existingAdmins.some((a) => a.username.toLowerCase() === normalizedUsername)) {
    return { success: false, error: 'ይህ የተጠቃሚ ስም (Username) ቀድሞ ተይዟል፤ ሌላ ይምረጡ።' };
  }
  if (existingAdmins.some((a) => a.email.toLowerCase() === normalizedEmail)) {
    return { success: false, error: 'ይህ ኢሜይል ቀድሞ ተመዝግቧል።' };
  }

  const password_hash = await hashPassword(details.password);
  const now = new Date().toISOString();

  const newAdmin: AdminUser = {
    id: generateUUID(),
    username: normalizedUsername,
    email: normalizedEmail,
    full_name: details.full_name.trim(),
    christian_name: details.christian_name?.trim() || '',
    phone: details.phone?.trim() || '',
    assigned_grade: details.assigned_grade || check.invite.assigned_grade || 'ሁሉንም',
    role: 'admin',
    password_hash,
    is_active: true,
    created_at: now,
    last_login_at: now
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    // 1. Insert the new admin
    const { data: insertedAdmin, error: insertError } = await supabase
      .from('admins')
      .insert([newAdmin])
      .select()
      .single();

    if (insertError) {
      return { success: false, error: `ምዝገባው አልተሳካም: ${insertError.message}` };
    }
    if (insertedAdmin) {
      Object.assign(newAdmin, insertedAdmin);
    }

    // 2. Atomically mark the one-time invite as used (only if still unused)
    const { data: updatedInvite, error: inviteError } = await supabase
      .from('admin_invites')
      .update({
        is_used: true,
        used_at: now,
        used_by_admin_id: newAdmin.id
      })
      .eq('id', check.invite.id)
      .eq('is_used', false)
      .select()
      .maybeSingle();

    if (inviteError || !updatedInvite) {
      // Roll back created admin if invite was raced
      await supabase.from('admins').delete().eq('id', newAdmin.id);
      return { success: false, error: 'ይህ የአንድ ጊዜ ሊንክ ቀደም ሲል ጥቅም ላይ ውሏል።' };
    }
  }

  // Update local cache
  setLocal(AUTH_STORAGE_KEYS.ADMINS, [...existingAdmins, newAdmin]);
  const localInvites = getLocal<AdminInvite[]>(AUTH_STORAGE_KEYS.INVITES, []);
  setLocal(
    AUTH_STORAGE_KEYS.INVITES,
    localInvites.map((inv) =>
      inv.id === check.invite!.id
        ? { ...inv, is_used: true, used_at: now, used_by_admin_id: newAdmin.id }
        : inv
    )
  );

  saveAdminSession(newAdmin.id);
  return { success: true, admin: newAdmin };
}

export async function revokeAdminInvite(inviteId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('admin_invites').delete().eq('id', inviteId);
    if (error) console.warn('Revoke invite error:', error.message);
  }
  const invites = getLocal<AdminInvite[]>(AUTH_STORAGE_KEYS.INVITES, []);
  setLocal(
    AUTH_STORAGE_KEYS.INVITES,
    invites.filter((i) => i.id !== inviteId)
  );
}
