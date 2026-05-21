import React, { useState, useEffect } from 'react';
import { Barber } from '../../types';
import { getBarbers } from '../../lib/api';
import { getDayName } from '../../utils/helpers';

interface BarbersProps {
  onBookingOpen: () => void;
}

const BarberCard: React.FC<{ barber: Barber; onBook: () => void }> = ({
  barber,
  onBook,
}) => {
  return (
    <div
      className="flex flex-col p-6 rounded-xl border transition-all duration-300"
      style={{ backgroundColor: '#111111', borderColor: '#222222' }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(201,168,76,0.35)';
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.5)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#222222';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Avatar */}
      <div className="flex items-center gap-4 mb-5">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold flex-shrink-0 border-2 select-none"
          style={{
            backgroundColor: barber.avatarColor,
            borderColor: 'rgba(201,168,76,0.3)',
            fontFamily: 'Playfair Display, serif',
          }}
        >
          {barber.initials}
        </div>
        <div>
          <h3
            className="text-lg font-semibold"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            {barber.name}
          </h3>
          <p className="text-sm font-medium" style={{ color: '#c9a84c' }}>
            {barber.specialty}
          </p>
        </div>
      </div>

      {/* Bio */}
      <p className="text-sm leading-relaxed mb-5 flex-1" style={{ color: '#888' }}>
        {barber.bio}
      </p>

      {/* Working hours */}
      <div
        className="p-3 rounded-lg mb-5 text-sm"
        style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
      >
        <span style={{ color: '#666' }}>Horário: </span>
        <span className="font-medium" style={{ color: '#ccc' }}>
          {barber.workStart} – {barber.workEnd}
        </span>
      </div>

      {/* Available days */}
      <div className="flex gap-1.5 mb-5">
        {[0, 1, 2, 3, 4, 5, 6].map(day => {
          const available = barber.availableDays.includes(day);
          return (
            <span
              key={day}
              className="flex-1 text-center py-1 rounded text-xs font-semibold"
              style={{
                backgroundColor: available ? 'rgba(201,168,76,0.12)' : '#1a1a1a',
                color: available ? '#c9a84c' : '#333',
                border: `1px solid ${available ? 'rgba(201,168,76,0.25)' : '#2a2a2a'}`,
              }}
            >
              {getDayName(day)}
            </span>
          );
        })}
      </div>

      {/* CTA */}
      <button
        onClick={onBook}
        className="w-full py-2.5 text-sm font-bold rounded-sm transition-all duration-200"
        style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.25)' }}
        onMouseEnter={e => {
          e.currentTarget.style.backgroundColor = '#c9a84c';
          e.currentTarget.style.color = '#0a0a0a';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.1)';
          e.currentTarget.style.color = '#c9a84c';
        }}
      >
        Agendar com {barber.name.split(' ')[0]}
      </button>
    </div>
  );
};

const Barbers: React.FC<BarbersProps> = ({ onBookingOpen }) => {
  const [barbers, setBarbers] = useState<Barber[]>([]);

  useEffect(() => {
    getBarbers().then(setBarbers).catch(console.error);
  }, []);

  return (
    <section
      id="barbeiros"
      className="py-24 px-4"
      style={{ backgroundColor: '#080808' }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold tracking-[0.3em] uppercase mb-4 block" style={{ color: '#c9a84c' }}>
            Nossa equipe
          </span>
          <h2 className="section-title mb-4">Nossos Barbeiros</h2>
          <div className="gold-line mx-auto mb-5" />
          <p className="text-base max-w-lg mx-auto" style={{ color: '#666' }}>
            Profissionais experientes, apaixonados pelo que fazem e dedicados a realçar o melhor em você.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {barbers.map(barber => (
            <BarberCard key={barber.id} barber={barber} onBook={onBookingOpen} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Barbers;
