-- ========================================================
-- ደብረ ይባቤ ቅዱስ ያሬድ ቤተ ክርስትያን - ዉሉደ ያሬድ ሰንበት ትምህርት ቤት
-- የተማሪዎች አቴንዳንስ መቆጣጠሪያ - Database Schema (Supabase)
-- ========================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Students Table (የተማሪዎች ሰንጠረዥ)
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id_code VARCHAR(50) UNIQUE NOT NULL, -- Unique code encoded in QR (e.g. 'SS-2024-001')
    full_name VARCHAR(255) NOT NULL,
    christian_name VARCHAR(255),                 -- የክርስትና ስም
    gender CHAR(1) CHECK (gender IN ('M', 'F')), -- 'M' = ወንድ, 'F' = ሴት
    phone VARCHAR(30),
    parent_phone VARCHAR(30),
    grade_group VARCHAR(100) NOT NULL,          -- e.g., 'ሕፃናት', 'አዳጊዎች', 'መካከለኛ', 'ወጣቶች'
    photo_url TEXT,
    avatar_color VARCHAR(20) DEFAULT '#781A28',
    is_active BOOLEAN DEFAULT TRUE,
    registered_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Course Sessions Table (የትምህርት ክፍለ-ጊዜዎች ሰንጠረዥ)
CREATE TABLE IF NOT EXISTS public.course_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,                -- e.g. 'የነገረ መለኮት መግቢያ'
    course_code VARCHAR(50),
    session_date DATE NOT NULL DEFAULT CURRENT_DATE,
    ethiopian_date VARCHAR(100),                -- e.g. 'ኅዳር 08 ቀን 2017'
    start_time TIME NOT NULL DEFAULT '09:00:00',
    end_time TIME NOT NULL DEFAULT '11:30:00',
    instructor VARCHAR(255) NOT NULL,           -- የመምህሩ ስም
    grade_group VARCHAR(100) DEFAULT 'ሁሉንም',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'scheduled')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Attendance Records Table (የአቴንዳንስ ምዝገባ ሰንጠረዥ)
CREATE TABLE IF NOT EXISTS public.attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.course_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late', 'permission')),
    marked_via VARCHAR(20) NOT NULL DEFAULT 'qr_scan' CHECK (marked_via IN ('qr_scan', 'manual')),
    check_in_time VARCHAR(20) NOT NULL,         -- e.g. '09:15:32'
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    notes TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    marked_by VARCHAR(100) DEFAULT 'አስተዳዳሪ',
    CONSTRAINT unique_session_student UNIQUE (session_id, student_id)
);

-- 5. Create Admins Table (የአስተዳዳሪዎች ሰንጠረዥ - Super Admin & Admins)
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    christian_name VARCHAR(255),
    phone VARCHAR(30),
    assigned_grade VARCHAR(100) DEFAULT 'ሁሉንም',
    role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
    password_hash TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    last_login_at TIMESTAMP WITH TIME ZONE
);

-- 6. Create One-Time Admin Invites Table (የአንድ ጊዜ የአስተዳዳሪ መጋበዣ ሊንኮች)
CREATE TABLE IF NOT EXISTS public.admin_invites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    token VARCHAR(128) UNIQUE NOT NULL,
    invited_name VARCHAR(255),
    invited_email VARCHAR(255),
    assigned_grade VARCHAR(100) DEFAULT 'ሁሉንም',
    role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
    created_by UUID REFERENCES public.admins(id) ON DELETE SET NULL,
    created_by_name VARCHAR(255),
    is_used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP WITH TIME ZONE,
    used_by_admin_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Indexes for fast queries & analytics
CREATE INDEX IF NOT EXISTS idx_students_id_code ON public.students(student_id_code);
CREATE INDEX IF NOT EXISTS idx_students_grade ON public.students(grade_group);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON public.course_sessions(session_date);
CREATE INDEX IF NOT EXISTS idx_attendance_session ON public.attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON public.attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON public.attendance_records(status);
CREATE INDEX IF NOT EXISTS idx_admins_username ON public.admins(username);
CREATE INDEX IF NOT EXISTS idx_admins_email ON public.admins(email);
CREATE INDEX IF NOT EXISTS idx_admin_invites_token ON public.admin_invites(token);

-- 8. Table Grants & Row Level Security (RLS) Settings
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.students TO anon, authenticated;
GRANT ALL ON TABLE public.course_sessions TO anon, authenticated;
GRANT ALL ON TABLE public.attendance_records TO anon, authenticated;
GRANT ALL ON TABLE public.admins TO anon, authenticated;
GRANT ALL ON TABLE public.admin_invites TO anon, authenticated;

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_invites ENABLE ROW LEVEL SECURITY;

-- Allow public read & write access for Sunday School app users/admins
DROP POLICY IF EXISTS "Allow public read access to students" ON public.students;
DROP POLICY IF EXISTS "Allow public insert/update to students" ON public.students;
CREATE POLICY "Allow public insert/update to students" ON public.students FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to sessions" ON public.course_sessions;
DROP POLICY IF EXISTS "Allow public insert/update to sessions" ON public.course_sessions;
CREATE POLICY "Allow public insert/update to sessions" ON public.course_sessions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to attendance" ON public.attendance_records;
DROP POLICY IF EXISTS "Allow public insert/update to attendance" ON public.attendance_records;
CREATE POLICY "Allow public insert/update to attendance" ON public.attendance_records FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public access to admins" ON public.admins;
CREATE POLICY "Allow public access to admins" ON public.admins FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public access to admin_invites" ON public.admin_invites;
CREATE POLICY "Allow public access to admin_invites" ON public.admin_invites FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 9. Realtime Enablement (Optional for instant live sync)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance_records;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.course_sessions;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.students;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.admins;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.admin_invites;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 10. Seed Sample Data (የመጀመሪያ ናሙና መረጃዎች)
INSERT INTO public.students (student_id_code, full_name, christian_name, gender, phone, parent_phone, grade_group, avatar_color) VALUES
('SS-2024-001', 'ዮናታን ተክሌ', 'ወልደ ማርያም', 'M', '0911223344', '0911001122', '፲፪ኛ ክፍል', '#781A28'),
('SS-2024-002', 'ሰላማዊት አበበ', 'ወለተ ዮሐንስ', 'F', '0922334455', '0922112233', '፲፩ኛ ክፍል', '#8D1E2D'),
('SS-2024-003', 'በረከት አስፋው', 'ገብረ መስቀል', 'M', '0933445566', '0933223344', '፲ኛ ክፍል', '#1E40AF'),
('SS-2024-004', 'ማርታ ኃይሉ', 'ወለተ ጊዮርጊስ', 'F', '0944556677', '0944334455', '፱ኛ ክፍል', '#065F46'),
('SS-2024-005', 'ዳንኤል ከበደ', 'ተክለ ሃይማኖት', 'M', '0955667788', '0955445566', '፰ኛ ክፍል', '#92400E'),
('SS-2024-006', 'ሩት ታደሰ', 'ወለተ ኪዳን', 'F', '0966778899', '0966556677', '፯ኛ ክፍል', '#7C2D12'),
('SS-2024-007', 'ሳሙኤል በቀለ', 'ኃይለ ሚካኤል', 'M', '0977889900', '0977667788', '፬ኛ ክፍል', '#1F2937'),
('SS-2024-008', 'ኤልሳቤጥ ግርማ', 'አመተ ማርያም', 'F', '0988990011', '0988778899', '፫ኛ ክፍል', '#4C1D95')
ON CONFLICT (student_id_code) DO NOTHING;

-- Refresh PostgREST schema cache immediately
NOTIFY pgrst, 'reload schema';
