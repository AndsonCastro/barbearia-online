import { supabase } from './supabase';
import { Appointment, AppointmentStatus, Barber, Service } from '../types';

// ── Tipos internos que mapeiam snake_case do banco ──────────────────────────

interface DBAppointment {
  id: string;
  client_name: string;
  client_phone: string;
  service_id: string;
  barber_id: string;
  date: string;
  time: string;
  observations: string;
  status: AppointmentStatus;
  created_at: string;
}

interface DBBarber {
  id: string;
  name: string;
  specialty: string;
  initials: string;
  avatar_color: string;
  available_days: number[];
  work_start: string;
  work_end: string;
  bio: string;
  created_at: string;
}

interface DBService {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  icon: string;
  created_at: string;
}

// ── Mapeadores DB → App ──────────────────────────────────────────────────────

function mapAppointment(row: DBAppointment): Appointment {
  return {
    id: row.id,
    clientName: row.client_name,
    clientPhone: row.client_phone,
    serviceId: row.service_id,
    barberId: row.barber_id,
    date: row.date,
    time: row.time,
    observations: row.observations,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapBarber(row: DBBarber): Barber {
  return {
    id: row.id,
    name: row.name,
    specialty: row.specialty,
    initials: row.initials,
    avatarColor: row.avatar_color,
    availableDays: row.available_days,
    workStart: row.work_start,
    workEnd: row.work_end,
    bio: row.bio,
  };
}

function mapService(row: DBService): Service {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    duration: row.duration,
    price: Number(row.price),
    icon: row.icon,
  };
}

// ── Serviços ─────────────────────────────────────────────────────────────────

export async function getServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('name');
  if (error) throw error;
  return (data as DBService[]).map(mapService);
}

// ── Barbeiros ────────────────────────────────────────────────────────────────

export async function getBarbers(): Promise<Barber[]> {
  const { data, error } = await supabase
    .from('barbers')
    .select('*')
    .order('name');
  if (error) throw error;
  return (data as DBBarber[]).map(mapBarber);
}

// ── Agendamentos (admin) ─────────────────────────────────────────────────────

export async function getAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .order('date', { ascending: true })
    .order('time', { ascending: true });
  if (error) throw error;
  return (data as DBAppointment[]).map(mapAppointment);
}

// ── Criar agendamento (público) ──────────────────────────────────────────────

export async function createAppointment(
  appointment: Omit<Appointment, 'id' | 'createdAt'>
): Promise<Appointment> {
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      client_name: appointment.clientName,
      client_phone: appointment.clientPhone,
      service_id: appointment.serviceId,
      barber_id: appointment.barberId,
      date: appointment.date,
      time: appointment.time,
      observations: appointment.observations,
      status: 'agendado',
    })
    .select()
    .single();
  if (error) throw error;
  return mapAppointment(data as DBAppointment);
}

// ── Atualizar status ─────────────────────────────────────────────────────────

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<void> {
  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}

// ── Deletar ──────────────────────────────────────────────────────────────────

export async function deleteAppointment(id: string): Promise<void> {
  const { error } = await supabase
    .from('appointments')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// ── Verificar conflito de horário ────────────────────────────────────────────

export async function isTimeSlotBooked(
  barberId: string,
  date: string,
  time: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('appointments')
    .select('id')
    .eq('barber_id', barberId)
    .eq('date', date)
    .eq('time', time)
    .neq('status', 'cancelado')
    .limit(1);
  if (error) throw error;
  return (data?.length ?? 0) > 0;
}
