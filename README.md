# ደብረ ይባቤ ቅዱስ ያሬድ ቤተ ክርስትያን - ዉሉደ ያሬድ ሰንበት ትምህርት ቤት | የአቴንዳንስ መቆጣጠሪያ

✝️ **ለዉሉደ ያሬድ ሰንበት ትምህርት ቤት የተዘጋጀ መንፈሳዊ፣ የቀጥታ የ QR መታወቂያ እና ገላጭ ስታቲስቲክስ አቴንዳንስ መቆጣጠሪያ ስርዓት**

ይህ ድረ-ገጽ የሰንበት ትምህርት ቤት ተማሪዎችን አቴንዳንስ በዘመናዊ መንገድ ለመከታተል፣ የሚሰጡ ኮርሶችን (ትምህርቶችን) በቀጥታ ለመመዝገብ፣ ልዩ የ QR መታወቂያ ካርዶችን ለማተም፣ በካሜራ ስካን ለማድረግ እና ስታቲስቲክስ ለማመንጨት የተዘጋጀ ነው።

---

## 🌟 ዋና ዋና ገጽታዎች (Key Features)

1. **ልዩ የ QR ኮድ እና የታተመ መታወቂያ (Unique QR & Printed ID Cards):**
   - ለእያንዳንዱ ተማሪ ልዩ የሆነ የ QR ኮድ ይመነጫል።
   - በአንድ ጠቅታ የተማሪውን መታወቂያ ካርድ ወይም የሁሉንም ተማሪዎች ካርዶች በ A4 ወረቀት ላይ ለህትመት (Batch Print) ማዘጋጀት ይቻላል።
   - አስተዳዳሪው በስልክ፣ ታብሌት ወይም ላፕቶፕ ካሜራ በመጠቀም ተማሪዎችን በቀጥታ ስካን ያደርጋል።

2. **Supabase የውሂብ ጎታ (Supabase Free Tier Integration):**
   - ሙሉ በሙሉ ከ Supabase ነፃ አገልግሎት (Free Tier) ጋር በቀጥታ ይገናኛል።
   - ለ Supabase SQL Editor የተዘጋጀ ዝግጁ `supabase/schema.sql` አለው።
   - ያለ Supabaseም ቢሆን በ Offline / Local Storage ሁነታ ያለ ችግር ይሰራል።

3. **የቀጥታ ገላጭ ስታቲስቲክስ (Live Descriptive Statistics):**
   - የእያንዳንዱ ተማሪ የአቴንዳንስ መቶኛ (%)፣ ተከታታይ አቴንዳንስ (Streak) እና የተአማኒነት ደረጃ (Reliability Score)።
   - በክፍል ደረጃ የአቴንዳንስ ንጽጽር ግራፍ እና የአቴንዳንስ ስርጭት (Pie Chart)።
   - አስተዳዳሪው ወደኋላ ተመልሶ የአቴንዳንስ መዝገብን ማስተካከል (Edit Attendance when due) ይችላል።
   - ስታቲስቲክሱን በ Excel/CSV ፋይል ማውረድ ይቻላል።

4. **መታወቂያ ለረሱ ተማሪዎች በእጅ ማጽደቂያ (Manual Approval):**
   - ካርዳቸውን የረሱ ወይም ያላመጡ ተማሪዎችን በሙሉ ስም፣ በክርስትና ስም ወይም በስልክ ፈልጎ በአንድ ጠቅታ ማጽደቅ (ተገኝቷል፣ አርፍዷል፣ ፈቃድ፣ ቀርቷል)።

5. **100% አማርኛ እና መንፈሳዊ ገጽታ (Spiritual & Amharic Interface):**
   - ለሰንበት ትምህርት ቤት አገልግሎት የሚመጥን መንፈሳዊ ቀለማትና ጥቅሶች።
   - የኢትዮጵያ የቀን አቆጣጠር እና የክፍለ-ጊዜዎች መዋቅር።

---

## 🚀 አጠቃቀምና አጀማመር (Quick Start)

### 1. ፓኬጆችን ይጫኑ (Install Dependencies)
```bash
npm install
```

### 2. ድረ-ገጹን ይጀምሩ (Start Dev Server)
```bash
npm run dev
```
ከዚያ በአሳሽዎ (Browser) ውስጥ `http://localhost:3000` ይክፈቱ።

---

## 🗄️ Supabase አሰራር (Supabase Setup)

1. ወደ [Supabase.com](https://supabase.com) ይግቡና ነፃ ፕሮጀክት (New Project) ይፍጠሩ።
2. በግራ በኩል **SQL Editor** የሚለውን ይክፈቱ።
3. በፕሮጀክቱ ውስጥ ያለውን `supabase/schema.sql` ፋይል ሙሉውን ኮፒ አድርገው በ SQL Editor ውስጥ Run ያድርጉ።
4. ከ **Project Settings > API** የፕሮጀክትዎን:
   - **Project URL**
   - **anon public key**
5. በድረ-ገጹ ላይ ከላይ በስተቀኝ **«Supabase ማገናኛ»** የሚለውን ቁልፍ ተጭነው ያስገቡ እና «አስቀምጥ» ይበሉ።

---

## 📂 የፕሮጀክት አቃፊዎች መዋቅር (Project Structure)
```
Attendance-toolkit/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx             # መንፈሳዊ አርዕስት እና ዳሰሳ
│   │   ├── Dashboard.tsx          # ዋና ዳሽቦርድ እና የዛሬ ክፍለ-ጊዜ
│   │   ├── Scanner.tsx            # የቀጥታ የ QR ካሜራ ስካነር
│   │   ├── ManualAttendance.tsx   # መታወቂያ ለረሱ ተማሪዎች መመዝገቢያ
│   │   ├── StudentsManager.tsx    # የተማሪዎች መዝገብ እና ካርድ
│   │   ├── IdCardPrinter.tsx      # ለህትመት ዝግጁ የመታወቂያ ካርዶች
│   │   ├── AttendanceEditor.tsx   # የአቴንዳንስ መዝገብ ማስተካከያ
│   │   ├── DescriptiveStats.tsx   # ስታቲስቲክስ እና ግራፎች
│   │   ├── SessionsManager.tsx    # የክፍለ-ጊዜዎች መቆጣጠሪያ
│   │   └── SupabaseSetupModal.tsx # የ Supabase ማስተካከያ
│   ├── lib/
│   │   ├── ethiopianCalendar.ts   # የኢትዮጵያ ቀንና ሰዓት
│   │   ├── mockData.ts            # የመጀመሪያ ናሙና መረጃዎች
│   │   ├── sound.ts               # የስካን የድምፅ ማረጋገጫ (Chime)
│   │   ├── storage.ts             # የውሂብ መቆጣጠሪያ (Supabase + Local)
│   │   └── supabase.ts            # Supabase Client
│   ├── types/
│   │   └── index.ts               # የዳታ አይነቶች
│   ├── App.tsx                    # ዋና አፕሊኬሽን
│   └── main.tsx
├── supabase/
│   └── schema.sql                 # የ Supabase PostgreSQL ሰንጠረዦች
├── index.html
├── package.json
└── tailwind.config.js
```

