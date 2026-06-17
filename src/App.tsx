import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Smile, Calendar, Search, Bot, User, Home, Shield, Lock, CheckCircle2, 
  HelpCircle, AlertCircle, RefreshCw, Smartphone, KeyRound, ServerCrash 
} from "lucide-react";
import { Doctor, Appointment } from "./types";
import SplashView from "./components/SplashView";
import ScheduleView from "./components/ScheduleView";
import PortalView from "./components/PortalView";
import ConsultationView from "./components/ConsultationView";
import AdminPanel from "./components/AdminPanel";
import RegistrationView from "./components/RegistrationView";

export default function App() {
  const [activeTab, setActiveTab] = useState<number>(0); // 0: Splash, 1: Schedule, 2: Portal, 3: AI Consultation, 4: Doctor Admin Panel
  
  // App states
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activePatient, setActivePatient] = useState<any>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [doctorToken, setDoctorToken] = useState<string | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(false);
  
  const [loading, setLoading] = useState(false);
  const [appInitializing, setAppInitializing] = useState(true);
  const [connError, setConnError] = useState("");

  // Fetch initial seed data & authenticate patient
  useEffect(() => {
    async function initApp() {
      try {
        setAppInitializing(true);
        // Load doctors
        const docRes = await fetch("/api/doctors");
        if (!docRes.ok) throw new Error("Server xatoligi: doctor yuklanmadi.");
        const docData = await docRes.json();
        setDoctors(docData);

        // Retrieve Telegram initData if available
        let tgInitData = "";
        let tgUserObj = null;
        if (typeof window !== "undefined" && (window as any).Telegram?.WebApp) {
          const webApp = (window as any).Telegram.WebApp;
          webApp.ready();
          webApp.expand();
          tgInitData = webApp.initData || "";
          tgUserObj = webApp.initDataUnsafe?.user || null;
        }

        // Authenticate User via Telegram Verification API securely
        const authRes = await fetch("/api/auth/telegram-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            initData: tgInitData,
            rawUser: tgUserObj
          })
        });

        if (!authRes.ok) {
          throw new Error("Telegram verification endpoints responded with an error.");
        }

        const authData = await authRes.json();
        setAuthToken(authData.token);
        setActivePatient(authData.user);

        // Auto-detect registered state from Telegram Bot data
        const isUnregistered = !authData.user || 
          authData.user.phone === "+998901234567" || 
          authData.user.name === "Hello Antony" ||
          !authData.user.phone;
        setNeedsOnboarding(isUnregistered);

        // Load existing appointments
        const appRes = await fetch("/api/appointments", {
          headers: { "Authorization": `Bearer ${authData.token}` }
        });
        if (appRes.ok) {
          const appData = await appRes.json();
          setAppointments(appData);
        }
      } catch (err: any) {
        console.error("Initialization error:", err);
        setConnError(err.message || "Ulanish xatosi");
      } finally {
        setAppInitializing(false);
      }
    }

    initApp();
  }, []);

  const refreshAppointments = async () => {
    const token = doctorToken || authToken;
    if (!token) return;
    try {
      const res = await fetch("/api/appointments", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Safe Appointment booking API dispatcher
  const bookAppointment = async (bookingData: {
    doctorId: string;
    date: string;
    time: string;
    reason: string;
  }) => {
    if (!authToken) {
      alert("Xatolik: Autentifikatsiyadan o'tilmagan. Qaytadan yuklang.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/appointments/book", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify(bookingData)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Navbat olish muvaffaqiyatsiz bo'ldi.");
      }

      // Prepend or add new appointment
      setAppointments(prev => [data.appointment, ...prev]);
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Safe status updates trigger
  const updateAppointmentStatus = async (
    appointmentId: string, 
    status: "approved" | "completed" | "cancelled"
  ) => {
    if (!doctorToken) return;
    try {
      const res = await fetch("/api/admin/appointments/update-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${doctorToken}`
        },
        body: JSON.stringify({ appointmentId, status })
      });
      if (res.ok) {
        setAppointments(prev => 
          prev.map(item => item.id === appointmentId ? { ...item, status } : item)
        );
      } else {
        const d = await res.json();
        alert(d.error || "Xatolik");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Doctor login handler
  const loginDoctor = async (uname: string, pass: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/doctor-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: uname, password: pass })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDoctorToken(data.token);
        // Refresh full appointments lists including others
        const appRes = await fetch("/api/appointments", {
          headers: { "Authorization": `Bearer ${data.token}` }
        });
        if (appRes.ok) {
          const appData = await appRes.json();
          setAppointments(appData);
        }
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // Secure Profile/Auto register complete dispatcher
  const handleProfileRegister = async (data: { firstName: string; lastName: string; phone: string }) => {
    if (!authToken) {
      throw new Error("Sessiya topilmadi. Sahifani yangilang.");
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Profilni ro'yxatdan o'tkazishda xatolik.");
      }

      // Update local storage states
      setAuthToken(resData.token);
      setActivePatient(resData.user);
      setNeedsOnboarding(false);
      setActiveTab(1); // switch directly to scheduling for booking!
    } catch (err: any) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Safe navigation wrapper preserving onboarding blocks
  const navigateToTab = (tabIndex: number) => {
    if (tabIndex === 4) {
      setNeedsOnboarding(false);
      setActiveTab(tabIndex);
      return;
    }
    
    if (tabIndex === 0) {
      setNeedsOnboarding(false);
      setActiveTab(tabIndex);
      return;
    }

    const isUnregistered = !activePatient || 
      activePatient.phone === "+998901234567" || 
      activePatient.name === "Hello Antony" ||
      !activePatient.phone;

    if (isUnregistered) {
      setNeedsOnboarding(true);
    } else {
      setNeedsOnboarding(false);
      setActiveTab(tabIndex);
    }
  };

  // Navigation callbacks
  const handleStartNow = () => {
    const isUnregistered = !activePatient || 
      activePatient.phone === "+998901234567" || 
      activePatient.name === "Hello Antony" ||
      !activePatient.phone;

    if (isUnregistered) {
      setNeedsOnboarding(true);
    } else {
      setActiveTab(1); // switch directly to scheduling!
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex justify-center items-center font-sans">
      
      {appInitializing ? (
        <div className="flex flex-col justify-center items-center py-20 gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Bemor ma'lumotlari yuklanmoqda...</p>
        </div>
      ) : (
        <div className="w-full max-w-[420px] h-screen sm:h-[820px] sm:my-4 sm:rounded-[36px] sm:shadow-2xl sm:border sm:border-slate-800 bg-slate-950 flex flex-col overflow-hidden relative">
          
          {/* Central mobile content switch panel */}
          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {needsOnboarding ? (
                <motion.div
                  key="onboarding"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0"
                >
                  <RegistrationView 
                    onRegisterComplete={handleProfileRegister}
                    isLoading={loading}
                  />
                </motion.div>
              ) : (
                <>
                  {activeTab === 0 && (
                    <motion.div 
                      key="splash"
                      initial={{ opacity: 0, x: -60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 60 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <SplashView onStart={handleStartNow} />
                    </motion.div>
                  )}
                  {activeTab === 1 && (
                    <motion.div 
                      key="schedule"
                      initial={{ opacity: 0, x: -60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 60 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <ScheduleView 
                        doctors={doctors}
                        appointments={appointments}
                        activePatient={activePatient}
                        onBookAppointment={bookAppointment}
                        loading={loading}
                      />
                    </motion.div>
                  )}
                  {activeTab === 2 && (
                    <motion.div 
                      key="portal"
                      initial={{ opacity: 0, x: -60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 60 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <PortalView 
                        doctors={doctors}
                        onBookAppointment={bookAppointment}
                        loading={loading}
                      />
                    </motion.div>
                  )}
                  {activeTab === 3 && (
                    <motion.div 
                      key="consult"
                      initial={{ opacity: 0, x: -60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 60 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <ConsultationView />
                    </motion.div>
                  )}
                  {activeTab === 4 && (
                    <motion.div 
                      key="admin"
                      initial={{ opacity: 0, x: -60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 60 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <AdminPanel 
                        appointments={appointments}
                        doctors={doctors}
                        authToken={doctorToken}
                        onLoginDoctor={loginDoctor}
                        onUpdateStatus={updateAppointmentStatus}
                        onRefresh={refreshAppointments}
                      />
                    </motion.div>
                  )}
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Custom Tab Nav (The Premium Interactive Controller!) */}
          <div className="h-[68px] bg-white border-t border-slate-100 flex justify-around items-center px-4 relative z-20 shrink-0 shadow-lg">
            <button 
              onClick={() => navigateToTab(0)}
              className={`flex flex-col items-center justify-center p-2 text-center transition-colors cursor-pointer ${
                activeTab === 0 && !needsOnboarding ? "text-blue-600 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[9px] mt-1">Splash</span>
            </button>

            <button 
              onClick={() => navigateToTab(1)}
              className={`flex flex-col items-center justify-center p-2 text-center transition-colors cursor-pointer ${
                (activeTab === 1 || needsOnboarding) ? "text-blue-600 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Calendar className="w-5 h-5" />
              <span className="text-[9px] mt-1">Schedule</span>
            </button>

            <button 
              onClick={() => navigateToTab(2)}
              className={`flex flex-col items-center justify-center p-2 text-center transition-colors cursor-pointer ${
                activeTab === 2 && !needsOnboarding ? "text-blue-600 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Search className="w-5 h-5" />
              <span className="text-[9px] mt-1">Portal</span>
            </button>

            <button 
              onClick={() => navigateToTab(3)}
              className={`flex flex-col items-center justify-center p-2 text-center transition-colors cursor-pointer ${
                activeTab === 3 && !needsOnboarding ? "text-blue-600 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Bot className="w-5 h-5" />
              <span className="text-[9px] mt-1">Consult</span>
            </button>

            <button 
              onClick={() => navigateToTab(4)}
              className={`flex flex-col items-center justify-center p-2 text-center transition-colors cursor-pointer ${
                activeTab === 4 ? "text-blue-600 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[9px] mt-1 font-sans">Doctor</span>
            </button>
          </div>

          {/* Under indicator bar space on mobile for safe areas */}
          <div className="h-2 bg-white w-full shrink-0 block sm:hidden" />

        </div>
      )}
    </div>
  );
}
