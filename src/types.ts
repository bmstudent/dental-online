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

export interface Patient {
  id: string;
  name: string;
  phone: string;
  telegram_username?: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  patient_name: string;
  patient_phone: string;
  doctor_id: string;
  doctor_name: string;
  appointment_date: string;
  appointment_time: string;
  status: "pending" | "approved" | "completed" | "cancelled";
  reason: string;
  created_at: string;
}

export interface ConsultingMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
}
