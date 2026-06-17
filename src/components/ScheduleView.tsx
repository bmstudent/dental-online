import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Doctor, Appointment } from "../types";
import { 
  Calendar, Clock, Heart, Search, Bell, Star, MessageSquare, PhoneCall, 
  ChevronLeft, ChevronRight, CheckCircle2, User, Activity, Check 
} from "lucide-react";

interface ScheduleViewProps {
  doctors: Doctor[];
  appointments: Appointment[];
  activePatient: any;
  onBookAppointment: (bookingData: {
    doctorId: string;
    date: string;
    time: string;
    reason: string;
  }) => Promise<void>;
  loading: boolean;
}

export default function ScheduleView({ 
  doctors, 
  appointments, 
  activePatient,
  onBookAppointment,
  loading 
}: ScheduleViewProps) {
  
  // Choose Dr. Johan Smit as default active clinician for booking (id: "doc_1")
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  useEffect(() => {
    if (doctors.length > 0) {
      // Set default to Johan Smit or first item
      const defaultDoc = doctors.find(d => d.id === "doc_1") || doctors[0];
      setSelectedDoctor(defaultDoc);
    }
  }, [doctors]);

  // Calendar states
  const [currentYearMonth, setCurrentYearMonth] = useState("February 2025");
  const [selectedDay, setSelectedDay] = useState(15); // Mon 12 to Sun 18, 15 is Thursday (Thu 15 is active in mockup!)
  
  const daysList = [
    { name: "Mon", num: 12 },
    { name: "Tue", num: 13 },
    { name: "Wed", num: 14 },
    { name: "Thu", num: 15 },
    { name: "Fri", num: 16 },
    { name: "Sat", num: 17 },
    { name: "Sun", num: 18 }
  ];

  // Specific time slots
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("10:00");
  const availableHours = ["09:00", "10:00", "11:30", "14:00", "15:30", "17:00"];

  // Custom booking message or treatment selection
  const [reason, setReason] = useState("Cosmetic dentistry Checkup");
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [lovedDoctors, setLovedDoctors] = useState<string[]>(["doc_1", "doc_3"]); // pre-loved for heart buttons

  const toggleLove = (id: string) => {
    setLovedDoctors(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBookingSubmit = async () => {
    if (!selectedDoctor) return;
    const dateFormatted = `2025-02-${selectedDay < 10 ? '0' + selectedDay : selectedDay}`;
    
    try {
      await onBookAppointment({
        doctorId: selectedDoctor.id,
        date: dateFormatted,
        time: selectedTimeSlot,
        reason: reason
      });
      setBookingSuccess(`Muvaffaqiyatli: ${selectedDoctor.name} qabuliga ${dateFormatted} soat ${selectedTimeSlot} da navbat olindi!`);
      setTimeout(() => setBookingSuccess(null), 5000);
    } catch (e: any) {
      alert(e.message || "Xatolik yuz berdi");
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800 p-4 overflow-y-auto rounded-3xl font-sans relative">
      
      {/* Dynamic Success Toast */}
      <AnimatePresence>
        {bookingSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-4 right-4 bg-emerald-500 text-white p-3 rounded-xl shadow-xl flex items-center gap-2 z-50 text-xs"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{bookingSuccess}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Profile / Navigation Header (Exactly like column 2 of mockup) */}
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-3">
          {/* User profile bubble */}
          <div className="w-10 h-10 rounded-full bg-blue-100 border border-blue-200 overflow-hidden flex items-center justify-center">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" 
              alt="Patient Avatar" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-medium">Good Morning !</div>
            <div className="text-sm font-display font-bold text-slate-900">
              {activePatient?.name || "Hello Antony"}
            </div>
          </div>
        </div>

        {/* Buttons: search & bell (mockup styled with white circles) */}
        <div className="flex gap-2">
          <button className="w-9 h-9 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm hover:bg-slate-50">
            <Search className="w-4 h-4" />
          </button>
          <div className="relative">
            <button className="w-9 h-9 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm hover:bg-slate-50">
              <Bell className="w-4 h-4" />
            </button>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          </div>
        </div>
      </div>

      {/* Active Featured Doctor Section (Johan Smit main blue card) */}
      {selectedDoctor && (
        <motion.div 
          layoutId="active-doc-element"
          className="bg-blue-600 text-white rounded-2xl p-4 shadow-md relative overflow-hidden mb-5 shrink-0"
        >
          {/* Wave background effects */}
          <div className="absolute top-[-40px] right-[-45px] w-48 h-48 bg-blue-500 rounded-full opacity-30" />
          
          <div className="relative flex justify-between">
            <div className="space-y-4 max-w-[60%]">
              <div>
                <motion.h2 
                  key={selectedDoctor.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-lg font-display font-bold"
                >
                  {selectedDoctor.name}
                </motion.h2>
                <p className="text-[11px] text-blue-100/90 font-light tracking-wide italic">
                  {selectedDoctor.specialty}
                </p>
              </div>

              {/* Timing Badge from mockup (10:00 clock view) */}
              <div className="flex items-center gap-1.5 bg-blue-700/60 w-fit px-3 py-1.5 rounded-lg border border-blue-400/20 text-xs">
                <Clock className="w-3.5 h-3.5 text-blue-200" />
                <span className="font-mono font-medium">{selectedTimeSlot} AM</span>
              </div>
            </div>

            {/* Float Doctor Portrait with beautiful Unsplash asset */}
            <div className="relative h-28 w-24 translate-y-2 select-none pointer-events-none">
              <img 
                src={selectedDoctor.image_url} 
                alt={selectedDoctor.name}
                className="w-full h-full object-cover object-top rounded-xl border border-blue-400/30"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Love Heart button (mockup white circle with red fill) */}
            <button 
              onClick={() => toggleLove(selectedDoctor.id)}
              className="absolute top-0 right-0 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <Heart 
                className={`w-4 h-4 ${lovedDoctors.includes(selectedDoctor.id) ? "fill-red-500 text-red-500" : "text-white"}`} 
              />
            </button>
          </div>
        </motion.div>
      )}

      {/* Booking Scheduler Board (Cosmetic Dentistry schedule card - EXACT column 2 representation!) */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-bold text-slate-800">
            {selectedDoctor?.specialty || "Orthodontics"}
          </span>
          {/* Dropdown/Menu indicator */}
          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
        </div>

        {/* Schedule Subheader with February 2025 Calendar picker */}
        <div className="flex justify-between items-center text-xs text-slate-400 mb-3">
          <span className="font-medium text-slate-500">Schedule</span>
          <div className="flex items-center gap-1 font-semibold text-slate-700">
            <button className="p-0.5 hover:text-blue-500">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span>{currentYearMonth}</span>
            <button className="p-0.5 hover:text-blue-500">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Weekdays Row of mockup (Mon 12 - Sun 18) */}
        <div className="grid grid-cols-7 gap-1.5 text-center mb-4">
          {daysList.map((day) => {
            const isActive = selectedDay === day.num;
            return (
              <motion.div
                key={day.num}
                onClick={() => setSelectedDay(day.num)}
                whileTap={{ scale: 0.95 }}
                className={`cursor-pointer rounded-xl py-2 flex flex-col justify-center items-center transition-all ${
                  isActive 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/10 font-bold" 
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="text-[9px] uppercase tracking-wider opacity-80">{day.name}</span>
                <span className="text-xs mt-0.5">{day.num}</span>
              </motion.div>
            );
          })}
        </div>

        {/* Slot Selector panel */}
        <div className="mb-4">
          <span className="text-[11px] font-bold text-slate-400 block mb-2 uppercase tracking-wide">
            Bo'sh vaqtlar (Slots)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {availableHours.map((slot) => {
              const active = selectedTimeSlot === slot;
              return (
                <button
                  key={slot}
                  onClick={() => setSelectedTimeSlot(slot)}
                  className={`text-[11px] px-3 py-1.5 rounded-lg border transition-all ${
                    active 
                      ? "bg-blue-100 border-blue-400 text-blue-700 font-semibold" 
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600"
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reason of visit Input */}
        <div className="mb-4">
          <span className="text-[11px] font-bold text-slate-400 block mb-1.5 uppercase tracking-wide">
            Tashrif maqsadi (Semptom)
          </span>
          <input 
            type="text" 
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none"
            placeholder="Tish og'rig'i, konsultatsiya..."
          />
        </div>

        {/* Submit Booking Button inside schedule container */}
        <button
          onClick={handleBookingSubmit}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-xs font-bold font-display hover:bg-blue-700 active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-blue-200"
        >
          {loading ? (
            <span className="inline-block animate-spin border-2 border-white border-t-transparent rounded-full w-4 h-4" />
          ) : (
            <>
              <Check className="w-4 h-4" />
              <span>Navbatga Yozilish (Book Appointment)</span>
            </>
          )}
        </button>
      </div>

      {/* Available Doctor Section */}
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-display font-bold text-slate-900">Available Doctor</h3>
        <span className="text-[11px] font-bold text-blue-600 cursor-pointer hover:underline">See All</span>
      </div>

      {/* Vertical Doctor List matching mockup column 2 */}
      <div className="space-y-2.5">
        {doctors.filter(d => d.id !== selectedDoctor?.id).map((doc) => {
          const isLoved = lovedDoctors.includes(doc.id);
          return (
            <div 
              key={doc.id}
              onClick={() => setSelectedDoctor(doc)}
              className="bg-white rounded-xl p-3 border border-slate-100 shadow-xs flex justify-between items-center cursor-pointer hover:shadow-md transition-shadow group"
            >
              <div className="flex items-center gap-3">
                {/* Doctor portrait thumb */}
                <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-100 shrink-0">
                  <img 
                    src={doc.image_url} 
                    alt={doc.name} 
                    className="w-full h-full object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {doc.name}
                  </div>
                  <div className="text-[10px] text-slate-400 font-light mb-1">
                    {doc.specialty}
                  </div>

                  {/* Badges: Star rating and experience */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-amber-500 text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>{doc.rating}</span>
                    </div>
                    <span className="w-1 h-1 bg-slate-300 rounded-full" />
                    <span className="text-[10px] text-slate-500 font-medium font-mono">
                      {doc.experience} tajriba
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Communication Trigger buttons (mockup blue round circular buttons) */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLove(doc.id);
                  }}
                  className="w-7 h-7 bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-full flex items-center justify-center transition-colors border border-slate-100"
                >
                  <Heart className={`w-3.5 h-3.5 ${isLoved ? "fill-red-500 text-red-500" : ""}`} />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDoctor(doc);
                    // Focusing input
                  }}
                  className="w-8 h-8 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-full flex items-center justify-center transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
