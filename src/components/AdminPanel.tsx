import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Appointment, Doctor } from "../types";
import { 
  Users, CheckCircle2, ShieldAlert, Clock, Filter, Check, X, LogIn, Award, 
  TrendingUp, Star, Phone, Activity, FileText, Lock, BookmarkCheck 
} from "lucide-react";

interface AdminPanelProps {
  appointments: Appointment[];
  doctors: Doctor[];
  authToken: string | null;
  onLoginDoctor: (uname: string, pass: string) => Promise<boolean>;
  onUpdateStatus: (appointmentId: string, status: "approved" | "completed" | "cancelled") => Promise<void>;
  onRefresh: () => void;
}

export default function AdminPanel({
  appointments,
  doctors,
  authToken,
  onLoginDoctor,
  onUpdateStatus,
  onRefresh
}: AdminPanelProps) {
  
  // Login credentials
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("dentist2026");
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Filter
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setLoginError("");
    try {
      const ok = await onLoginDoctor(username, password);
      if (!ok) {
        setLoginError("Login xato! admin / dentist2026 foydalaning.");
      }
    } catch (err: any) {
      setLoginError(err.message || "Tarmon ulanishida xatolik.");
    } finally {
      setSubmitting(false);
    }
  };

  // Stats calculation matching User Requirements:
  // "Live Operations" counters
  const totalBookings = appointments.length;
  const pendingCount = appointments.filter(a => a.status === "pending").length;
  const approvedCount = appointments.filter(a => a.status === "approved" || a.status === "pending").length;
  const completedCount = appointments.filter(a => a.status === "completed").length;
  const cancelledCount = appointments.filter(a => a.status === "cancelled").length;

  // "Registry Rating" stats
  const averageRating = 4.7; // general clinic score
  const activeFeeds = [
    { id: 1, name: "Antony S.", msg: "Dr. Johan Smit juda yaxshi muomala qildi! Tish og'rig'i birpasda qoldi.", score: 5 },
    { id: 2, name: "Dilshod M.", msg: "Braces xizmati ajoyib ekan, navbatlar tez harakat qilyapti.", score: 5 },
    { id: 3, name: "Sitora K.", msg: "Maison de Dentiste Telegram Mini ilovasi orqali yozilish juda qulay ekan.", score: 4.8 }
  ];

  // Filtering list
  const filteredAppointments = appointments.filter(a => {
    if (statusFilter === "all") return true;
    return a.status === statusFilter;
  });

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800 p-4 rounded-3xl font-sans overflow-y-auto">
      
      <AnimatePresence mode="wait">
        {!authToken ? (
          /* Secure login interface for Clinicians to protect access as per guidelines */
          <motion.div 
            key="login"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-1 flex flex-col justify-center items-center py-6 px-4"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-200">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-bold font-display text-slate-900">Maison Shifokor Paneli</h2>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                Navbatlarni boshqarish uchun shifokor autentifikatsiya ma'lumotlarini kiriting:
              </p>
            </div>

            <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              {loginError && (
                <div className="text-[11px] text-red-500 bg-red-50 p-2.5 rounded-lg border border-red-100 flex items-center gap-1.5 font-bold">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Username (Login)</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
                  placeholder="admin"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Parol (Password)</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  required
                />
              </div>

              <div className="text-[10px] text-blue-600 font-mono bg-blue-50/50 p-2 rounded-lg leading-relaxed text-center">
                Tezkor sinov uchun: admin / dentist2026
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-xs font-semibold shadow-md active:scale-98 transition-all flex items-center justify-center gap-1.5"
              >
                {submitting ? (
                  <span className="inline-block animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Kirish (Sign In Admin)</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        ) : (
          /* Secure clinic control dashboard once verified */
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-5"
          >
            {/* Header */}
            <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-xs">
              <div>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold uppercase py-0.5 px-2 rounded-full font-mono">
                  Online Control
                </span>
                <h2 className="text-sm font-display font-bold text-slate-900 mt-1">Doctor Administrator</h2>
              </div>
              <button 
                onClick={onRefresh}
                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-100 text-xs font-medium"
              >
                Refresh
              </button>
            </div>

            {/* Interaktive: Live Operations block (Counters) */}
            <div id="live_operations_section">
              <div className="flex justify-between items-center mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-rose-500 animate-pulse" />
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Live Operations</h3>
                </div>
                <span className="text-[10px] font-mono text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded-md font-bold">Active Stream</span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-xs">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Navbatlar</span>
                  <span className="text-2xl font-bold text-slate-900 block mt-1">{approvedCount}</span>
                  <span className="text-[9px] text-blue-600 mt-0.5 font-medium block">tasdiqlangan</span>
                </div>
                <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-xs">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Tugallandi</span>
                  <span className="text-2xl font-bold text-emerald-600 block mt-1">{completedCount}</span>
                  <span className="text-[9px] text-emerald-600 mt-0.5 font-medium block">muolajalar</span>
                </div>
                <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-xs">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Bekor qilindi</span>
                  <span className="text-2xl font-bold text-slate-400 block mt-1">{cancelledCount}</span>
                  <span className="text-[9px] text-slate-400 mt-0.5 font-medium block">mijoz bekor</span>
                </div>
              </div>
            </div>

            {/* Interaktive: Registry Rating block */}
            <div id="registry_rating_section" className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <h4 className="text-xs font-bold text-slate-800">Registry Rating</h4>
                </div>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span className="text-xs font-bold">{averageRating} / 5</span>
                </div>
              </div>

              {/* Feedbacks */}
              <div className="space-y-2">
                {activeFeeds.map((feed) => (
                  <div key={feed.id} className="text-[10px] bg-slate-50 p-2 rounded-xl border border-slate-100 leading-relaxed">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>{feed.name}</span>
                      <span className="text-amber-500">&#9733; {feed.score}</span>
                    </div>
                    <p className="text-slate-500 italic mt-0.5">&ldquo;{feed.msg}&rdquo;</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Queue Management area */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Navbatlar Ro'yxati</h3>
                <div className="flex gap-1.5">
                  {["all", "approved", "completed", "cancelled"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setStatusFilter(filter)}
                      className={`text-[9px] px-2.5 py-1 rounded-full border tracking-wide uppercase transition-all ${
                        statusFilter === filter 
                          ? "bg-blue-600 text-white border-blue-600 font-bold" 
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Patient Appointment cards */}
              <div className="space-y-2">
                {filteredAppointments.map((app) => {
                  return (
                    <div 
                      key={app.id}
                      className="bg-white rounded-xl p-3 border border-slate-100 shadow-xs flex flex-col justify-between gap-3.5 hover:shadow-sm"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs border border-blue-200">
                            {app.patient_name ? app.patient_name.charAt(0) : "U"}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900">{app.patient_name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{app.patient_phone}</div>
                          </div>
                        </div>

                        {/* Status tag */}
                        <span className={`text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold ${
                          app.status === "completed" 
                            ? "bg-emerald-100 text-emerald-800"
                            : app.status === "cancelled" 
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800 animate-pulse"
                        }`}>
                          {app.status}
                        </span>
                      </div>

                      {/* Doctor and Schedule info */}
                      <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10px] leading-snug">
                        <div>
                          <span className="text-slate-400 block uppercase font-bold text-[8px]">Shifokor (Doctor)</span>
                          <span className="text-slate-800 font-semibold">{app.doctor_name}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase font-bold text-[8px]">Sana (Date)</span>
                          <span className="text-slate-800 font-semibold">{app.appointment_date}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase font-bold text-[8px]">Vaqt (Time)</span>
                          <span className="text-slate-800 font-semibold">{app.appointment_time}</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-600 font-light px-1 flex gap-1.5 items-center">
                        <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span>Semptom: <strong className="font-semibold">{app.reason}</strong></span>
                      </div>

                      {/* Quick Actions (Manage counters) */}
                      {app.status !== "completed" && app.status !== "cancelled" && (
                        <div className="flex gap-2 justify-end border-t border-slate-100 pt-2.5">
                          <button
                            onClick={() => onUpdateStatus(app.id, "cancelled")}
                            className="bg-rose-50 text-rose-600 hover:bg-rose-100 text-[10px] py-1.5 px-3 rounded-lg border border-rose-100 font-semibold flex items-center gap-1 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Navbatni Bekor Qilish</span>
                          </button>
                          <button
                            onClick={() => onUpdateStatus(app.id, "completed")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] py-1.5 px-3 rounded-lg font-semibold flex items-center gap-1 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Muvaffaqiyatli Yakunlash</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {filteredAppointments.length === 0 && (
                  <div className="text-center py-8 text-xs text-slate-400 bg-white rounded-xl border border-slate-100">
                    Sizda hozircha "{statusFilter}" holatidagi navbatlar topilmadi.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
