import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Doctor } from "../types";
import { 
  Search, SlidersHorizontal, Star, Activity, Sparkles, Smile, ShieldAlert, BadgeCheck,
  Stethoscope, Calendar, Clock, X, Check, Heart, HeartOff
} from "lucide-react";

interface PortalViewProps {
  doctors: Doctor[];
  onBookAppointment: (bookingData: {
    doctorId: string;
    date: string;
    time: string;
    reason: string;
  }) => Promise<void>;
  loading: boolean;
}

export default function PortalView({ doctors, onBookAppointment, loading }: PortalViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Instant schedule drawer modal for quick appointment booking
  const [drawerDoctor, setDrawerDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState("2025-02-15");
  const [selectedTime, setSelectedTime] = useState("10:00");
  const [reason, setReason] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Categories aligned with mockup: Braces, Gingivitis, Treatment, Dentures
  const categories = [
    { id: "braces", name: "Braces", icon: Smile, color: "bg-blue-600 text-white" },
    { id: "gingivitis", name: "Gingivitis", icon: Activity, color: "bg-blue-50 text-blue-600" },
    { id: "treatment", name: "Treatment", icon: Stethoscope, color: "bg-blue-50 text-blue-600" },
    { id: "dentures", name: "Dentures", icon: BadgeCheck, color: "bg-blue-50 text-blue-600" }
  ];

  // Filter doctors based on search & category selection
  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!selectedCategory) return matchesSearch;
    
    // Categorize specialties
    const matchesCategory = 
      (selectedCategory === "braces" && doc.specialty.toLowerCase().includes("orthodont")) ||
      (selectedCategory === "gingivitis" && doc.specialty.toLowerCase().includes("hygiene")) ||
      (selectedCategory === "treatment" && doc.specialty.toLowerCase().includes("specialist")) ||
      (selectedCategory === "dentures" && doc.specialty.toLowerCase().includes("cosmetic"));

    return matchesSearch && matchesCategory;
  });

  const openQuickBooking = (doc: Doctor) => {
    setDrawerDoctor(doc);
    setReason(`${doc.specialty} muolajasi`);
  };

  const handleQuickSubmit = async () => {
    if (!drawerDoctor) return;
    try {
      await onBookAppointment({
        doctorId: drawerDoctor.id,
        date: selectedDate,
        time: selectedTime,
        reason: reason
      });
      setSuccessMsg(`Navbatingiz Dr. ${drawerDoctor.name} qabuliga muvaffaqiyatli saqlandi!`);
      setTimeout(() => {
        setSuccessMsg("");
        setDrawerDoctor(null);
      }, 3000);
    } catch (err: any) {
      alert(err.message || "Xatolik ro'y berdi");
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800 p-4 overflow-y-auto rounded-3xl font-sans relative">
      
      {/* Search Input and Settings (Row 1 from left in column 3) */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for doctor..."
            className="w-full bg-white border border-slate-100 rounded-full pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-sm"
          />
        </div>
        <button className="w-10 h-10 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-500 shadow-sm hover:bg-slate-50">
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Specialty Treatment horizontal categories list */}
      <div className="mb-6">
        <h4 className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wide">Xizmat turlari (Categories)</h4>
        <div className="grid grid-cols-4 gap-2">
          {categories.map((cat) => {
            const isSel = selectedCategory === cat.id;
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                onClick={() => setSelectedCategory(isSel ? null : cat.id)}
                whileTap={{ scale: 0.95 }}
                className={`cursor-pointer rounded-2xl p-2.5 flex flex-col items-center text-center transition-all border ${
                  isSel 
                    ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20" 
                    : "bg-white border-slate-100 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <div className={`p-2 rounded-full mb-1.5 ${isSel ? "bg-blue-500 text-white" : "bg-blue-50 text-blue-600"}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-semibold tracking-tight">{cat.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Top Doctors Section Grid layout exactly matching mockup column 3! */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-display font-bold text-slate-900">Top Doctor</h3>
        <span className="text-[11px] font-bold text-blue-600 cursor-pointer hover:underline">View All</span>
      </div>

      {/* Grid: 2 columns matching doctor cards */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {filteredDoctors.map((doc) => {
          return (
            <motion.div
              layout
              key={doc.id}
              className="bg-white rounded-2xl p-3 border border-slate-100 shadow-xs flex flex-col items-center text-center relative hover:shadow-md transition-shadow group"
            >
              {/* Doctor portrait with arched backing card and Green Online marker dot */}
              <div className="bg-slate-50 rounded-2xl w-full pt-4 pb-2 relative flex justify-center items-center overflow-hidden mb-2 border border-slate-100/50">
                <img 
                  src={doc.image_url} 
                  alt={doc.name} 
                  className="w-18 h-18 rounded-full border-2 border-white object-cover object-top hover:scale-105 transition-transform"
                  referrerPolicy="no-referrer"
                />
                
                {/* Simulated live status green dot */}
                {doc.online_status && (
                  <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                )}
              </div>

              {/* Heart and rating banner */}
              <div className="flex items-center gap-1 mb-1 bg-amber-50 px-2 py-0.5 rounded-full text-amber-600">
                <Star className="w-3 h-3 fill-amber-400" />
                <span className="text-[9px] font-bold">{doc.rating}</span>
              </div>

              {/* Doctor Credentials */}
              <h4 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                {doc.name}
              </h4>
              <p className="text-[9px] text-slate-400 font-light mb-3 italic shrink-0">
                {doc.specialty}
              </p>

              {/* Appointment Button (Exactly styled like mockup blue pills) */}
              <button
                onClick={() => openQuickBooking(doc)}
                className="w-full bg-blue-600 text-white rounded-xl py-1.5 text-[10px] font-bold tracking-wide shadow-xs hover:bg-blue-700 active:scale-95 transition-all"
              >
                Appointment
              </button>
            </motion.div>
          );
        })}
      </div>

      {filteredDoctors.length === 0 && (
        <div className="text-center py-8 text-xs text-slate-400">
          Ushbu turdagi shifokorlar topilmadi.
        </div>
      )}

      {/* QUICK SCHEDULER DRAWER MODAL */}
      <AnimatePresence>
        {drawerDoctor && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerDoctor(null)}
              className="absolute inset-0 bg-black/40 z-40 rounded-3xl"
            />

            {/* Slider Sheet */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5 shadow-2xl border-t border-slate-100 z-50 flex flex-col"
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1 px-2.5 bg-blue-50 text-blue-600 text-xs rounded-full font-bold">Quick Book</div>
                  <h3 className="text-xs font-bold text-slate-500">Maison de Dentiste</h3>
                </div>
                <button 
                  onClick={() => setDrawerDoctor(null)}
                  className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {successMsg ? (
                <div className="flex flex-col items-center text-center py-6">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                    <Check className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-800">{successMsg}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Shifokor sizni kutmoqda!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Doctor Info Card */}
                  <div className="flex gap-3 bg-slate-50 p-3 rounded-2xl items-center">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-100 shrink-0">
                      <img src={drawerDoctor.image_url} alt={drawerDoctor.name} className="w-full h-full object-cover object-top" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{drawerDoctor.name}</div>
                      <div className="text-[10px] text-slate-400">{drawerDoctor.specialty}</div>
                      <div className="text-[10px] text-blue-600 font-semibold mt-0.5">{drawerDoctor.active_hours}</div>
                    </div>
                  </div>

                  {/* Day Picker */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Kun (Day)</label>
                    <div className="grid grid-cols-5 gap-1.5 text-center">
                      {[13, 14, 15, 16, 17].map((day) => {
                        const dateString = `2025-02-${day}`;
                        const isSelect = selectedDate === dateString;
                        return (
                          <div 
                            key={day}
                            onClick={() => setSelectedDate(dateString)}
                            className={`p-1.5 rounded-lg cursor-pointer text-xs border ${
                              isSelect 
                                ? "bg-blue-600 text-white border-blue-600 font-bold" 
                                : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <span className="block text-[8px] opacity-75">Feb</span>
                            {day}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Picker */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Soat (Time)</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {["09:00", "10:00", "14:00", "15:30"].map((time) => {
                        const isSelect = selectedTime === time;
                        return (
                          <div 
                            key={time}
                            onClick={() => setSelectedTime(time)}
                            className={`p-1.5 rounded-lg cursor-pointer text-xs text-center border ${
                              isSelect 
                                ? "bg-blue-100 border-blue-400 text-blue-700 font-bold" 
                                : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600"
                            }`}
                          >
                            {time}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Treatment Notes */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Izoh (Notes)</label>
                    <input 
                      type="text" 
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* Book Button */}
                  <button
                    onClick={handleQuickSubmit}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-xs font-bold shadow-md hover:bg-blue-700 active:scale-98 transition-all flex items-center justify-center gap-1.5"
                  >
                    {loading ? (
                      <span className="inline-block animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Band qilish (Confirm Booking)</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
