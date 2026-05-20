import { Appointment, AppointmentStatus } from '../types';
import { services } from '../data/services';
import { barbers } from '../data/barbers';

const STORAGE_KEY = 'barbearia_appointments';

export function getAppointments(): Appointment[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data) as Appointment[];
  } catch {
    return [];
  }
}

export function saveAppointment(appointment: Appointment): void {
  const appointments = getAppointments();
  appointments.push(appointment);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

export function updateAppointmentStatus(id: string, status: AppointmentStatus): void {
  const appointments = getAppointments();
  const index = appointments.findIndex(a => a.id === id);
  if (index !== -1) {
    appointments[index].status = status;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  }
}

export function deleteAppointment(id: string): void {
  const filtered = getAppointments().filter(a => a.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function isTimeSlotBooked(barberId: string, date: string, time: string): boolean {
  return getAppointments().some(
    a =>
      a.barberId === barberId &&
      a.date === date &&
      a.time === time &&
      a.status !== 'cancelado'
  );
}

function makeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function seedSampleData(): void {
  if (getAppointments().length > 0) return;

  const today = new Date();
  const fmt = (d: Date) => d.toISOString().split('T')[0];

  const d0 = fmt(today);
  const d1 = fmt(new Date(today.getTime() + 86400000));
  const d2 = fmt(new Date(today.getTime() + 2 * 86400000));

  const samples: Appointment[] = [
    {
      id: makeId(),
      clientName: 'João Pedro Silva',
      clientPhone: '85988001234',
      serviceId: services[0].id,
      barberId: barbers[0].id,
      date: d0,
      time: '09:00',
      observations: '',
      status: 'confirmado',
      createdAt: new Date().toISOString(),
    },
    {
      id: makeId(),
      clientName: 'Marcos Alves',
      clientPhone: '85977005678',
      serviceId: services[2].id,
      barberId: barbers[1].id,
      date: d0,
      time: '10:00',
      observations: 'Barba estilo lenhador',
      status: 'agendado',
      createdAt: new Date().toISOString(),
    },
    {
      id: makeId(),
      clientName: 'Felipe Rodrigues',
      clientPhone: '85966009012',
      serviceId: services[4].id,
      barberId: barbers[1].id,
      date: d0,
      time: '11:00',
      observations: '',
      status: 'agendado',
      createdAt: new Date().toISOString(),
    },
    {
      id: makeId(),
      clientName: 'Bruno Carvalho',
      clientPhone: '85955003456',
      serviceId: services[1].id,
      barberId: barbers[2].id,
      date: d1,
      time: '10:30',
      observations: '',
      status: 'agendado',
      createdAt: new Date().toISOString(),
    },
    {
      id: makeId(),
      clientName: 'André Costa',
      clientPhone: '85944007890',
      serviceId: services[0].id,
      barberId: barbers[3].id,
      date: d1,
      time: '09:30',
      observations: 'Preferência por tesoura',
      status: 'agendado',
      createdAt: new Date().toISOString(),
    },
    {
      id: makeId(),
      clientName: 'Ricardo Lima',
      clientPhone: '85933001234',
      serviceId: services[5].id,
      barberId: barbers[0].id,
      date: d2,
      time: '14:00',
      observations: '',
      status: 'agendado',
      createdAt: new Date().toISOString(),
    },
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
}
