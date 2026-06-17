import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Phone, User, ArrowRight, ShieldCheck, CheckCircle2, Sparkles, AlertCircle 
} from "lucide-react";

interface RegistrationViewProps {
  onRegisterComplete: (data: { firstName: string; lastName: string; phone: string }) => Promise<void>;
  isLoading: boolean;
}

export default function RegistrationView({ onRegisterComplete, isLoading }: RegistrationViewProps) {
  const [step, setStep] = useState(1); // 1: Phone, 2: First Name, 3: Surname
  const [phoneVal, setPhoneVal] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Clean raw digits to display phone beautifully as +998 (XX) XXX-XX-XX
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    const val = e.target.value.replace(/\D/g, "");
    if (val.length <= 9) {
      setPhoneVal(val);
    }
  };

  const getFormattedPhone = () => {
    let formatted = "+998 ";
    if (phoneVal.length > 0) {
      const part1 = phoneVal.substring(0, 2);
      const part2 = phoneVal.substring(2, 5);
      const part3 = phoneVal.substring(5, 7);
      const part4 = phoneVal.substring(7, 9);

      if (phoneVal.length <= 2) {
        formatted += `(${part1}`;
      } else if (phoneVal.length <= 5) {
        formatted += `(${part1}) ${part2}`;
      } else if (phoneVal.length <= 7) {
        formatted += `(${part1}) ${part2}-${part3}`;
      } else {
        formatted += `(${part1}) ${part2}-${part3}-${part4}`;
      }
    } else {
      formatted += "(__) ___-__-__";
    }
    return formatted;
  };

  const handleNextStep = () => {
    setErrorMsg("");
    if (step === 1) {
      if (phoneVal.length !== 9) {
        setErrorMsg("Iltimos, telefon raqamingizni to'liq kiriting (9 ta raqam).");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!firstName.trim()) {
        setErrorMsg("Iltimos, ismingizni kiriting.");
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!lastName.trim()) {
        setErrorMsg("Iltimos, familiyangizni kiriting.");
        return;
      }
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    const formattedPhone = `+998${phoneVal}`;
    try {
      await onRegisterComplete({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: formattedPhone
      });
    } catch (err: any) {
      setErrorMsg(err.message || "Tizimda xatolik yuz berdi. Iltimos qayta urining.");
    }
  };

  const currentProgressPercent = (step / 3) * 100;

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 p-6 justify-between font-sans select-none">
      
      {/* Upper branding section resembling a secure telegram bot flow */}
      <div className="space-y-4 shrink-0">
        <div className="flex justify-between items-center">
          <span className="text-[10px] bg-blue-500/20 text-blue-400 font-mono py-0.5 px-2 rounded-full border border-blue-500/30">
            Secure WebApp Registry
          </span>
          <span className="text-xs text-slate-400 font-mono font-bold">Step {step} of 3</span>
        </div>

        {/* Progress pill indicator */}
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
            initial={{ width: "33%" }}
            animate={{ width: `${currentProgressPercent}%` }}
            transition={{ type: "spring", stiffness: 100 }}
          />
        </div>
      </div>

      {/* Main input content container with interactive transitions */}
      <div className="flex-1 flex flex-col justify-center py-6">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step_phone"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-lg">
                  <Phone className="w-5 h-5 animate-pulse" />
                </div>
                <h2 className="text-xl font-bold font-display tracking-tight text-white mt-3">Telefon raqamingiz</h2>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Tibbiy mini-ilovadan foydalanish va shifokor navbatlarini olish uchun telefon raqamingizni tasdiqlang.
                </p>
              </div>

              <div className="space-y-3">
                <div className="relative">
                  {/* Styled formatted mask */}
                  <div className="w-full p-4 bg-slate-900 border border-slate-800 rounded-2xl text-base font-bold font-mono tracking-wider text-blue-400 shadow-inner flex items-center gap-1">
                    <span className="text-slate-500 text-xs select-none uppercase tracking-widest font-sans font-normal mr-2">RAQAMINGIZ:</span>
                    <span>{getFormattedPhone()}</span>
                  </div>
                  {/* Invisible underlying input for raw digits entry */}
                  <input 
                    type="tel"
                    value={phoneVal}
                    onChange={handlePhoneChange}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleNextStep();
                    }}
                    placeholder="901234567"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-text"
                    autoFocus
                  />
                </div>

                <div className="text-[10px] text-slate-500 font-mono leading-relaxed bg-slate-900/50 p-2.5 rounded-xl border border-slate-800 text-center">
                  Uzbekistan kodi (+998) bilan boshlanadi. Raqamlarni tartib bilan yozing.
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step_name"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-lg">
                  <User className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold font-display tracking-tight text-white mt-3">Ismingiz nima?</h2>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Tish davolash retseptlari va shifokorlar bilan muloqotda ismingizdan foydalaniladi.
                </p>
              </div>

              <div className="space-y-3">
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => {
                    setErrorMsg("");
                    setFirstName(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleNextStep();
                  }}
                  placeholder="Masalan: Iroda"
                  className="w-full p-4 bg-slate-900 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-2xl text-sm font-semibold text-white shadow-inner"
                  autoFocus
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step_surname"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-lg">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold font-display tracking-tight text-white mt-3">Familiyangiz nima?</h2>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Klinika navbat hisoboti va tibbiy daftarchangiz xavfsiz holda rasmiylashtirilishi uchun kiritiladi.
                </p>
              </div>

              <div className="space-y-3">
                <input 
                  type="text" 
                  value={lastName}
                  onChange={(e) => {
                    setErrorMsg("");
                    setLastName(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleNextStep();
                  }}
                  placeholder="Masalan: Karimova"
                  className="w-full p-4 bg-slate-900 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-2xl text-sm font-semibold text-white shadow-inner"
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic error alerts */}
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-950/40 border border-red-500/30 text-rose-300 rounded-xl text-xs flex items-start gap-2 leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </div>

      {/* Button footer actions */}
      <div className="space-y-4 shrink-0">
        
        {/* Next step slider button */}
        <motion.button
          onClick={handleNextStep}
          disabled={isLoading}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-4 text-xs font-semibold shadow-xl active:scale-98 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>{step === 3 ? "Tasdiqlash va Ro'yxatdan O'tish" : "Keyingi Qadam"}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </motion.button>

        {/* Secure badge indications */}
        <div className="text-[9px] text-slate-500 text-center font-mono flex items-center justify-center gap-1 py-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Shaxsiy ma'lumotlar HIPAA & GRPC standartlari asosida shifrlanadi</span>
        </div>
      </div>

    </div>
  );
}
