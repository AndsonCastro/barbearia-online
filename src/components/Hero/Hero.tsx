import React from 'react';
import { ChevronDown, Star, Users, Award } from 'lucide-react';

interface HeroProps {
  onBookingOpen: () => void;
}

const Hero: React.FC<HeroProps> = ({ onBookingOpen }) => {
  return (
    <section
      id="inicio"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: '#0a0a0a' }}
    >
      {/* Grid pattern background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(201,168,76,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(201,168,76,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(201,168,76,0.06) 0%, transparent 70%)',
        }}
      />

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, transparent, #0a0a0a)',
        }}
      />

      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto pt-20">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 border"
          style={{ borderColor: 'rgba(201,168,76,0.3)', backgroundColor: 'rgba(201,168,76,0.05)' }}>
          <Star className="w-3.5 h-3.5 fill-current" style={{ color: '#c9a84c' }} />
          <span className="text-xs font-semibold tracking-[0.2em] uppercase" style={{ color: '#c9a84c' }}>
            Premium · Profissional · Exclusivo
          </span>
          <Star className="w-3.5 h-3.5 fill-current" style={{ color: '#c9a84c' }} />
        </div>

        {/* Heading */}
        <h1
          className="font-bold leading-[1.05] mb-6"
          style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(3rem, 8vw, 6.5rem)',
          }}
        >
          Sua Melhor
          <br />
          <span style={{ color: '#c9a84c' }}>Versão</span>
          <br />
          Começa Aqui
        </h1>

        {/* Divider */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="h-px w-16" style={{ backgroundColor: 'rgba(201,168,76,0.4)' }} />
          <span className="text-xs tracking-[0.3em] uppercase" style={{ color: '#666' }}>
            Barbearia Online
          </span>
          <div className="h-px w-16" style={{ backgroundColor: 'rgba(201,168,76,0.4)' }} />
        </div>

        {/* Subtitle */}
        <p
          className="text-lg sm:text-xl leading-relaxed mb-10 max-w-2xl mx-auto"
          style={{ color: '#888' }}
        >
          Barbeiros experientes, ambiente premium e atendimento personalizado.
          Agende seu horário online e chegue sem espera.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
          <button
            onClick={onBookingOpen}
            className="px-8 py-4 text-base font-bold tracking-wide rounded-sm transition-all duration-300 hover:brightness-110"
            style={{
              backgroundColor: '#c9a84c',
              color: '#0a0a0a',
              boxShadow: '0 8px 30px rgba(201,168,76,0.35)',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 12px 40px rgba(201,168,76,0.45)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 30px rgba(201,168,76,0.35)';
            }}
          >
            Agendar Agora
          </button>
          <a
            href="#servicos"
            className="px-8 py-4 text-base font-semibold tracking-wide rounded-sm border transition-all duration-300"
            style={{ borderColor: 'rgba(255,255,255,0.15)', color: '#ccc' }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.color = '#ccc';
            }}
          >
            Conhecer Serviços
          </a>
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-3 gap-6 sm:gap-12 max-w-md sm:max-w-lg mx-auto pt-10 border-t"
          style={{ borderColor: 'rgba(255,255,255,0.06)' }}
        >
          {[
            { icon: Users, value: '500+', label: 'Clientes' },
            { icon: Award, value: '4', label: 'Barbeiros' },
            { icon: Star, value: '8+', label: 'Anos' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center">
              <Icon className="w-4 h-4 mx-auto mb-2" style={{ color: '#c9a84c' }} />
              <div
                className="text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: 'Playfair Display, serif', color: '#c9a84c' }}
              >
                {value}
              </div>
              <div className="text-xs sm:text-sm mt-1 tracking-wide" style={{ color: '#666' }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-soft">
        <ChevronDown className="w-5 h-5" style={{ color: 'rgba(201,168,76,0.4)' }} />
      </div>
    </section>
  );
};

export default Hero;
