import React, { useState } from 'react';
import { Database, Copy, Check, ExternalLink, ShieldCheck, X, AlertCircle } from 'lucide-react';
import { 
  getStoredSupabaseConfig, 
  saveStoredSupabaseConfig, 
  clearStoredSupabaseConfig, 
  testSupabaseConnection,
  resetSupabaseClient 
} from '../lib/supabase';

interface SupabaseSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdated: () => void;
}

export const SupabaseSetupModal: React.FC<SupabaseSetupModalProps> = ({
  isOpen,
  onClose,
  onConfigUpdated
}) => {
  const currentConfig = getStoredSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [anonKey, setAnonKey] = useState(currentConfig.anonKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    saveStoredSupabaseConfig(url, anonKey);
    resetSupabaseClient();
    onConfigUpdated();
    onClose();
  };

  const handleTest = async () => {
    if (!url.trim() || !anonKey.trim()) {
      setTestResult({ success: false, message: 'እባክዎ URL እና Anon Key ያስገቡ።' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    const res = await testSupabaseConnection(url.trim(), anonKey.trim());
    setTesting(false);
    setTestResult(res);
  };

  const handleClear = () => {
    clearStoredSupabaseConfig();
    resetSupabaseClient();
    setUrl('');
    setAnonKey('');
    setTestResult(null);
    onConfigUpdated();
  };

  const sqlSampleSnippet = `-- Supabase SQL Editor ውስጥ የሚለጠፍ Schema:
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id_code VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    christian_name VARCHAR(255),
    gender CHAR(1) CHECK (gender IN ('M', 'F')),
    phone VARCHAR(30),
    parent_phone VARCHAR(30),
    grade_group VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.course_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    session_date DATE NOT NULL DEFAULT CURRENT_DATE,
    start_time TIME NOT NULL DEFAULT '09:00:00',
    end_time TIME NOT NULL DEFAULT '11:30:00',
    instructor VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.course_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL,
    check_in_time VARCHAR(20) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT now()
);`;

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(sqlSampleSnippet);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden border border-amber-900/10">
        {/* Header */}
        <div className="bg-[#58111A] text-white p-5 flex justify-between items-center border-b-4 border-[#C59B27]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#E8C56A] text-[#58111A] rounded-xl font-bold">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base md:text-lg">የ Supabase ውሂብ ጎታ ማገናኛ</h3>
              <p className="text-xs text-amber-200">Supabase Cloud Database Configuration</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-[#781A28]">
              <ShieldCheck className="w-4 h-4" />
              <span>የነፃ Supabase መለያ እንዴት ማገናኘት እንደሚቻል፡</span>
            </p>
            <ol className="list-decimal pl-4 space-y-1 text-gray-700">
              <li>ወደ <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-[#781A28] font-bold underline inline-flex items-center gap-0.5">supabase.com <ExternalLink className="w-3 h-3" /></a> ይግቡና አዲስ Free Project ይፍጠሩ።</li>
              <li>የፕሮጀክቱን <strong>Project URL</strong> እና <strong>anon public key</strong> ከ Project Settings &gt; API ኮፒ አድርገው ከታች ያስገቡ።</li>
              <li>የቀረበውን SQL Schema በ Supabase SQL Editor ውስጥ Paste አድርገው Run ያድርጉ።</li>
            </ol>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Supabase Project URL:
            </label>
            <input
              type="text"
              placeholder="https://xxxxxxxx.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28] font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Supabase Anon Public API Key:
            </label>
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm border border-gray-300 rounded-xl outline-none focus:border-[#781A28] font-mono"
            />
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                testResult.success
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {testResult.success ? (
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          {/* Quick SQL Schema Copy Helper */}
          <div className="pt-2">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-gray-700">የ SQL Schema ስክሪፕት (ለ Supabase Editor)</span>
              <button
                type="button"
                onClick={copySqlToClipboard}
                className="text-[11px] text-[#781A28] font-bold flex items-center gap-1 hover:underline"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'ኮፒ ተደርጓል!' : 'SQL ኮፒ አድርግ'}</span>
              </button>
            </div>
            <pre className="p-3 bg-gray-900 text-gray-200 text-[10px] rounded-xl overflow-x-auto max-h-32 font-mono">
              {sqlSampleSnippet}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-gray-50 border-t border-gray-100 flex flex-wrap justify-between items-center gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="text-xs text-rose-600 font-semibold hover:underline"
          >
            አጽዳ (ወደ Local Storage መልስ)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={testing}
              onClick={handleTest}
              className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold hover:bg-gray-100 transition-colors"
            >
              {testing ? 'በመፈተሽ ላይ...' : 'ግንኙነት ፈትን'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-[#781A28] hover:bg-[#58111A] text-white rounded-xl text-xs font-bold shadow"
            >
              አስቀምጥ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

