import express from "express";
import path from "path";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { createServer as createViteServer } from "vite";
import { DentalDatabase } from "./server/db";
import { initTelegramBot } from "./server/telegramBot";
import { GoogleGenAI } from "@google/genai";

// Read environment variables
const JWT_SECRET = process.env.JWT_SECRET || "maison_de_dentiste_shhh_secret";
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "DEMO_TOKEN_PLEASE_SET_IN_SECRETS";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Initialize Server-Side Gemini API securely as defined in Gemini Guidelines
let ai: GoogleGenAI | null = null;
if (GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': "aistudio-build",
      }
    }
  });
}

const app = express();
const PORT = 3000;

app.use(express.json());

// SECURITY POLICIES: Clean output header helpers to protect against Clickjacking, XSS & MIME-Sniffing
app.use((req, res, next) => {
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Helper: Telegram WebApp Data (initData) verification function
function verifyTelegramInitData(initDataString: string, botToken: string): boolean {
  if (!initDataString) {
    // Graceful developer mode for browser and sandbox previews
    console.log("Telegram initData is empty. Allowing demo login for sandbox preview.");
    return true;
  }
  if (botToken === "DEMO_TOKEN_PLEASE_SET_IN_SECRETS") {
    // Graceful developer mode for sandbox previews
    return true;
  }
  try {
    const params = new URLSearchParams(initDataString);
    const hash = params.get("hash");
    if (!hash) return false;

    // Ordered alphabetic key gathering
    const keys = Array.from(params.keys()).filter(k => k !== "hash").sort();
    const dataCheckString = keys.map(key => `${key}=${params.get(key)}`).join("\n");

    // Compute cryptographic signature
    const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
    const calculatedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

    return calculatedHash === hash;
  } catch (err) {
    console.error("Telegram initData security validation failed:", err);
    return false;
  }
}

// REST Auth verify header middleware
function authenticateJWT(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Xavfsizlik xatoligi: JWT token topilmadi." });
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    (req as any).user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: "JWT token muddati o'tgan yoki yaroqsiz." });
  }
}

/**
 * -----------------------------------------------------------------------------
 * API ROUTINGS (EXPRESS ENDPOINTS)
 * -----------------------------------------------------------------------------
 */

// 1. Telegram Authorization & Verification Endpoint
app.post("/api/auth/telegram-verify", async (req, res) => {
  const { initData, rawUser } = req.body;

  // Verify signature
  const isValid = verifyTelegramInitData(initData, TELEGRAM_BOT_TOKEN);

  if (!isValid) {
    res.status(400).json({ error: "Telegram ma'lumotlarini tekshirish muvaffaqiyatsiz tugadi." });
    return;
  }

  // Parse user info securely
  let telegramUser = rawUser;
  if (initData && !telegramUser) {
    try {
      const params = new URLSearchParams(initData);
      const userStr = params.get("user");
      if (userStr) {
        telegramUser = JSON.parse(userStr);
      }
    } catch (e) {
      console.error("Error parsing user from initData:", e);
    }
  }

  // Fallback to sample user if telegramUser is absent (e.g. testing in plain browser iframe)
  const userId = telegramUser?.id ? String(telegramUser.id) : "demo_user";
  const defaultFullName = telegramUser?.first_name 
    ? `${telegramUser.first_name} ${telegramUser.last_name || ""}`.trim()
    : "Hello Antony";
  const username = telegramUser?.username || "anthony_dental";

  try {
    // 1. Check if the user already exists in the database
    const existingPatients = await DentalDatabase.query("SELECT * FROM patients WHERE id = $1", [userId]);
    let activeUser;

    if (existingPatients && existingPatients.length > 0) {
      // User exists, retrieve their stored information (preserve custom registered phone/name!)
      activeUser = existingPatients[0];
    } else {
      // User does not exist, insert initial default details
      // We store a placeholder phone initially so that we can trigger onboarding/registration if they want
      const defaultPhone = "+998901234567"; 
      await DentalDatabase.query(
        "INSERT INTO patients (id, name, phone, telegram_username, created_at) VALUES ($1, $2, $3, $4, $5)",
        [userId, defaultFullName, defaultPhone, username, new Date().toISOString()]
      );
      activeUser = {
        id: userId,
        name: defaultFullName,
        phone: defaultPhone,
        telegram_username: username,
        created_at: new Date().toISOString()
      };
    }

    // Formulate JWT Session for the validated patient
    const token = jwt.sign(
      { 
        id: activeUser.id, 
        name: activeUser.name, 
        username: activeUser.telegram_username || username,
        role: "patient"
      }, 
      JWT_SECRET, 
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: activeUser.id,
        name: activeUser.name,
        username: activeUser.telegram_username || username,
        phone: activeUser.phone
      },
      environment: TELEGRAM_BOT_TOKEN === "DEMO_TOKEN_PLEASE_SET_IN_SECRETS" ? "sandbox-demo" : "secure-telegram"
    });
  } catch (error) {
    console.error("Auth query error:", error);
    res.status(500).json({ error: "Tizimga kirishda xatolik yuz berdi." });
  }
});

// 1.5 Secure Profile Update / Onboarding registration endpoint
app.post("/api/auth/update-profile", authenticateJWT, async (req, res) => {
  const user = (req as any).user;
  const { firstName, lastName, phone } = req.body;

  if (!firstName || !lastName || !phone) {
    res.status(400).json({ error: "Ism, Familiya va Telefon raqami kiritilishi shart." });
    return;
  }

  try {
    const fullName = `${firstName.trim()} ${lastName.trim()}`;
    await DentalDatabase.query(
      "INSERT INTO patients (id, name, phone, telegram_username, created_at) VALUES ($1, $2, $3, $4, $5)",
      [user.id, fullName, phone, user.username || "", new Date().toISOString()]
    );

    const token = jwt.sign(
      { 
        id: user.id, 
        name: fullName, 
        username: user.username,
        role: "patient"
      }, 
      JWT_SECRET, 
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: fullName,
        username: user.username,
        phone
      }
    });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ error: "Profilni yangilashda xatolik yuz berdi." });
  }
});

// 2. Mock login as Admin (for doctors to access control panel in simple way)
app.post("/api/auth/doctor-login", (req, res) => {
  const { username, password } = req.body;
  
  // Safe authentication matching admin
  if (username === "admin" && password === "dentist2026") {
    const token = jwt.sign(
      { 
        id: "doctor_admin", 
        name: "Doctor Administrator", 
        role: "admin"
      }, 
      JWT_SECRET, 
      { expiresIn: "1d" }
    );
    res.json({ success: true, token });
  } else {
    res.status(401).json({ error: "Parol yoki login xato." });
  }
});

// 3. Get list of available doctors (seeded)
app.get("/api/doctors", async (req, res) => {
  try {
    const doctors = await DentalDatabase.query("SELECT * FROM doctors");
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: "Doctor ma'lumotlarini yuklashda xatolik." });
  }
});

// 4. Get active queues/appointments (parameterized to prevent leaks)
app.get("/api/appointments", authenticateJWT, async (req, res) => {
  const user = (req as any).user;
  try {
    let appointments;
    if (user.role === "admin") {
      appointments = await DentalDatabase.query("SELECT * FROM appointments");
    } else {
      appointments = await DentalDatabase.query(
        "SELECT * FROM appointments WHERE patient_id = $1",
        [user.id]
      );
    }
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: "Navbatlarni olishda xatolik yuz berdi." });
  }
});

// 5. Booking an Appointment
app.post("/api/appointments/book", authenticateJWT, async (req, res) => {
  const user = (req as any).user;
  const { doctorId, date, time, reason, phone, name } = req.body;

  if (!doctorId || !date || !time) {
    res.status(400).json({ error: "Xatolik: Barcha maydonlar to'ldirilishi shart." });
    return;
  }

  try {
    // 1. Fetch Doctor details securely
    const docQuery = await DentalDatabase.query("SELECT * FROM doctors WHERE id = $1", [doctorId]);
    if (docQuery.length === 0) {
      res.status(404).json({ error: "Shifokor topilmadi." });
      return;
    }
    const doctorObj = docQuery[0];

    // 2. Validate current slot conflict
    const existing = await DentalDatabase.query("SELECT * FROM appointments");
    const conflict = existing.find(
      (a: any) => a.doctor_id === doctorId && a.appointment_date === date && a.appointment_time === time && a.status !== "cancelled"
    );

    if (conflict) {
      res.status(400).json({ error: "Kechirasiz, ushbu vaqt band qilingan. Iltimos, boshqa vaqtni tanlang." });
      return;
    }

    // 3. Sourcing true registered profile from database if available
    const patients = await DentalDatabase.query("SELECT * FROM patients WHERE id = $1", [user.id]);
    const patientObj = patients && patients.length > 0 ? patients[0] : null;

    const appointmentId = `app_${Date.now()}`;
    const patientName = name || (patientObj ? patientObj.name : user.name);
    const patientPhone = phone || (patientObj ? patientObj.phone : "+998901234567");

    const result = await DentalDatabase.query(
      "INSERT INTO appointments (id, patient_id, patient_name, patient_phone, doctor_id, doctor_name, appointment_date, appointment_time, status, reason) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)",
      [
        appointmentId, 
        user.id, 
        patientName, 
        patientPhone, 
        doctorId, 
        doctorObj.name, 
        date, 
        time, 
        "approved", // Approve immediately for amazing smooth UX
        reason || "Dental Treatment"
      ]
    );

    res.json({
      success: true,
      message: "Navbatingiz muvaffaqiyatli band qilindi!",
      appointment: result[0]
    });
  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({ error: "Band qilishda kutilmagan xatolik yuz berdi." });
  }
});

// 6. Manage Appointment via Admin controls (Doctor Dashboard)
app.post("/api/admin/appointments/update-status", authenticateJWT, async (req, res) => {
  const user = (req as any).user;
  if (user.role !== "admin") {
    res.status(403).json({ error: "Ushbu amalni bajarish ruxsati faqat shifokor/admin uchun doir." });
    return;
  }

  const { appointmentId, status } = req.body;
  if (!appointmentId || !status) {
    res.status(400).json({ error: "Ma'lumotlar etarli emas." });
    return;
  }

  try {
    const updated = await DentalDatabase.query(
      "UPDATE appointments SET status = $1 WHERE id = $2",
      [status, appointmentId]
    );
    res.json({ success: true, updated: updated[0] });
  } catch (err) {
    res.status(500).json({ error: "Amalni bajarishda xatolik." });
  }
});

// 7. Reschedule / Change slot
app.post("/api/appointments/reschedule", authenticateJWT, async (req, res) => {
  const user = (req as any).user;
  const { appointmentId, date, time } = req.body;

  try {
    const updated = await DentalDatabase.query(
      "UPDATE appointments SET appointment_date = $1, appointment_time = $2 WHERE id = $3",
      [date, time, appointmentId]
    );
    res.json({ success: true, updated: updated[0] });
  } catch (err) {
    res.status(500).json({ error: "Navbatni o'zgartirish muvaffaqiyatsiz bo'ldi." });
  }
});

// 8. Server-Side AI Consultations via Gemini-3.5-flash
app.post("/api/gemini/consult", async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    res.status(400).json({ error: "Sarlavha yozilmagan." });
    return;
  }

  if (!ai) {
    // Elegant system instruction simulated fallback if token is not defined yet
    const simulatedAnswers = [
      "Stomatologik maslahat: Tishlaringizni kuniga kamida 2 marta pasta bilan yuving. Maison de Dentiste klinikamizda barcha muolajalar xavfsiz va og'riqsizdir.",
      "Tish og'rig'i biron infeksiya rivojlanayotganidan darak bo'lishi mumkin. Ilova orqali Dr. Johan Smit yoki Dr. Riya Dasli qabuliga navbat oling.",
      "Maison de Dentiste ilovasi orqali siz real vaqt rejimida shifokorlarni ko'rishingiz, navbat va slot band qilishingiz mumkin.",
      "Tish emalini saqlab qolish uchun nordon va shakar miqdori ko'p bo'lgan eguliklarni kamaytirish xizmat qiladi."
    ];
    const randomIndex = Math.floor(Math.random() * simulatedAnswers.length);
    res.json({
      text: `[DEBUG - Iltimos, Secrets orqali GEMINI_API_KEY ni faollashtiring] \n\n${simulatedAnswers[randomIndex]}`,
    });
    return;
  }

  try {
    const chatHistoryParts = (history || []).map((h: any) => {
      return {
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      };
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...chatHistoryParts,
        { text: message }
      ],
      config: {
        systemInstruction: `Siz 'Maison de Dentiste' nomli zamonaviy stomatologiya klinikasining aqlli tibbiy konsultantisisiz.
        Bemorlarga tish parvarishi, tish og'rig'i, qo'yiladigan muolajalar (Braces, Gingivitis, Treatment, Dentures) bo'yicha maslahat bering.
        Faqat stomatologik mavzularda maslahat bering va juda mehribon, professional tilda yordam ko'rsating.
        Maison de Dentiste shifokorlari: Dr. Johan Smit (Cosmetic dentistry), Dr. Riya Dasli (Orthodontics), Dr. Bernard Bliss (Hygiene) lar haqida ham tavsiya berishingiz mumkin`
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini query error:", err);
    res.status(500).json({ error: "Gemini AI maslahatini yuklashda muammo yuz berdi." });
  }
});

/**
 * -----------------------------------------------------------------------------
 * VITE + EXPRESS ENTRY POINT HANDLER
 * -----------------------------------------------------------------------------
 */

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite development preview server middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static compiled UI bundle files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Initialize background Telegram long-polling bot
  initTelegramBot(TELEGRAM_BOT_TOKEN);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Maison de Dentiste server is executing on port http://0.0.0.0:${PORT}`);
  });
}

startServer();
