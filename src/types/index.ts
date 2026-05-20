export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number; // minutos
  price: number;
  icon: string;
}

export interface Barber {
  id: string;
  name: string;
  specialty: string;
  initials: string;
  avatarColor: string;
  availableDays: number[]; // 0=Dom, 1=Seg, ..., 6=Sáb
  workStart: string; // "09:00"
  workEnd: string;   // "19:00"
  bio: string;
}

export type AppointmentStatus = 'agendado' | 'confirmado' | 'concluido' | 'cancelado';

export interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceId: string;
  barberId: string;
  date: string;       // "YYYY-MM-DD"
  time: string;       // "HH:MM"
  observations: string;
  status: AppointmentStatus;
  createdAt: string;  // ISO string
}
