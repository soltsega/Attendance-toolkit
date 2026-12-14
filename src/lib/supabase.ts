import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Configuration storage keys
const SUPABASE_URL_KEY = 'sunday_school_supabase_url';
const SUPABASE_ANON_KEY = 'sunday_school_supabase_anon_key';

export function getStoredSupabaseConfig() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const storedUrl = localStorage.getItem(SUPABASE_URL_KEY) || envUrl;
  const storedKey = localStorage.getItem(SUPABASE_ANON_KEY) || envKey;

  return {
    url: storedUrl.trim(),
    anonKey: storedKey.trim(),
    isEnv: Boolean(envUrl && envKey)
  };
}

export function saveStoredSupabaseConfig(url: string, key: string) {
  localStorage.setItem(SUPABASE_URL_KEY, url.trim());
  localStorage.setItem(SUPABASE_ANON_KEY, key.trim());
}

export function clearStoredSupabaseConfig() {
  localStorage.removeItem(SUPABASE_URL_KEY);
  localStorage.removeItem(SUPABASE_ANON_KEY);
}

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getStoredSupabaseConfig();
  if (!url || !anonKey || url === 'https://your-project.supabase.co') {
    return null;
  }

  if (!clientInstance) {
    try {
      clientInstance = createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true
        }
      });
    } catch (e) {
      console.error('Failed to create Supabase client:', e);
      return null;
    }
  }

  return clientInstance;
}

export function resetSupabaseClient() {
  clientInstance = null;
}

export async function testSupabaseConnection(url: string, key: string): Promise<{ success: boolean; message: string }> {
  try {
    const testClient = createClient(url, key);
    const { error } = await testClient.from('students').select('id').limit(1);
    if (error) {
      if (
        error.code === 'PGRST116' ||
        error.code === 'PGRST205' ||
        error.message.includes('relation "students" does not exist') ||
        error.message.includes("Could not find the table 'public.students'")
      ) {
        return {
          success: false,
          message: 'ከተገናኘ ግን የ "students" ሰንጠረዥ (table) አልተፈጠረም። እባክዎ የቀረበውን የ SQL Schema በ Supabase SQL Editor ውስጥ ያስገቡ።'
        };
      }
      return { success: false, message: `ስህተት ተከስቷል: ${error.message}` };
    }
    return { success: true, message: 'ከ Supabase ጋር በተሳካ ሁኔታ ተገናኝቷል!' };
  } catch (err: any) {
    return { success: false, message: `የግንኙነት ስህተት: ${err.message || err}` };
  }
}

