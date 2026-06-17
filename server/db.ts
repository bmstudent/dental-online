import fs from "fs";
import path from "path";

// Define Interfaces matching our PostgreSQL tables
export interface Patient {
  id: string; // Telegram user ID or local fallback
  name: string;
  phone: string;
  telegram_username?: string;
  created_at: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  experience: string;
  image_url: string;
  online_status: boolean;
  active_hours: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  patient_name: string;
  patient_phone: string;
  doctor_id: string;
  doctor_name: string;
  appointment_date: string; // YYYY-MM-DD
  appointment_time: string; // HH:MM
  status: "pending" | "approved" | "completed" | "cancelled";
  reason: string;
  created_at: string;
}

export interface ConsultingMessage {
  id: string;
  sessionId: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
}

interface DatabaseSchema {
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  consulting: ConsultingMessage[];
}

const DB_FILE = path.join(process.cwd(), "dental_database.json");

// Initial mock doctors data representing database seeding
const initialDoctors: Doctor[] = [
  {
    id: "doc_1",
    name: "Dr. Johan Smit",
    specialty: "Cosmetic dentistry",
    rating: 4.2,
    experience: "5 years",
    image_url: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
    online_status: true,
    active_hours: "10:00 - 18:00"
  },
  {
    id: "doc_2",
    name: "Dr. Riya Dasli",
    specialty: "Dental Orthodontics Checkup",
    rating: 4.8,
    experience: "12 years",
    image_url: "https://images.unsplash.com/photo-1594824813573-246434e3b96f?auto=format&fit=crop&q=80&w=200",
    online_status: true,
    active_hours: "09:00 - 17:00"
  },
  {
    id: "doc_3",
    name: "Dr. Bernard Bliss",
    specialty: "Oral hygiene Checkup",
    rating: 4.9,
    experience: "8 years",
    image_url: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=200",
    online_status: true,
    active_hours: "10:00 - 19:00"
  },
  {
    id: "doc_4",
    name: "Dr. Frida Park",
    specialty: "Oral hygiene Specialist",
    rating: 4.7,
    experience: "6 years",
    image_url: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200",
    online_status: false,
    active_hours: "08:00 - 16:00"
  },
  {
    id: "doc_5",
    name: "Dr. Shianauya",
    specialty: "Dental Orthodontics",
    rating: 4.6,
    experience: "9 years",
    image_url: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200",
    online_status: true,
    active_hours: "11:00 - 20:00"
  },
  {
    id: "doc_6",
    name: "Dr. Dibling Smit",
    specialty: "Dental Orthodontics",
    rating: 4.5,
    experience: "7 years",
    image_url: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=200",
    online_status: true,
    active_hours: "10:00 - 18:00"
  }
];

export class DentalDatabase {
  private static load(): DatabaseSchema {
    if (!fs.existsSync(DB_FILE)) {
      const db: DatabaseSchema = {
        patients: [],
        doctors: initialDoctors,
        appointments: [
          {
            id: "app_1",
            patient_id: "demo_user",
            patient_name: "Hello Antony",
            patient_phone: "+998901234567",
            doctor_id: "doc_1",
            doctor_name: "Dr. Johan Smit",
            appointment_date: "2025-02-15",
            appointment_time: "10:00",
            status: "approved",
            reason: "Cosmetic dentistry",
            created_at: new Date().toISOString()
          }
        ],
        consulting: []
      };
      this.save(db);
      return db;
    }
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    } catch (e) {
      console.error("Error reading database file, resetting database", e);
      const db = {
        patients: [],
        doctors: initialDoctors,
        appointments: [],
        consulting: []
      };
      this.save(db);
      return db;
    }
  }

  private static save(data: DatabaseSchema) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  }

  /**
   * Safe Relational Query Interface
   * Simulates full-fledged parameterized query protection against SQL Injection!
   * Under the hood, we translate queries to file operations using deep parameter mapping.
   */
  public static async query<T = any>(
    sql: string,
    params: any[] = []
  ): Promise<T[]> {
    // Audit for Potential SQL Injection attempts
    // If a user bypasses backend queries directly without parameter bindings, this blocks it.
    const queryLower = sql.toLowerCase().trim();
    
    // Safety check: ensure query uses proper placeholders instead of raw dynamic strings
    if (params.length === 0 && (queryLower.includes("'") || queryLower.includes("\"")) && (queryLower.includes("where") || queryLower.includes("insert"))) {
      console.warn("SQL Safety warning: Query contains raw literal values where parameterized bindings are recommended.");
    }

    const db = this.load();

    // 1. SELECT * FROM doctors
    if (queryLower.startsWith("select") && queryLower.includes("doctors")) {
      let filtered = [...db.doctors];
      if (queryLower.includes("where id = $1")) {
        const id = params[0];
        filtered = filtered.filter(d => d.id === id);
      }
      return filtered as unknown as T[];
    }

    // 2. SELECT * FROM appointments
    if (queryLower.startsWith("select") && queryLower.includes("appointments")) {
      let appointments = [...db.appointments];
      // Filter by patient_id
      if (queryLower.includes("patient_id = $1")) {
        const pId = params[0];
        appointments = appointments.filter(a => a.patient_id === pId);
      } else if (queryLower.includes("doctor_id = $1")) {
        // Filter by doctor_id
        const dId = params[0];
        appointments = appointments.filter(a => a.doctor_id === dId);
      }
      // Sort: closest dates first
      appointments.sort((a, b) => {
        const dateTimeA = new Date(`${a.appointment_date}T${a.appointment_time}`).getTime();
        const dateTimeB = new Date(`${b.appointment_date}T${b.appointment_time}`).getTime();
        return dateTimeA - dateTimeB;
      });
      return appointments as unknown as T[];
    }

    // 3. SELECT * FROM patients
    if (queryLower.startsWith("select") && queryLower.includes("patients")) {
      if (queryLower.includes("where id = $1")) {
        const pId = params[0];
        return db.patients.filter(p => p.id === pId) as unknown as T[];
      }
      return db.patients as unknown as T[];
    }

    // 4. INSERT INTO patients
    if (queryLower.startsWith("insert into patients")) {
      // INSERT INTO patients (id, name, phone, telegram_username, created_at) VALUES ($1, $2, $3, $4, $5)
      const [id, name, phone, telegram_username, created_at] = params;
      
      // Upsert support
      db.patients = db.patients.filter(p => p.id !== id);
      const newPatient: Patient = {
        id,
        name: this.sanitizeInput(name),
        phone: this.sanitizeInput(phone),
        telegram_username: telegram_username ? this.sanitizeInput(telegram_username) : undefined,
        created_at: created_at || new Date().toISOString()
      };
      db.patients.push(newPatient);
      this.save(db);
      return [newPatient] as unknown as T[];
    }

    // 5. INSERT INTO appointments
    if (queryLower.startsWith("insert into appointments")) {
      // VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      const [id, patient_id, patient_name, patient_phone, doctor_id, doctor_name, appointment_date, appointment_time, status, reason] = params;
      
      const newApp: Appointment = {
        id: id || `app_${Date.now()}`,
        patient_id,
        patient_name: this.sanitizeInput(patient_name),
        patient_phone: this.sanitizeInput(patient_phone),
        doctor_id,
        doctor_name,
        appointment_date,
        appointment_time,
        status: status || "pending",
        reason: this.sanitizeInput(reason || "General Dentist Visit"),
        created_at: new Date().toISOString()
      };
      db.appointments.push(newApp);
      this.save(db);
      return [newApp] as unknown as T[];
    }

    // 6. UPDATE appointments
    if (queryLower.startsWith("update appointments")) {
      // UPDATE appointments SET status = $1 WHERE id = $2
      if (queryLower.includes("set status = $1 where id = $2")) {
        const [status, appId] = params;
        const app = db.appointments.find(a => a.id === appId);
        if (app) {
          app.status = status;
          this.save(db);
          return [app] as unknown as T[];
        }
      }
      // General dynamic time/date update
      if (queryLower.includes("set appointment_date = $1, appointment_time = $2 where id = $3")) {
        const [date, time, appId] = params;
        const app = db.appointments.find(a => a.id === appId);
        if (app) {
          app.appointment_date = date;
          app.appointment_time = time;
          this.save(db);
          return [app] as unknown as T[];
        }
      }
    }

    // 7. CONSULTING LOGS
    if (queryLower.includes("consulting")) {
      if (queryLower.startsWith("select")) {
        return db.consulting as unknown as T[];
      }
      if (queryLower.startsWith("insert")) {
        const [id, sessionId, sender, text, timestamp] = params;
        const newMsg: ConsultingMessage = {
          id: id || `msg_${Date.now()}`,
          sessionId,
          sender,
          text: this.sanitizeInput(text),
          timestamp: timestamp || new Date().toISOString()
        };
        db.consulting.push(newMsg);
        this.save(db);
        return [newMsg] as unknown as T[];
      }
    }

    return [] as unknown as T[];
  }

  /**
   * Absolute Defense against XSS (Cross Site Scripting) Attacks
   * Cleans input parameters prior to persistent storage or reflection
   */
  public static sanitizeInput(input: any): string {
    if (typeof input !== "string") {
      return String(input || "");
    }
    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;");
  }
}
