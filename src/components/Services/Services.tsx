import React, { useState, useEffect } from 'react';
import { Clock, ChevronRight } from 'lucide-react';
import { Service } from '../../types';
import { getServices } from '../../lib/api';
import { formatPrice } from '../../utils/helpers';

interface ServicesProps {
  onBookingWithService: (service: Service) => void;
}

const ServiceCard: React.FC<{ service: Service; onBook: (s: Service) => void }> = ({
  service,
  onBook,
}) => {
  return (
    <div
      className="group relative flex flex-col p-6 rounded-xl border transition-all duration-300 cursor-default"
      style={{
        backgroundColor: '#111111',
        borderColor: '#222222',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)';
        e.currentTarget.style.backgroundColor = '#141414';
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.6)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#222222';
        e.currentTarget.style.backgroundColor = '#111111';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Icon */}
      <div
        className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl mb-4 select-none"
        style={{ backgroundColor: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}
      >
        {service.icon}
      </div>

      {/* Content */}
      <h3
        className="text-lg font-semibold mb-2"
        style={{ fontFamily: 'Playfair Display, serif' }}
      >
        {service.name}
      </h3>
      <p className="text-sm leading-relaxed flex-1 mb-5" style={{ color: '#888' }}>
        {service.description}
      </p>

      {/* Duration + Price */}
      <div className="flex items-center justify-between mb-5">
        <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: '#666' }}>
          <Clock className="w-3.5 h-3.5" />
          {service.duration} min
        </span>
        <span className="text-xl font-bold" style={{ color: '#c9a84c', fontFamily: 'Playfair Display, serif' }}>
          {formatPrice(service.price)}
        </span>
      </div>

      {/* CTA */}
      <button
        onClick={() => onBook(service)}
        className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-bold rounded-sm border transition-all duration-200"
        style={{ borderColor: 'rgba(201,168,76,0.3)', color: '#c9a84c' }}
        onMouseEnter={e => {
          e.currentTarget.style.backgroundColor = '#c9a84c';
          e.currentTarget.style.color = '#0a0a0a';
          e.currentTarget.style.borderColor = '#c9a84c';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.color = '#c9a84c';
          e.currentTarget.style.borderColor = 'rgba(201,168,76,0.3)';
        }}
      >
        Agendar <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

const Services: React.FC<ServicesProps> = ({ onBookingWithService }) => {
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    getServices().then(setServices).catch(console.error);
  }, []);

  return (
    <section id="servicos" className="py-24 px-4" style={{ backgroundColor: '#0a0a0a' }}>
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold tracking-[0.3em] uppercase mb-4 block" style={{ color: '#c9a84c' }}>
            O que oferecemos
          </span>
          <h2 className="section-title mb-4">Nossos Serviços</h2>
          <div className="gold-line mx-auto mb-5" />
          <p className="text-base max-w-lg mx-auto" style={{ color: '#666' }}>
            Do corte clássico ao tratamento premium — cada serviço executado com maestria e atenção ao detalhe.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map(service => (
            <ServiceCard key={service.id} service={service} onBook={onBookingWithService} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
