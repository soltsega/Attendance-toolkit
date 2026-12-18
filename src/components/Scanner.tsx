import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  CameraOff, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  User, 
  Volume2, 
  VolumeX, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Search,
  BookOpen,
  Plus,
  Trash2
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { Student, AttendanceRecord, CourseSession, AttendanceStatus } from '../types';
import { playSuccessChime, playWarningBeep } from '../lib/sound';
import { getCurrentTimeString, formatAmharicTime } from '../lib/ethiopianCalendar';
import { CourseFormFields } from './CourseQuickAdd';
import { ConfirmRemoveAttendanceModal } from './ConfirmRemoveAttendanceModal';
import { getEligibleStudentsForSession, isStudentEligibleForSession } from '../lib/storage';

interface ScannerProps {
  activeSession: CourseSession | undefined;
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  onRecordAttendance: (studentId: string, status: AttendanceStatus, notes?: string) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onNavigateToManual: () => void;
  onSaveSession: (session: Partial<CourseSession>) => Promise<void>;
  onOpenAddCourse: () => void;
}

export const Scanner: React.FC<ScannerProps> = ({
  activeSession,
  students,
  attendanceRecords,
  onRecordAttendance,
  onDeleteRecord,
  onNavigateToManual,
  onSaveSession,
  onOpenAddCourse
}) => {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [lastScannedStudent, setLastScannedStudent] = useState<Student | null>(null);
  const [lastScanStatus, setLastScanStatus] = useState<AttendanceStatus>('present');
  const [lastScanTime, setLastScanTime] = useState<string>('');
  const [isDuplicate, setIsDuplicate] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [manualCodeInput, setManualCodeInput] = useState<string>('');
  const [availableCameras, setAvailableCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [pendingDelete, setPendingDelete] = useState<{
    student: Student;
    record: AttendanceRecord;
  } | null>(null);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const isProcessingRef = useRef<boolean>(false);

  // Filter eligible students and attendance for the current active session
  const eligibleStudents = activeSession
    ? getEligibleStudentsForSession(students, activeSession)
    : [];
  const sessionAttendance = attendanceRecords.filter(
    (r) => r.session_id === activeSession?.id
  );
  const checkedInAttendance = sessionAttendance.filter((r) => r.status !== 'absent');

  // Initialize available cameras
  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((cameras) => {
        if (cameras && cameras.length > 0) {
          setAvailableCameras(cameras);
          // Prefer back camera if available
          const backCam = cameras.find((c) =>
            c.label.toLowerCase().includes('back') || c.label.toLowerCase().includes('rear') || c.label.toLowerCase().includes('environment')
          );
          setSelectedCameraId(backCam ? backCam.id : cameras[0].id);
        }
      })
      .catch((err) => {
        console.warn('Could not list cameras:', err);
      });

    return () => {
      stopScanner();
    };
  }, []);

  const startScanner = async () => {
    try {
      setScannerError(null);
      const scanner = new Html5Qrcode('qr-reader');
      html5QrCodeRef.current = scanner;

      const config = {
        fps: 10,
        qrbox: { width: 260, height: 260 },
        aspectRatio: 1.0
      };

      const cameraIdOrConfig = selectedCameraId
        ? { deviceId: { exact: selectedCameraId } }
        : { facingMode: 'environment' };

      await scanner.start(
        cameraIdOrConfig,
        config,
        onScanSuccess,
        () => {
          // ignore frame errors
        }
      );

      setIsScanning(true);
    } catch (err: any) {
      console.error('Scanner error:', err);
      setScannerError('ካሜራውን መክፈት አልተቻለም። እባክዎ የካሜራ ፈቃድ መስጠትዎን ያረጋግጡ ወይም ከታች ያለውን በእጅ መመዝገቢያ ይጠቀሙ።');
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        html5QrCodeRef.current.clear();
      } catch (e) {
        console.error('Stop scanner error:', e);
      }
      setIsScanning(false);
    }
  };

  const processQrCode = async (decodedText: string) => {
    if (!activeSession) {
      alert('እባክዎ መጀመሪያ የሚሰጠውን ኮርስ (ትምህርት) ያስገቡ!');
      return;
    }

    const cleanCode = decodedText.trim();
    // Search student by student_id_code or id
    const student = students.find(
      (s) => s.student_id_code.toLowerCase() === cleanCode.toLowerCase() || s.id === cleanCode
    );

    if (!student) {
      if (soundEnabled) playWarningBeep();
      setScannerError(`የተቃኘው ኮድ "${cleanCode}" በስርዓቱ ውስጥ አልተገኘም። ተማሪው መመዝገቡን ያረጋግጡ።`);
      return;
    }

    if (!isStudentEligibleForSession(student, activeSession)) {
      if (soundEnabled) playWarningBeep();
      setScannerError(
        `ይህ ኮርስ ለ «${activeSession.grade_group}» ብቻ ነው፤ ተማሪ ${student.full_name} (${student.grade_group}) በዚህ ኮርስ ዝርዝር ውስጥ የለም።`
      );
      return;
    }

    // Check if already checked in (note: auto-'absent' records are overwritten on scan, not treated as duplicates)
    const existing = sessionAttendance.find((r) => r.student_id === student.id);
    const timeNow = getCurrentTimeString();

    if (existing && existing.status !== 'absent') {
      setIsDuplicate(true);
      setLastScannedStudent(student);
      setLastScanStatus(existing.status);
      setLastScanTime(existing.check_in_time);
      if (soundEnabled) playWarningBeep();
      return;
    }

    // Determine status based on time
    let status: AttendanceStatus = 'present';
    const currentHourMin = timeNow.substring(0, 5);
    if (activeSession.start_time && currentHourMin > activeSession.start_time) {
      // If arrived after session start, mark as late
      status = 'late';
    }

    await onRecordAttendance(student.id, status);

    if (soundEnabled) playSuccessChime();

    setLastScannedStudent(student);
    setLastScanStatus(status);
    setLastScanTime(timeNow);
    setIsDuplicate(false);
    setScannerError(null);
  };

  const onScanSuccess = async (decodedText: string) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    try {
      await processQrCode(decodedText);
    } finally {
      // Pause slightly before allowing next scan to prevent duplicate multi-triggers
      setTimeout(() => {
        isProcessingRef.current = false;
      }, 1800);
    }
  };

  const handleManualCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCodeInput.trim()) return;
    await processQrCode(manualCodeInput.trim());
    setManualCodeInput('');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Session Title Header */}
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-amber-900/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#781A28]">
              የቀጥታ የ QR አቴንዳንስ መቆጣጠሪያ
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">
            {activeSession ? activeSession.title : 'ለአቴንዳንስ የሚሰጥ ኮርስ አልተመረጠም'}
          </h2>
          {activeSession && (
            <p className="text-sm text-gray-500 mt-0.5">
              መምህር: <span className="font-semibold text-gray-700">{activeSession.instructor}</span> | 
              ክፍል: <span className="font-semibold text-[#781A28]">{activeSession.grade_group}</span> | 
              ሰዓት: <span className="font-semibold text-gray-700">{activeSession.start_time} - {activeSession.end_time}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenAddCourse}
            className="px-3.5 py-2.5 bg-amber-50 text-[#781A28] border border-amber-300 hover:bg-amber-100 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>አዲስ ኮርስ ጨምር</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2.5 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all ${
              soundEnabled
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-gray-100 text-gray-500 border-gray-200'
            }`}
            title={soundEnabled ? 'ድምፅ በርቷል' : 'ድምፅ ጠፍቷል'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#781A28]" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabled ? 'ድምፅ አለ' : 'ድምፅ ዝም'}</span>
          </button>

          {/* Quick Nav to Manual */}
          <button
            onClick={onNavigateToManual}
            className="px-4 py-2.5 bg-[#FDFBF7] text-[#781A28] border-2 border-[#781A28]/30 hover:border-[#781A28] hover:bg-[#781A28]/5 rounded-xl text-xs md:text-sm font-bold flex items-center gap-2 transition-all shadow-sm"
          >
            <span>መታወቂያ ለረሱ</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Course Setup Card when no course is added yet */}
      {!activeSession && (
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border-2 border-[#C59B27]/40">
          <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-gray-100">
            <div className="p-2.5 bg-[#58111A] text-[#E8C56A] rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900">
                መጀመሪያ አቴንዳንስ የሚወሰድበትን ኮርስ (ትምህርት) ያስገቡ
              </h3>
              <p className="text-xs text-gray-500">
                QR ኮድ ስካን ከማድረግዎ በፊት የሚሰጠውን ኮርስ፣ መምህር እና የክፍል ደረጃ ይሙሉ
              </p>
            </div>
          </div>
          <CourseFormFields onSubmit={onSaveSession} compact />
        </div>
      )}

      {/* Main Grid: Scanner Left, Verification Result Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Camera Scanner */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#781A28]" />
              <h3 className="font-bold text-gray-900">የካሜራ ስካነር</h3>
            </div>

            {availableCameras.length > 1 && (
              <select
                value={selectedCameraId}
                onChange={(e) => setSelectedCameraId(e.target.value)}
                disabled={isScanning}
                className="text-xs bg-gray-50 border border-gray-300 rounded-lg px-2 py-1 text-gray-700 outline-none"
              >
                {availableCameras.map((cam, idx) => (
                  <option key={cam.id} value={cam.id}>
                    {cam.label || `ካሜራ ${idx + 1}`}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Video Scanner Container */}
          <div className="relative w-full aspect-square max-w-[360px] bg-[#1C1613] rounded-2xl overflow-hidden border-4 border-[#C59B27]/40 shadow-inner flex items-center justify-center">
            <div id="qr-reader" className="w-full h-full"></div>

            {!isScanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#2B1810]/90 text-white">
                <div className="w-16 h-16 rounded-full bg-[#E8C56A]/20 flex items-center justify-center mb-3 border border-[#E8C56A]/40 text-[#E8C56A]">
                  <Camera className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-base mb-1">ካሜራውን ይጀምሩ</h4>
                <p className="text-xs text-amber-200/80 mb-4 max-w-xs">
                  የተማሪውን የ QR መታወቂያ ካርድ በስልኩ ወይም በኮምፒውተሩ ካሜራ ፊት ያሳዩ
                </p>
                <button
                  onClick={startScanner}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#C59B27] to-[#B48316] text-[#58111A] font-extrabold rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all text-sm flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>ካሜራውን ክፈት</span>
                </button>
              </div>
            )}

            {isScanning && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
                <button
                  onClick={stopScanner}
                  className="px-4 py-1.5 bg-red-600/90 hover:bg-red-700 text-white text-xs font-semibold rounded-full shadow backdrop-blur flex items-center gap-1.5"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  <span>ካሜራውን ዝጋ</span>
                </button>
              </div>
            )}
          </div>

          {/* Scanner Error Display */}
          {scannerError && (
            <div className="w-full mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{scannerError}</span>
            </div>
          )}

          {/* Quick Manual Code Input fallback */}
          <div className="w-full mt-6 pt-4 border-t border-gray-100">
            <form onSubmit={handleManualCodeSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="የኮድ ቁጥር አስገባ (ምሳሌ፡ SS-2024-001)..."
                  value={manualCodeInput}
                  onChange={(e) => setManualCodeInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs md:text-sm border border-gray-300 rounded-xl focus:border-[#781A28] focus:ring-1 focus:ring-[#781A28] outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#781A28] text-white rounded-xl text-xs md:text-sm font-semibold hover:bg-[#58111A] transition-all shrink-0"
              >
                መዝግብ
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Instant Student Verification Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C59B27]" />
                <h3 className="font-bold text-gray-900 text-sm">የመጨረሻ የተቃኘ ተማሪ ውጤት</h3>
              </div>
              {lastScannedStudent && (
                <span className="text-xs text-gray-400">
                  {formatAmharicTime(lastScanTime)}
                </span>
              )}
            </div>

            {lastScannedStudent ? (
              <div className="mt-4 space-y-4">
                {/* Result Status Banner */}
                {isDuplicate ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <div>
                      <p className="font-bold">ቀደም ሲል ተመዝግቧል!</p>
                      <p className="text-[11px] text-amber-700">ይህ ተማሪ ለዛሬው ክፍለ-ጊዜ ቀድሞ በ {lastScanTime} ተመዝግቧል።</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold">በተሳካ ሁኔታ ተመዝግቧል!</p>
                      <p className="text-[11px] text-emerald-700">የተማሪው አቴንዳንስ በቀጥታ በሲስተሙ ተረጋግጧል።</p>
                    </div>
                  </div>
                )}

                {/* Student Profile Card */}
                <div className="p-4 rounded-xl border border-amber-900/15 bg-gradient-to-br from-[#FFFDF9] to-[#FBF7EE] shadow-sm">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-md shrink-0 border-2 border-white"
                      style={{ backgroundColor: lastScannedStudent.avatar_color || '#781A28' }}
                    >
                      {lastScannedStudent.full_name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-mono bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">
                        {lastScannedStudent.student_id_code}
                      </span>
                      <h4 className="text-base font-bold text-gray-900 truncate mt-1">
                        {lastScannedStudent.full_name}
                      </h4>
                      {lastScannedStudent.christian_name && (
                        <p className="text-xs text-[#781A28] font-medium">
                          የክርስትና ስም: {lastScannedStudent.christian_name}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-0.5">
                        ክፍል: <span className="font-semibold text-gray-700">{lastScannedStudent.grade_group}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-amber-900/10 grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white p-2 rounded-lg border border-gray-200">
                      <span className="text-gray-400 block text-[10px]">የአቴንዳንስ ሁኔታ</span>
                      <span className="font-bold text-[#781A28]">
                        {lastScanStatus === 'present' ? 'ተገኝቷል (በሰዓቱ)' : lastScanStatus === 'late' ? 'አርፍዷል' : 'ፈቃድ'}
                      </span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-gray-200">
                      <span className="text-gray-400 block text-[10px]">የተመዘገበበት ሰዓት</span>
                      <span className="font-bold text-gray-800">{lastScanTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-gray-400">
                <User className="w-12 h-12 mx-auto mb-2 text-gray-300 stroke-1" />
                <p className="text-sm font-medium">እስካሁን ምንም ተማሪ አልተቃኘም</p>
                <p className="text-xs mt-1 text-gray-400 max-w-xs mx-auto">
                  የተማሪውን QR ኮድ ሲቃኙ ዝርዝር መረጃው እና የተመዘገበበት ሁኔታ እዚህ ይታያል።
                </p>
              </div>
            )}
          </div>

          {/* Quick Stats Pill */}
          <div className="bg-[#58111A] text-white p-4 rounded-2xl shadow-sm border border-[#C59B27]/30 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-[#E8C56A]" />
              <div>
                <p className="text-xs text-amber-200">የዛሬው ክፍለ-ጊዜ ተገኝተዋል</p>
                <p className="text-lg font-bold text-white">
                  {sessionAttendance.filter((r) => r.status === 'present' || r.status === 'late').length} ተማሪዎች
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-amber-200/80 block">
                {activeSession?.grade_group && activeSession.grade_group !== 'ሁሉንም'
                  ? `የ${activeSession.grade_group} ተማሪዎች`
                  : 'ጠቅላላ ተማሪዎች'}
              </span>
              <span className="text-base font-bold text-[#E8C56A]">{eligibleStudents.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Scans Stream for this Session */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-900/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#781A28]" />
            <h3 className="font-bold text-gray-900 text-sm md:text-base">
              የዛሬው ክፍለ-ጊዜ የተገኙ ተማሪዎች ዝርዝር ({checkedInAttendance.length})
            </h3>
          </div>
          <span className="text-xs text-gray-500">በቅደም ተከተል</span>
        </div>

        {checkedInAttendance.length === 0 ? (
          <p className="text-xs text-gray-400 py-6 text-center">ለዚህ ክፍለ-ጊዜ እስካሁን የተቃኘ ተማሪ የለም።</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-[#F8F4EB] text-gray-700 font-bold border-b">
                <tr>
                  <th className="p-3">ተማሪ</th>
                  <th className="p-3">የመታወቂያ ኮድ</th>
                  <th className="p-3">የክርስትና ስም</th>
                  <th className="p-3">ክፍል ደረጃ</th>
                  <th className="p-3">ሰዓት</th>
                  <th className="p-3">ሁኔታ</th>
                  <th className="p-3">አመዘጋገብ</th>
                  <th className="p-3 text-right">አስወግድ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {checkedInAttendance.map((rec) => {
                  const student = students.find((s) => s.id === rec.student_id);
                  if (!student) return null;
                  return (
                    <tr key={rec.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="p-3 font-semibold text-gray-900 flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                          style={{ backgroundColor: student.avatar_color || '#781A28' }}
                        >
                          {student.full_name.charAt(0)}
                        </div>
                        <span>{student.full_name}</span>
                      </td>
                      <td className="p-3 font-mono text-gray-600">{student.student_id_code}</td>
                      <td className="p-3 text-[#781A28] font-medium">{student.christian_name || '-'}</td>
                      <td className="p-3 text-gray-600">{student.grade_group}</td>
                      <td className="p-3 font-mono text-gray-600">{rec.check_in_time}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            rec.status === 'present'
                              ? 'bg-emerald-100 text-emerald-800'
                              : rec.status === 'late'
                              ? 'bg-amber-100 text-amber-800'
                              : rec.status === 'permission'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {rec.status === 'present' ? 'ተገኝቷል' : rec.status === 'late' ? 'አርፍዷል' : 'ፈቃድ'}
                        </span>
                      </td>
                      <td className="p-3 text-gray-500">
                        {rec.marked_via === 'qr_scan' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                            QR ስካን
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-gray-700 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                            በእጅ
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setPendingDelete({ student, record: rec })}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          title="ከአቴንዳንስ ዝርዝር አስወግድ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Warning Modal before removing a student's attendance record */}
      <ConfirmRemoveAttendanceModal
        isOpen={Boolean(pendingDelete)}
        student={pendingDelete?.student || null}
        record={pendingDelete?.record || null}
        session={activeSession}
        onConfirm={async (recordId) => {
          await onDeleteRecord(recordId);
          if (pendingDelete && lastScannedStudent?.id === pendingDelete.student.id) {
            setLastScannedStudent(null);
          }
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
};
