import React from 'react';
import { MapPin, Phone, Instagram, MessageCircle } from 'lucide-react';

const WHATSAPP_NUMBER = '5585883677816';
const WHATSAPP_MESSAGE = encodeURIComponent('Olá! Gostaria de informações sobre agendamento na Barbearia Online.');

const Contact: React.FC = () => {
  return (
    <section id="contato" className="py-24 px-4" style={{ backgroundColor: '#080808' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold tracking-[0.3em] uppercase mb-4 block" style={{ color: '#c9a84c' }}>
            Fale conosco
          </span>
          <h2 className="section-title mb-4">Contato & Localização</h2>
          <div className="gold-line mx-auto mb-5" />
          <p className="text-base max-w-md mx-auto" style={{ color: '#666' }}>
            Estamos aqui para atender você. Entre em contato pelo WhatsApp ou nos visite.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Info cards */}
          <div className="space-y-4">
            {/* WhatsApp */}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-5 rounded-xl border transition-all duration-300 group"
              style={{ backgroundColor: '#111111', borderColor: '#222222' }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(37,211,102,0.4)';
                e.currentTarget.style.backgroundColor = 'rgba(37,211,102,0.04)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#222222';
                e.currentTarget.style.backgroundColor = '#111111';
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.2)' }}
              >
                <MessageCircle className="w-5 h-5" style={{ color: '#25d366' }} />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide uppercase mb-0.5" style={{ color: '#666' }}>
                  WhatsApp
                </p>
                <p className="text-base font-semibold" style={{ color: '#fff' }}>
                  +55 (85) 8836-7816
                </p>
                <p className="text-xs mt-0.5" style={{ color: '#25d366' }}>
                  Clique para conversa direta
                </p>
              </div>
            </a>

            {/* Phone */}
            <a
              href="tel:+5585883677816"
              className="flex items-center gap-4 p-5 rounded-xl border transition-all duration-300"
              style={{ backgroundColor: '#111111', borderColor: '#222222' }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(201,168,76,0.35)';
                e.currentTarget.style.backgroundColor = '#141414';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#222222';
                e.currentTarget.style.backgroundColor = '#111111';
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}
              >
                <Phone className="w-5 h-5" style={{ color: '#c9a84c' }} />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide uppercase mb-0.5" style={{ color: '#666' }}>
                  Telefone
                </p>
                <p className="text-base font-semibold" style={{ color: '#fff' }}>
                  (85) 8836-7816
                </p>
              </div>
            </a>

            {/* Instagram */}
            <div
              className="flex items-center gap-4 p-5 rounded-xl border transition-all duration-300"
              style={{ backgroundColor: '#111111', borderColor: '#222222' }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(225,48,108,0.35)';
                e.currentTarget.style.backgroundColor = '#141414';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#222222';
                e.currentTarget.style.backgroundColor = '#111111';
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'rgba(225,48,108,0.08)', border: '1px solid rgba(225,48,108,0.15)' }}
              >
                <Instagram className="w-5 h-5" style={{ color: '#e1306c' }} />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide uppercase mb-0.5" style={{ color: '#666' }}>
                  Instagram
                </p>
                <p className="text-base font-semibold" style={{ color: '#fff' }}>
                  @barbearia.online
                </p>
              </div>
            </div>

            {/* Address */}
            <div
              className="flex items-center gap-4 p-5 rounded-xl border"
              style={{ backgroundColor: '#111111', borderColor: '#222222' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.15)' }}
              >
                <MapPin className="w-5 h-5" style={{ color: '#c9a84c' }} />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide uppercase mb-0.5" style={{ color: '#666' }}>
                  Endereço
                </p>
                <p className="text-base font-semibold" style={{ color: '#fff' }}>
                  Rua das Flores, 123
                </p>
                <p className="text-sm" style={{ color: '#888' }}>
                  Centro — Fortaleza, CE
                </p>
              </div>
            </div>
          </div>

          {/* Map placeholder */}
          <div
            className="rounded-2xl overflow-hidden border flex flex-col items-center justify-center min-h-64 relative"
            style={{ backgroundColor: '#111111', borderColor: '#222222' }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(201,168,76,0.03) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(201,168,76,0.03) 1px, transparent 1px)
                `,
                backgroundSize: '30px 30px',
              }}
            />
            <MapPin className="w-10 h-10 mb-3 relative z-10" style={{ color: '#c9a84c' }} />
            <p className="text-sm font-medium relative z-10" style={{ color: '#888' }}>
              Rua das Flores, 123 — Centro
            </p>
            <p className="text-sm relative z-10 mb-6" style={{ color: '#666' }}>
              Fortaleza, CE
            </p>
            <a
              href="https://maps.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 px-5 py-2.5 text-sm font-bold rounded-sm border transition-all duration-200"
              style={{ borderColor: 'rgba(201,168,76,0.4)', color: '#c9a84c' }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#c9a84c';
                e.currentTarget.style.color = '#0a0a0a';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#c9a84c';
              }}
            >
              Ver no Google Maps
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
