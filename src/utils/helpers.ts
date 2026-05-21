import { Barber } from '../types';
import { isTimeSlotBooked } from '../lib/api';

export function generateTimeSlots(start: string, end: string, intervalMinutes = 30): string[] {
  const slots: string[] = [];
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let cur = sh * 60 + sm;
  const last = eh * 60 + em;
  while (cur < last) {
    const h = String(Math.floor(cur / 60)).padStart(2, '0');
    const m = String(cur % 60).padStart(2, '0');
    slots.push(`${h}:${m}`);
    cur += intervalMinutes;
  }
  return slots;
}

export function isBarberAvailableOnDate(barber: Barber, date: string): boolean {
  if (!date) return false;
  const dayOfWeek = new Date(date + 'T00:00:00').getDay();
  return barber.availableDays.includes(dayOfWeek);
}

export async function getAvailableSlots(barber: Barber, date: string): Promise<string[]> {
  const dayOfWeek = new Date(date + 'T00:00:00').getDay();
  if (!barber.availableDays.includes(dayOfWeek)) return [];
  const all = generateTimeSlots(barber.workStart, barber.workEnd);
  const results = await Promise.all(
    all.map(slot => isTimeSlotBooked(barber.id, date, slot))
  );
  return all.filter((_, i) => !results[i]);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function formatPrice(price: number): string {
  return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatPhone(phone: string): string {
  const d = phone.replace(/\D/g, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return phone;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function getMinDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getMaxDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 60);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDayName(day: number): string {
  return ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][day];
}

export function getDayFullName(day: number): string {
  return ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'][day];
}
