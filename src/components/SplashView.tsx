import { motion } from "motion/react";
import { ArrowRight, Sparkles, Smile, ShieldCheck, Activity } from "lucide-react";

interface SplashViewProps {
  onStart: () => void;
}

export default function SplashView({ onStart }: SplashViewProps) {
  return (
    <div className="relative flex flex-col justify-between h-full bg-blue-600 text-white p-6 overflow-hidden rounded-3xl font-sans select-none">
      {/* Top Status Bar Background Wave */}
      <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-blue-500 rounded-full opacity-30 blur-2xl pointer-events-none" />
      <div className="absolute -left-16 bottom-16 w-80 h-80 bg-blue-700 rounded-full opacity-25 blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="flex justify-between items-center z-10">
        <span className="text-sm font-semibold font-mono tracking-tight">9:41</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] bg-blue-500 px-1.5 py-0.5 rounded-full uppercase tracking-widest font-bold">Maison</span>
          <Activity className="w-4 h-4 text-emerald-300 animate-pulse-slow" />
        </div>
      </div>

      {/* Overlapping Circles Illustration (exactly as shown in column 1 of mockup!) */}
      <div id="splash_illustration" className="relative flex justify-center items-center h-72 my-4 z-10">
        {/* Main large circle (top-left) - dentist working on teeth */}
        <motion.div 
          initial={{ scale: 0, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 80, delay: 0.1 }}
          className="absolute top-2 left-6 w-38 h-38 rounded-full border-4 border-white overflow-hidden shadow-xl z-20"
        >
          <img 
            src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=300"
            alt="Dentist muolajasi" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Medium circle (right side) - dental model */}
        <motion.div 
          initial={{ scale: 0, rotate: 20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 80, delay: 0.3 }}
          className="absolute top-16 right-4 w-32 h-32 rounded-full border-4 border-blue-200 overflow-hidden shadow-lg z-10"
        >
          <img 
            src="https://images.unsplash.com/photo-1468495244123-6c6c332eeece?auto=format&fit=crop&q=80&w=300" 
            alt="Tish protezi"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Small circle (bottom-left) - dentist chair unit */}
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 80, delay: 0.5 }}
          className="absolute bottom-2 left-10 w-28 h-28 rounded-full border-4 border-blue-300 overflow-hidden shadow-lg z-20"
        >
          <img 
            src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=300" 
            alt="Maison Stomatologiya xonasi"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Aesthetic background curves/lines from mockup */}
        <svg className="absolute inset-0 w-full h-full text-blue-400 opacity-30 pointer-events-none" fill="none">
          <path d="M 10 150 Q 150 50 300 240" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M 40 280 L 260 20" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Text Area */}
      <div className="text-center md:text-left space-y-4 px-2 z-10">
        {/* Indicators */}
        <div className="flex justify-center md:justify-start gap-1.5 h-1">
          <span className="w-5 h-1.5 bg-white rounded-full transition-all duration-300" />
          <span className="w-1.5 h-1.5 bg-blue-300 rounded-full" />
          <span className="w-1.5 h-1.5 bg-blue-300 rounded-full" />
        </div>

        {/* Title Slogan from mock image: "Your Smile Our Top Priority" */}
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-display font-bold tracking-tight leading-tight mt-2 text-white"
        >
          Your Smile <br />
          Our Top Priority
        </motion.h1>

        <p className="text-blue-100 text-xs font-light leading-relaxed max-w-xs mx-auto md:mx-0">
          Maison de Dentiste — zamonaviy texnologiyalar, oliy toifali stomatologlar va siz uchun mutlaqo xavfsiz navbat tizimi.
        </p>
      </div>

      {/* Slide / Start button */}
      <div className="my-4 z-10">
        <motion.div 
          onClick={onStart}
          whileTap={{ scale: 0.98 }}
          className="relative flex items-center bg-white text-blue-600 rounded-full p-1.5 pr-6 shadow-xl cursor-pointer hover:bg-blue-50 transition-colors group"
        >
          {/* Circular arrow badge */}
          <div className="flex justify-center items-center bg-blue-600 text-white rounded-full w-12 h-12 shadow-md">
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <ArrowRight className="w-5 h-5" />
            </motion.div>
          </div>

          <span className="ml-4 text-sm font-semibold tracking-wide flex-1 font-display">
            Start Now
          </span>

          <div className="flex items-center gap-0.5 text-blue-300 group-hover:text-blue-500 transition-colors text-[10px] font-mono">
            <span>&gt;&gt;&gt;</span>
          </div>
        </motion.div>
      </div>

      {/* Safety Note footer */}
      <div className="text-[9px] text-blue-200/80 text-center font-mono flex items-center justify-center gap-1">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
        <span>Telegram WebApp Validated &bull; SSL Encrypted</span>
      </div>
    </div>
  );
}
