import React from 'react';
import { Clock } from 'lucide-react';
import { getDayFullName } from '../../utils/helpers';

const SCHEDULE = [
  { day: 1, open: '09:00', close: '19:00', active: true },
  { day: 2, open: '09:00', close: '19:00', active: true },
  { day: 3, open: '09:00', close: '19:00', active: true },
  { day: 4, open: '09:00', close: '19:00', active: true },
  { day: 5, open: '09:00', close: '19:00', active: true },
  { day: 6, open: '09:00', close: '18:00', active: true },
  { day: 0, open: null, close: null, active: false },
];

const Schedule: React.FC = () => {
  const todayDay = new Date().getDay();

  return (
    <section id="horarios" className="py-24 px-4" style={{ backgroundColor: '#0a0a0a' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: text */}
          <div>
            <span className="text-xs font-bold tracking-[0.3em] uppercase mb-4 block" style={{ color: '#c9a84c' }}>
              Quando nos encontrar
            </span>
            <h2 className="section-title mb-4">Horários de Funcionamento</h2>
            <div className="gold-line mb-6" />
            <p className="text-base leading-relaxed mb-8" style={{ color: '#666' }}>
              Atendemos de segunda a sábado com horários flexíveis para se adaptar à sua rotina.
              Agende online e chegue no horário certo — sem fila, sem espera.
            </p>

            {/* Opening hours pill */}
            <div
              className="inline-flex items-center gap-3 px-5 py-3 rounded-full border"
              style={{
                backgroundColor: 'rgba(201,168,76,0.06)',
                borderColor: 'rgba(201,168,76,0.25)',
              }}
            >
              <Clock className="w-4 h-4" style={{ color: '#c9a84c' }} />
              <span className="text-sm font-medium" style={{ color: '#ccc' }}>
                Seg – Sex: 09:00–19:00 &nbsp;|&nbsp; Sáb: 09:00–18:00
              </span>
            </div>
          </div>

          {/* Right: table */}
          <div
            className="rounded-2xl border overflow-hidden"
            style={{ borderColor: '#1e1e1e', backgroundColor: '#111111' }}
          >
            {SCHEDULE.map(row => {
              const isToday = row.day === todayDay;
              return (
                <div
                  key={row.day}
                  className="flex items-center justify-between px-6 py-4 border-b last:border-0 transition-colors"
                  style={{
                    borderColor: '#1e1e1e',
                    backgroundColor: isToday ? 'rgba(201,168,76,0.07)' : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-3">
                    {isToday && (
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: '#c9a84c' }}
                      />
                    )}
                    <span
                      className="text-sm font-medium"
                      style={{
                        color: isToday ? '#ffffff' : '#aaa',
                        fontWeight: isToday ? 600 : 400,
                        marginLeft: isToday ? 0 : '20px',
                      }}
                    >
                      {getDayFullName(row.day)}
                      {isToday && (
                        <span
                          className="ml-2 text-xs px-2 py-0.5 rounded-full font-bold"
                          style={{ backgroundColor: 'rgba(201,168,76,0.2)', color: '#c9a84c' }}
                        >
                          Hoje
                        </span>
                      )}
                    </span>
                  </div>

                  <span
                    className="text-sm font-semibold"
                    style={{ color: row.active ? (isToday ? '#c9a84c' : '#888') : '#444' }}
                  >
                    {row.active ? `${row.open} – ${row.close}` : 'Fechado'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Schedule;
