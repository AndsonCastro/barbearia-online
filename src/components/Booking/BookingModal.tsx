import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Check, User, Phone, MessageSquare, Clock, Scissors, Loader2 } from 'lucide-react';
import { Service, Barber, Appointment } from '../../types';
import { getServices, getBarbers, createAppointment } from '../../lib/api';
import {
  getAvailableSlots,
  formatPrice,
  formatDate,
  getMinDate,
  getMaxDate,
  getDayName,
  isBarberAvailableOnDate,
} from '../../utils/helpers';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preSelectedService?: Service | null;
}

type Step = 'service' | 'barber' | 'date' | 'time' | 'info' | 'success';

const STEPS: Step[] = ['service', 'barber', 'date', 'time', 'info'];
const STEP_LABELS = ['Serviço', 'Barbeiro', 'Data', 'Horário', 'Dados'];

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, preSelectedService }) => {
  const [step, setStep] = useState<Step>('service');
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [observations, setObservations] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedAppointment, setSavedAppointment] = useState<Appointment | null>(null);

  // Carrega barbeiros e serviços do Supabase ao abrir o modal
  useEffect(() => {
    if (!isOpen) return;

    setSelectedService(preSelectedService ?? null);
    setSelectedBarber(null);
    setSelectedDate('');
    setSelectedTime('');
    setClientName('');
    setClientPhone('');
    setObservations('');
    setErrors({});
    setSavedAppointment(null);
    setStep(preSelectedService ? 'barber' : 'service');
    setCalMonth(new Date().getMonth());
    setCalYear(new Date().getFullYear());
    document.body.style.overflow = 'hidden';

    setIsLoadingData(true);
    Promise.all([getServices(), getBarbers()])
      .then(([svcs, brbs]) => {
        setServices(svcs);
        setBarbers(brbs);
        // Se veio com serviço pré-selecionado, atualiza com dados frescos do banco
        if (preSelectedService) {
          const fresh = svcs.find(s => s.id === preSelectedService.id);
          if (fresh) setSelectedService(fresh);
        }
      })
      .catch(err => console.error('Erro ao carregar dados:', err))
      .finally(() => setIsLoadingData(false));

    return () => { document.body.style.overflow = ''; };
  }, [isOpen, preSelectedService]);

  // Busca horários disponíveis quando barbeiro ou data muda
  useEffect(() => {
    if (!selectedBarber || !selectedDate) return;
    setSelectedTime('');
    setIsSlotsLoading(true);
    getAvailableSlots(selectedBarber, selectedDate)
      .then(setAvailableSlots)
      .catch(err => { console.error('Erro ao buscar horários:', err); setAvailableSlots([]); })
      .finally(() => setIsSlotsLoading(false));
  }, [selectedBarber, selectedDate]);

  const currentIdx = STEPS.indexOf(step as Step);

  const goNext = () => {
    if (step === 'info') { handleConfirm(); return; }
    const next = STEPS[currentIdx + 1];
    if (next) setStep(next);
  };

  const goBack = () => {
    const prev = STEPS[currentIdx - 1];
    if (prev) setStep(prev);
  };

  const canGoNext = () => {
    if (step === 'service') return !!selectedService;
    if (step === 'barber') return !!selectedBarber;
    if (step === 'date') return !!selectedDate && (selectedBarber ? isBarberAvailableOnDate(selectedBarber, selectedDate) : false);
    if (step === 'time') return !!selectedTime;
    return true;
  };

  const handleConfirm = async () => {
    const newErrors: Record<string, string> = {};
    if (!clientName.trim()) newErrors.clientName = 'Nome é obrigatório';
    if (!clientPhone.trim()) newErrors.clientPhone = 'Telefone é obrigatório';
    else if (clientPhone.replace(/\D/g, '').length < 10) newErrors.clientPhone = 'Telefone inválido (mínimo 10 dígitos)';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) return;

    setIsSubmitting(true);
    try {
      const appointment = await createAppointment({
        clientName: clientName.trim(),
        clientPhone: clientPhone.replace(/\D/g, ''),
        serviceId: selectedService.id,
        barberId: selectedBarber.id,
        date: selectedDate,
        time: selectedTime,
        observations: observations.trim(),
        status: 'agendado',
      });
      setSavedAppointment(appointment);
      setStep('success');
    } catch (err) {
      console.error('Erro ao criar agendamento:', err);
      setErrors({ submit: 'Erro ao confirmar agendamento. Tente novamente.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const todayDate = new Date();
  const minDate = getMinDate();
  const maxDate = getMaxDate();
  const calFirstDay = new Date(calYear, calMonth, 1).getDay();
  const calDaysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calCanPrevMonth = calYear > todayDate.getFullYear() || (calYear === todayDate.getFullYear() && calMonth > todayDate.getMonth());
  const maxD = new Date(maxDate + 'T00:00:00');
  const calCanNextMonth = calYear < maxD.getFullYear() || (calYear === maxD.getFullYear() && calMonth < maxD.getMonth());
  const MONTH_NAMES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl"
        style={{ backgroundColor: '#0f0f0f', border: '1px solid #222' }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 px-5 pt-5 pb-4"
          style={{ backgroundColor: '#0f0f0f', borderBottom: '1px solid #1e1e1e' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Scissors className="w-4 h-4" style={{ color: '#c9a84c' }} />
              <h2
                className="text-lg font-bold"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Agendar Horário
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full transition-colors"
              style={{ color: '#888' }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#222';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#888';
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress bar */}
          {step !== 'success' && (
            <div className="flex items-center gap-1.5">
              {STEPS.map((s, i) => (
                <React.Fragment key={s}>
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                      style={{
                        backgroundColor: i < currentIdx ? '#c9a84c' : i === currentIdx ? '#c9a84c' : '#222',
                        color: i <= currentIdx ? '#0a0a0a' : '#555',
                      }}
                    >
                      {i < currentIdx ? <Check className="w-3.5 h-3.5" /> : i + 1}
                    </div>
                    <span
                      className="text-[9px] font-medium hidden sm:block"
                      style={{ color: i <= currentIdx ? '#c9a84c' : '#444' }}
                    >
                      {STEP_LABELS[i]}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className="flex-1 h-0.5 mb-3 transition-all duration-300"
                      style={{ backgroundColor: i < currentIdx ? '#c9a84c' : '#222' }}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        <div className="p-5">
          {/* Loading inicial */}
          {isLoadingData && step !== 'success' && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#c9a84c' }} />
            </div>
          )}

          {/* ── STEP: SERVICE ── */}
          {!isLoadingData && step === 'service' && (
            <div>
              <h3 className="text-base font-semibold mb-4" style={{ color: '#ccc' }}>
                Escolha o serviço desejado
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {services.map(service => {
                  const selected = selectedService?.id === service.id;
                  return (
                    <button
                      key={service.id}
                      onClick={() => { setSelectedService(service); goNext(); }}
                      className="text-left p-4 rounded-xl border transition-all duration-200"
                      style={{
                        backgroundColor: selected ? 'rgba(201,168,76,0.1)' : '#1a1a1a',
                        borderColor: selected ? '#c9a84c' : '#2a2a2a',
                      }}
                      onMouseEnter={e => {
                        if (!selected) {
                          e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)';
                          e.currentTarget.style.backgroundColor = '#1e1e1e';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!selected) {
                          e.currentTarget.style.borderColor = '#2a2a2a';
                          e.currentTarget.style.backgroundColor = '#1a1a1a';
                        }
                      }}
                    >
                      <span className="text-2xl block mb-2">{service.icon}</span>
                      <span className="font-semibold block">{service.name}</span>
                      <span className="text-xs block mt-1 leading-relaxed" style={{ color: '#888' }}>
                        {service.description}
                      </span>
                      <div className="flex items-center justify-between mt-3">
                        <span className="flex items-center gap-1 text-xs" style={{ color: '#666' }}>
                          <Clock className="w-3 h-3" />
                          {service.duration} min
                        </span>
                        <span className="font-bold text-sm" style={{ color: '#c9a84c' }}>
                          {formatPrice(service.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── STEP: BARBER ── */}
          {!isLoadingData && step === 'barber' && (
            <div>
              <h3 className="text-base font-semibold mb-1" style={{ color: '#ccc' }}>
                Escolha seu barbeiro
              </h3>
              {selectedService && (
                <p className="text-xs mb-4" style={{ color: '#666' }}>
                  Serviço: <span style={{ color: '#c9a84c' }}>{selectedService.name}</span>
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {barbers.map(barber => {
                  const selected = selectedBarber?.id === barber.id;
                  return (
                    <button
                      key={barber.id}
                      onClick={() => { setSelectedBarber(barber); goNext(); }}
                      className="text-left p-4 rounded-xl border transition-all duration-200"
                      style={{
                        backgroundColor: selected ? 'rgba(201,168,76,0.1)' : '#1a1a1a',
                        borderColor: selected ? '#c9a84c' : '#2a2a2a',
                      }}
                      onMouseEnter={e => {
                        if (!selected) {
                          e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)';
                          e.currentTarget.style.backgroundColor = '#1e1e1e';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!selected) {
                          e.currentTarget.style.borderColor = '#2a2a2a';
                          e.currentTarget.style.backgroundColor = '#1a1a1a';
                        }
                      }}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="w-11 h-11 rounded-full flex items-center justify-center text-base font-bold flex-shrink-0"
                          style={{ backgroundColor: barber.avatarColor, border: '2px solid rgba(201,168,76,0.2)' }}
                        >
                          {barber.initials}
                        </div>
                        <div>
                          <span className="font-semibold block text-sm">{barber.name}</span>
                          <span className="text-xs" style={{ color: '#c9a84c' }}>
                            {barber.specialty}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed mb-3" style={{ color: '#888' }}>
                        {barber.bio}
                      </p>
                      <div className="flex gap-1">
                        {[0, 1, 2, 3, 4, 5, 6].map(day => (
                          <span
                            key={day}
                            className="flex-1 text-center py-0.5 rounded text-[9px] font-semibold"
                            style={{
                              backgroundColor: barber.availableDays.includes(day) ? 'rgba(201,168,76,0.12)' : '#111',
                              color: barber.availableDays.includes(day) ? '#c9a84c' : '#333',
                            }}
                          >
                            {getDayName(day)}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5">
                <button
                  onClick={goBack}
                  className="flex items-center gap-1.5 text-sm transition-colors"
                  style={{ color: '#666' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#ccc')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#666')}
                >
                  <ChevronLeft className="w-4 h-4" /> Voltar
                </button>
              </div>
            </div>
          )}

          {/* ── STEP: DATE ── */}
          {!isLoadingData && step === 'date' && (
            <div>
              <h3 className="text-base font-semibold mb-1" style={{ color: '#ccc' }}>
                Escolha a data
              </h3>
              <p className="text-xs mb-4" style={{ color: '#666' }}>
                {selectedService?.name} · {selectedBarber?.name}
              </p>

              {/* Calendar */}
              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #2a2a2a' }}>
                {/* Month navigation */}
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ backgroundColor: '#1a1a1a', borderBottom: '1px solid #222' }}
                >
                  <button
                    onClick={() => {
                      if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
                      else setCalMonth(m => m - 1);
                    }}
                    disabled={!calCanPrevMonth}
                    className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    style={{ color: '#c9a84c' }}
                    onMouseEnter={e => { if (calCanPrevMonth) e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.12)'; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-semibold" style={{ color: '#ddd' }}>
                    {MONTH_NAMES[calMonth]} {calYear}
                  </span>
                  <button
                    onClick={() => {
                      if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
                      else setCalMonth(m => m + 1);
                    }}
                    disabled={!calCanNextMonth}
                    className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    style={{ color: '#c9a84c' }}
                    onMouseEnter={e => { if (calCanNextMonth) e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.12)'; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Day-of-week headers */}
                <div className="grid grid-cols-7 px-2 pt-2" style={{ backgroundColor: '#111' }}>
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
                    <div key={d} className="text-center text-xs font-semibold py-1" style={{ color: '#555' }}>
                      {d}
                    </div>
                  ))}
                </div>

                {/* Days grid */}
                <div className="grid grid-cols-7 gap-1 p-2" style={{ backgroundColor: '#111' }}>
                  {Array.from({ length: calFirstDay }, (_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: calDaysInMonth }, (_, i) => {
                    const day = i + 1;
                    const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const isPast = dateStr < minDate;
                    const isFuture = dateStr > maxDate;
                    const barberOff = selectedBarber ? !isBarberAvailableOnDate(selectedBarber, dateStr) : false;
                    const disabled = isPast || isFuture || barberOff;
                    const selected = dateStr === selectedDate;
                    const isToday = dateStr === minDate;

                    return (
                      <button
                        key={day}
                        disabled={disabled}
                        onClick={() => { setSelectedDate(dateStr); setStep('time'); }}
                        className="flex items-center justify-center text-sm rounded-lg transition-all duration-150"
                        style={{
                          height: '36px',
                          backgroundColor: selected ? '#c9a84c' : 'transparent',
                          color: selected ? '#0a0a0a' : disabled ? '#2a2a2a' : '#ccc',
                          cursor: disabled ? 'not-allowed' : 'pointer',
                          border: isToday && !selected ? '1px solid rgba(201,168,76,0.45)' : '1px solid transparent',
                          fontWeight: isToday || selected ? 700 : 400,
                        }}
                        onMouseEnter={e => {
                          if (!disabled && !selected) {
                            e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.12)';
                            e.currentTarget.style.color = '#c9a84c';
                          }
                        }}
                        onMouseLeave={e => {
                          if (!disabled && !selected) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = '#ccc';
                          }
                        }}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedBarber && (
                <p className="text-xs mt-3" style={{ color: '#555' }}>
                  {selectedBarber.name} atende:{' '}
                  <span style={{ color: '#777' }}>{selectedBarber.availableDays.map(getDayName).join(', ')}</span>
                </p>
              )}

              <div className="mt-5">
                <button
                  onClick={goBack}
                  className="flex items-center gap-1.5 text-sm transition-colors"
                  style={{ color: '#666' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#ccc')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#666')}
                >
                  <ChevronLeft className="w-4 h-4" /> Voltar
                </button>
              </div>
            </div>
          )}

          {/* ── STEP: TIME ── */}
          {!isLoadingData && step === 'time' && (
            <div>
              <h3 className="text-base font-semibold mb-1" style={{ color: '#ccc' }}>
                Escolha o horário
              </h3>
              <p className="text-xs mb-5" style={{ color: '#666' }}>
                {formatDate(selectedDate)} · {selectedBarber?.name}
              </p>

              {isSlotsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-5 h-5 animate-spin" style={{ color: '#c9a84c' }} />
                </div>
              ) : availableSlots.length === 0 ? (
                <div
                  className="p-6 text-center rounded-xl border"
                  style={{ backgroundColor: '#1a1a1a', borderColor: '#2a2a2a' }}
                >
                  <p style={{ color: '#888' }}>Nenhum horário disponível para esta data.</p>
                  <button
                    onClick={goBack}
                    className="mt-3 text-sm font-semibold"
                    style={{ color: '#c9a84c' }}
                  >
                    Escolher outra data
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {availableSlots.map(slot => {
                    const selected = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        onClick={() => setSelectedTime(slot)}
                        className="py-2.5 px-1 rounded-lg text-sm font-semibold border transition-all duration-150"
                        style={{
                          backgroundColor: selected ? '#c9a84c' : '#1a1a1a',
                          borderColor: selected ? '#c9a84c' : '#2a2a2a',
                          color: selected ? '#0a0a0a' : '#ccc',
                        }}
                        onMouseEnter={e => {
                          if (!selected) {
                            e.currentTarget.style.borderColor = 'rgba(201,168,76,0.5)';
                            e.currentTarget.style.color = '#c9a84c';
                          }
                        }}
                        onMouseLeave={e => {
                          if (!selected) {
                            e.currentTarget.style.borderColor = '#2a2a2a';
                            e.currentTarget.style.color = '#ccc';
                          }
                        }}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-3 mt-6">
                <button
                  onClick={goBack}
                  className="flex items-center gap-1.5 text-sm transition-colors"
                  style={{ color: '#666' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#ccc')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#666')}
                >
                  <ChevronLeft className="w-4 h-4" /> Voltar
                </button>
                <button
                  onClick={goNext}
                  disabled={!selectedTime}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-sm text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#c9a84c', color: '#0a0a0a' }}
                >
                  Próximo <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP: INFO ── */}
          {!isLoadingData && step === 'info' && (
            <div>
              <h3 className="text-base font-semibold mb-1" style={{ color: '#ccc' }}>
                Seus dados
              </h3>
              <p className="text-xs mb-5" style={{ color: '#666' }}>
                Preencha para confirmar o agendamento
              </p>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5" style={{ color: '#aaa' }}>
                    <User className="w-3.5 h-3.5" /> Nome completo *
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full p-3 rounded-lg text-white text-sm placeholder-gray-700 focus:outline-none transition-colors"
                    style={{
                      backgroundColor: '#1a1a1a',
                      border: `1px solid ${errors.clientName ? '#ef4444' : '#2a2a2a'}`,
                    }}
                    onFocus={e => (e.target.style.borderColor = errors.clientName ? '#ef4444' : '#c9a84c')}
                    onBlur={e => (e.target.style.borderColor = errors.clientName ? '#ef4444' : '#2a2a2a')}
                  />
                  {errors.clientName && (
                    <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.clientName}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5" style={{ color: '#aaa' }}>
                    <Phone className="w-3.5 h-3.5" /> WhatsApp / Telefone *
                  </label>
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={e => setClientPhone(e.target.value)}
                    placeholder="(85) 99999-9999"
                    className="w-full p-3 rounded-lg text-white text-sm placeholder-gray-700 focus:outline-none transition-colors"
                    style={{
                      backgroundColor: '#1a1a1a',
                      border: `1px solid ${errors.clientPhone ? '#ef4444' : '#2a2a2a'}`,
                    }}
                    onFocus={e => (e.target.style.borderColor = errors.clientPhone ? '#ef4444' : '#c9a84c')}
                    onBlur={e => (e.target.style.borderColor = errors.clientPhone ? '#ef4444' : '#2a2a2a')}
                  />
                  {errors.clientPhone && (
                    <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.clientPhone}</p>
                  )}
                </div>

                {/* Observations */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5" style={{ color: '#aaa' }}>
                    <MessageSquare className="w-3.5 h-3.5" /> Observações (opcional)
                  </label>
                  <textarea
                    value={observations}
                    onChange={e => setObservations(e.target.value)}
                    placeholder="Alguma preferência ou observação..."
                    rows={3}
                    className="w-full p-3 rounded-lg text-white text-sm placeholder-gray-700 focus:outline-none transition-colors resize-none"
                    style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
                    onFocus={e => (e.target.style.borderColor = '#c9a84c')}
                    onBlur={e => (e.target.style.borderColor = '#2a2a2a')}
                  />
                </div>

                {/* Summary */}
                <div
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
                >
                  <p className="text-xs font-bold uppercase tracking-wide mb-3" style={{ color: '#c9a84c' }}>
                    Resumo do Agendamento
                  </p>
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    {[
                      ['Serviço', selectedService?.name],
                      ['Barbeiro', selectedBarber?.name],
                      ['Data', formatDate(selectedDate)],
                      ['Horário', selectedTime],
                    ].map(([label, value]) => (
                      <React.Fragment key={label}>
                        <span style={{ color: '#666' }}>{label}</span>
                        <span style={{ color: '#ccc' }}>{value}</span>
                      </React.Fragment>
                    ))}
                    <span style={{ color: '#666' }}>Valor</span>
                    <span className="font-bold" style={{ color: '#c9a84c' }}>
                      {formatPrice(selectedService?.price ?? 0)}
                    </span>
                  </div>
                </div>

                {errors.submit && (
                  <p className="text-sm text-center" style={{ color: '#ef4444' }}>{errors.submit}</p>
                )}
              </div>

              <div className="flex items-center gap-3 mt-6">
                <button
                  onClick={goBack}
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 text-sm transition-colors disabled:opacity-40"
                  style={{ color: '#666' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#ccc')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#666')}
                >
                  <ChevronLeft className="w-4 h-4" /> Voltar
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={isSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-sm text-sm font-bold transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#c9a84c', color: '#0a0a0a', boxShadow: '0 4px 14px rgba(201,168,76,0.3)' }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Confirmando...
                    </>
                  ) : (
                    'Confirmar Agendamento'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ── STEP: SUCCESS ── */}
          {step === 'success' && (
            <div className="py-8 text-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{
                  backgroundColor: 'rgba(201,168,76,0.12)',
                  border: '2px solid rgba(201,168,76,0.4)',
                }}
              >
                <Check className="w-10 h-10" style={{ color: '#c9a84c' }} />
              </div>

              <h3
                className="text-2xl font-bold mb-2"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Agendamento Confirmado!
              </h3>
              <p className="text-sm mb-6" style={{ color: '#888' }}>
                Seu horário foi reservado com sucesso. Te esperamos!
              </p>

              {savedAppointment && (
                <div
                  className="p-4 rounded-xl text-left mb-6 max-w-xs mx-auto"
                  style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
                >
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    {[
                      ['Serviço', selectedService?.name],
                      ['Barbeiro', selectedBarber?.name],
                      ['Data', formatDate(savedAppointment.date)],
                      ['Horário', savedAppointment.time],
                    ].map(([label, value]) => (
                      <React.Fragment key={label}>
                        <span style={{ color: '#666' }}>{label}</span>
                        <span style={{ color: '#ccc' }}>{value}</span>
                      </React.Fragment>
                    ))}
                    <span style={{ color: '#666' }}>Cód.</span>
                    <span className="font-mono text-xs" style={{ color: '#555' }}>
                      {savedAppointment.id.slice(0, 8).toUpperCase()}
                    </span>
                  </div>
                </div>
              )}

              <p className="text-xs mb-6 max-w-xs mx-auto" style={{ color: '#555' }}>
                Em caso de dúvidas, entre em contato pelo WhatsApp{' '}
                <a
                  href="https://wa.me/5585988367816"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#c9a84c' }}
                >
                  (85) 8836-7816
                </a>
              </p>

              <button
                onClick={onClose}
                className="px-8 py-3 rounded-sm font-bold transition-all hover:brightness-110"
                style={{ backgroundColor: '#c9a84c', color: '#0a0a0a' }}
              >
                Fechar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
